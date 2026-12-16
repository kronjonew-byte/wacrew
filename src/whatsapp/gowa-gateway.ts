/*
 * Copyright 2026 Rodrigo Sumioshi
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import { Readable } from 'node:stream';
import type {
  CallOutcome,
  GatewayStatus,
  GroupInfo,
  InboundCall,
  InboundDelete,
  InboundEdit,
  InboundMessage,
  InboundPoll,
  InboundPollVote,
  InboundPresence,
  InboundReaction,
  InboundReceipt,
  MediaDescriptor,
  MediaKind,
  MessageType,
  MetaEnvio,
  OutboundMedia,
  PresenceState,
  ReceiptStatus,
} from '../core/message.js';
import type { WhatsAppGateway } from '../core/ports.js';
import type { Passo } from '../humano/plano.js';
import { dormir as dormirAbortavel } from '../humano/tempo.js';
import { logger } from '../logger.js';
import { slugify } from '../storage/paths.js';
import { resolveConversation } from './mapper.js';
import { MIME_BY_EXT } from './mime.js';

export interface GowaGatewayOptions {
  baseUrl: string;
  user?: string;
  pass?: string;
  deviceId?: string;
  webhookSecret?: string;
  fetchFn?: typeof globalThis.fetch;
  renovarComposingMs?: number;
}

interface GowaWebhookEnvelope {
  event?: string;
  device_id?: string;
  device_jid?: string;
  timestamp?: string;
  payload?: Record<string, unknown>;
}

const EXT_BY_KIND: Record<MediaKind, string> = {
  audio: 'ogg',
  video: 'mp4',
  image: 'jpg',
  document: 'bin',
  sticker: 'webp',
  gif: 'mp4',
};

function normalizarJid(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.includes('@')) return trimmed;
  const digits = trimmed.replace(/\D/g, '');
  return digits ? `${digits}@s.whatsapp.net` : trimmed;
}

function asString(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

function parseDate(v: unknown, fallback?: string): Date {
  if (typeof v === 'string' && v) {
    const ms = Date.parse(v);
    if (!Number.isNaN(ms)) return new Date(ms);
  }
  if (typeof v === 'number' && Number.isFinite(v)) {
    return new Date(v > 1e12 ? v : v * 1000);
  }
  if (fallback) {
    const ms = Date.parse(fallback);
    if (!Number.isNaN(ms)) return new Date(ms);
  }
  return new Date();
}

function mapCallOutcome(event: string): { status: string; outcome: CallOutcome } {
  switch (event) {
    case 'call.accept':
      return { status: 'accept', outcome: 'accepted' };
    case 'call.reject':
      return { status: 'reject', outcome: 'rejected' };
    case 'call.terminate':
      return { status: 'terminate', outcome: 'missed' };
    default:
      return { status: 'offer', outcome: 'ongoing' };
  }
}

function mapAckStatus(ack: unknown): ReceiptStatus {
  if (typeof ack === 'number') {
    if (ack >= 3) return 'read';
    if (ack === 2) return 'delivered';
    return 'sent';
  }
  const s = asString(ack).toLowerCase();
  if (s === 'read' || s === 'played') return 'read';
  if (s === 'delivered' || s === 'delivery') return 'delivered';
  return 'sent';
}

function mapPresenceState(raw: unknown): PresenceState {
  const s = asString(raw).toLowerCase();
  if (s === 'composing' || s === 'typing' || s === 'start') return 'composing';
  if (s === 'recording') return 'recording';
  if (s === 'paused' || s === 'stop') return 'paused';
  if (s === 'available' || s === 'online') return 'available';
  return 'unavailable';
}

/**
 * Adapter WhatsApp untuk `aldinokemal/go-whatsapp-web-multidevice` (GOWA).
 * Outbound memakai REST API GOWA; inbound diterima lewat webhook `POST /webhook/gowa`.
 */
export class GowaGateway implements WhatsAppGateway {
  private readonly emitter = new EventEmitter();
  private readonly baseUrl: string;
  private readonly authHeader: string | null;
  private readonly deviceId?: string;
  private readonly webhookSecret?: string;
  private readonly fetchFn: typeof globalThis.fetch;
  private readonly renovarComposingMs: number;

  private connected = false;
  private ownJid: string | null = null;
  private stopped = false;
  private readonly groupNames = new Map<string, string>();
  private readonly lastActivityBySlug = new Map<string, number>();
  private readonly lidToPhone = new Map<string, string>();
  private readonly recentSentIds = new Set<string>();

  constructor(options: GowaGatewayOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.authHeader =
      options.user && options.pass
        ? `Basic ${Buffer.from(`${options.user}:${options.pass}`).toString('base64')}`
        : null;
    this.deviceId = options.deviceId;
    this.webhookSecret = options.webhookSecret;
    this.fetchFn = options.fetchFn ?? globalThis.fetch;
    this.renovarComposingMs = options.renovarComposingMs ?? 15_000;
  }

  onMessage(handler: (message: InboundMessage) => void): void {
    this.emitter.on('message', handler);
  }
  onGroups(handler: (groups: GroupInfo[]) => void): void {
    this.emitter.on('groups', handler);
  }
  onStatus(handler: (status: GatewayStatus) => void): void {
    this.emitter.on('status', handler);
  }
  onReaction(handler: (reaction: InboundReaction) => void): void {
    this.emitter.on('reaction', handler);
  }
  onReceipt(handler: (receipt: InboundReceipt) => void): void {
    this.emitter.on('receipt', handler);
  }
  onPresence(handler: (presence: InboundPresence) => void): void {
    this.emitter.on('presence', handler);
  }
  onPoll(handler: (poll: InboundPoll) => void): void {
    this.emitter.on('poll', handler);
  }
  onPollVote(handler: (vote: InboundPollVote) => void): void {
    this.emitter.on('pollVote', handler);
  }
  onCall(handler: (call: InboundCall) => void): void {
    this.emitter.on('call', handler);
  }
  onEdit(handler: (edit: InboundEdit) => void): void {
    this.emitter.on('edit', handler);
  }
  onDelete(handler: (del: InboundDelete) => void): void {
    this.emitter.on('delete', handler);
  }

  selfJid(): string | null {
    return this.ownJid;
  }

  phoneOfContact(userPart: string): string | null {
    const clean = userPart.split('@')[0] ?? userPart;
    if (/^\d{7,15}$/.test(clean)) return clean;
    return this.lidToPhone.get(clean) ?? null;
  }

  lastActivityOf(slug: string): number | null {
    return this.lastActivityBySlug.get(slug) ?? null;
  }

  async fetchHistoryBefore(): Promise<boolean> {
    // GOWA mengelola penyimpanan pesan di sisinya; backfill via endpoint /chat/:jid/messages
    // dapat ditambahkan bila diperlukan tanpa memblokir Reconciler.
    return false;
  }

  async start(): Promise<void> {
    this.stopped = false;
    this.emitStatus('connecting', null);

    try {
      const status = await this.fetchDeviceStatus();
      if (status.connected) {
        this.connected = true;
        if (status.jid) this.ownJid = status.jid;
        this.emitStatus('open', null);
        await this.refreshGroups().catch((err) =>
          logger.warn({ err }, 'Gagal memuat daftar grup dari GOWA saat startup.'),
        );
      } else {
        this.emitStatus('close', null);
        logger.warn(
          { baseUrl: this.baseUrl },
          'GOWA belum terhubung ke WhatsApp. Pastikan QR/pairing sudah dilakukan di GOWA.',
        );
      }
    } catch (err) {
      this.emitStatus('close', null);
      logger.warn({ err, baseUrl: this.baseUrl }, 'Gagal menghubungi server GOWA saat startup.');
    }
  }

  async stop(): Promise<void> {
    this.stopped = true;
    this.connected = false;
    this.emitStatus('close', null);
  }

  async refreshGroups(): Promise<void> {
    const res = await this.requestJson<{
      results?: { data?: Array<{ JID?: string; jid?: string; Name?: string; name?: string }> };
    }>('GET', '/user/my/groups');
    const list = res?.results?.data ?? [];
    const groups: GroupInfo[] = [];
    for (const item of list) {
      const id = normalizarJid(item.JID ?? item.jid);
      const name = asString(item.Name ?? item.name) || id;
      if (!id) continue;
      this.groupNames.set(id, name);
      groups.push({ id, name });
    }
    this.emitter.emit('groups', groups);
  }

  async sendText(
    jid: string,
    text: string,
    _mentions?: string[],
    _meta?: MetaEnvio,
    citar?: string,
  ): Promise<void> {
    const body: Record<string, unknown> = {
      phone: jid,
      message: text,
    };
    if (citar) body.reply_message_id = citar;

    const res = await this.requestJson<{ results?: { message_id?: string } }>(
      'POST',
      '/send/message',
      body,
    );
    const id = res?.results?.message_id;
    if (id) this.trackSentId(id);
  }

  async sendMedia(jid: string, media: OutboundMedia): Promise<void> {
    const data = await readFile(media.path);
    const fileName =
      media.kind === 'document' ? media.fileName : basename(media.path) || `file.${EXT_BY_KIND[media.kind]}`;
    const ext = extname(fileName).toLowerCase();
    const mime =
      (media.kind === 'document' ? media.mimetype : undefined) ??
      MIME_BY_EXT[ext] ??
      'application/octet-stream';

    const form = new FormData();
    form.set('phone', jid);
    const blob = new Blob([data], { type: mime });

    let endpoint = '/send/file';
    switch (media.kind) {
      case 'image':
        endpoint = '/send/image';
        form.set('image', blob, fileName);
        if (media.caption) form.set('caption', media.caption);
        break;
      case 'video':
      case 'gif':
        endpoint = '/send/video';
        form.set('video', blob, fileName);
        if (media.caption) form.set('caption', media.caption);
        break;
      case 'audio':
        endpoint = '/send/audio';
        form.set('audio', blob, fileName);
        break;
      case 'document':
        endpoint = '/send/file';
        form.set('file', blob, fileName);
        if (media.caption) form.set('caption', media.caption);
        break;
    }

    const res = await this.requestForm<{ results?: { message_id?: string } }>(endpoint, form);
    const id = res?.results?.message_id;
    if (id) this.trackSentId(id);
  }

  async checkNumber(number: string): Promise<{ exists: boolean; jid: string | null }> {
    const digits = number.replace(/\D/g, '');
    if (!digits) return { exists: false, jid: null };
    const res = await this.requestJson<{ results?: { is_on_whatsapp?: boolean } }>(
      'GET',
      `/user/check?phone=${encodeURIComponent(digits)}`,
    );
    const exists = Boolean(res?.results?.is_on_whatsapp);
    return { exists, jid: exists ? `${digits}@s.whatsapp.net` : null };
  }

  async sendReaction(
    jid: string,
    key: { id: string; participant?: string; fromMe?: boolean },
    emoji: string,
  ): Promise<void> {
    await this.requestJson('POST', `/message/${encodeURIComponent(key.id)}/reaction`, {
      phone: jid,
      emoji,
    });
  }

  async editText(jid: string, msgId: string, texto: string): Promise<void> {
    await this.requestJson('POST', `/message/${encodeURIComponent(msgId)}/update`, {
      phone: jid,
      message: texto,
    });
  }

  async marcarLido(jid: string): Promise<void> {
    try {
      await this.requestJson('POST', `/chat/${encodeURIComponent(jid)}/read`, {});
    } catch {
      /* best-effort */
    }
  }

  async sendPresence(estado: 'available' | 'unavailable'): Promise<void> {
    try {
      await this.requestJson('POST', '/send/presence', { type: estado });
    } catch {
      /* best-effort */
    }
  }

  async entregarHumano(
    jid: string,
    plano: Passo[],
    signal?: AbortSignal,
    aoEnviar?: (enviados: number) => void,
  ): Promise<{ enviados: number; total: number; cancelado: boolean }> {
    const total = plano.filter((p) => p.tipo === 'enviar').length;
    let enviados = 0;
    let cancelado = false;
    const dormir = (ms: number) => dormirAbortavel(ms, signal);

    const chatPresence = async (action: 'start' | 'stop') => {
      try {
        await this.requestJson('POST', '/send/chat-presence', { phone: jid, action });
      } catch {
        /* best-effort */
      }
    };

    try {
      for (const passo of plano) {
        if (signal?.aborted) {
          cancelado = true;
          break;
        }
        switch (passo.tipo) {
          case 'pausa':
            await chatPresence('stop');
            await dormir(passo.ms);
            break;
          case 'digitando': {
            let restante = passo.ms;
            while (restante > 0 && !signal?.aborted) {
              await chatPresence('start');
              const fatia = Math.min(restante, this.renovarComposingMs);
              await dormir(fatia);
              restante -= fatia;
            }
            break;
          }
          case 'enviar': {
            if (signal?.aborted) {
              cancelado = true;
              break;
            }
            await this.sendText(jid, passo.texto, undefined, undefined, passo.citar);
            enviados += 1;
            aoEnviar?.(enviados);
            break;
          }
        }
        if (cancelado) break;
      }
    } finally {
      await chatPresence('stop');
    }

    return { enviados, total, cancelado };
  }

  async getAvatarUrl(jid: string): Promise<string | null> {
    try {
      const res = await this.requestJson<{ results?: { url?: string } }>(
        'GET',
        `/user/avatar?phone=${encodeURIComponent(jid)}&is_preview=false`,
      );
      return res?.results?.url || null;
    } catch {
      return null;
    }
  }

  async updateProfileName(nome: string): Promise<void> {
    await this.requestJson('POST', '/user/pushname', { push_name: nome });
  }

  async updateProfileStatus(_recado: string): Promise<void> {
    // GOWA belum mengekspos endpoint update status text secara terpisah.
    logger.warn('updateProfileStatus tidak didukung oleh GOWA API.');
  }

  async updateProfilePicture(path: string): Promise<void> {
    const data = await readFile(path);
    const form = new FormData();
    form.set('avatar', new Blob([data], { type: 'image/jpeg' }), basename(path) || 'avatar.jpg');
    await this.requestForm('/user/avatar', form);
  }

  /** Verifikasi signature HMAC-SHA256 webhook GOWA bila `GOWA_WEBHOOK_SECRET` diatur. */
  verifySignature(headers: Record<string, string | string[] | undefined>, rawBody: string): boolean {
    if (!this.webhookSecret) return true;
    const rawHeader =
      headers['x-hub-signature-256'] ?? headers['x-webhook-signature-256'];
    const headerVal = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
    if (!headerVal) return false;

    const received = headerVal.replace(/^sha256=/, '');
    const tsHeader = headers['x-webhook-timestamp'];
    const ts = Array.isArray(tsHeader) ? tsHeader[0] : tsHeader;
    const content = headers['x-webhook-signature-256'] && ts ? `${ts}.${rawBody}` : rawBody;

    const expected = createHmac('sha256', this.webhookSecret).update(content, 'utf8').digest('hex');
    if (received.length !== expected.length) return false;
    return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(received, 'hex'));
  }

  /**
   * Memproses payload webhook dari GOWA dan memancarkan event ke `WhatsAppGateway`.
   */
  async handleWebhook(
    rawPayload: unknown,
    headers?: Record<string, string | string[] | undefined>,
    rawBody?: string,
  ): Promise<void> {
    if (this.stopped) return;
    if (headers && rawBody !== undefined && !this.verifySignature(headers, rawBody)) {
      throw new Error('Invalid GOWA webhook signature');
    }

    const envelope = (rawPayload ?? {}) as GowaWebhookEnvelope;
    const event = asString(envelope.event).toLowerCase();
    const payload = envelope.payload ?? {};
    if (envelope.device_jid && !this.ownJid) {
      this.ownJid = normalizarJid(envelope.device_jid);
    }

    switch (event) {
      case 'device.connected':
      case 'device.paired':
        this.connected = true;
        this.emitStatus('open', null);
        void this.refreshGroups().catch(() => {});
        return;
      case 'device.disconnected':
      case 'device.logged_out':
        this.connected = false;
        this.emitStatus('close', null);
        return;
      case 'message':
        this.handleInboundMessage(payload, envelope.timestamp);
        return;
      case 'message.reaction':
        this.handleInboundReaction(payload, envelope.timestamp);
        return;
      case 'message.edited':
        this.handleInboundEdit(payload, envelope.timestamp);
        return;
      case 'message.revoked':
      case 'message.deleted':
        this.handleInboundDelete(payload, envelope.timestamp);
        return;
      case 'message.ack':
        this.handleInboundAck(payload, envelope.timestamp);
        return;
      case 'chat_presence':
      case 'presence':
        this.handleInboundPresence(payload, envelope.timestamp);
        return;
      case 'group.joined':
      case 'group.info':
        void this.refreshGroups().catch(() => {});
        return;
      case 'call.offer':
      case 'call.accept':
      case 'call.reject':
      case 'call.terminate':
        this.handleInboundCall(event, payload, envelope.timestamp);
        return;
      default:
        return;
    }
  }

  private resolveConv(chatJid: string, pushName?: string | null, fallbackGroupName?: string) {
    const known = this.groupNames.get(chatJid) ?? fallbackGroupName ?? chatJid;
    return resolveConversation(chatJid, known, pushName);
  }

  private handleInboundMessage(payload: Record<string, unknown>, envTs?: string): void {
    const id = asString(payload.id);
    const chatJid = normalizarJid(payload.chat_id ?? payload.from);
    if (!id || !chatJid) return;

    const sender = normalizarJid(payload.from ?? chatJid);
    const fromLid = asString(payload.from_lid).split('@')[0];
    const senderDigits = sender.split('@')[0];
    if (fromLid && senderDigits && /^\d+$/.test(senderDigits)) {
      this.lidToPhone.set(fromLid, senderDigits);
    }

    const fromMe = Boolean(payload.is_from_me);
    const pushName = asString(payload.sender_display_name ?? payload.from_name) || null;
    const { isDirect, conversationSlug, groupName } = this.resolveConv(
      chatJid,
      pushName,
      asString(payload.group_name) || undefined,
    );
    const ts = parseDate(payload.timestamp, envTs);
    this.lastActivityBySlug.set(conversationSlug, ts.getTime());

    const { type, text, media } = this.extractContent(id, chatJid, payload);
    const quotedText = asString(payload.replied_message_text) || null;
    const quotedSender = normalizarJid(payload.replied_to_sender) || null;
    const senderName =
      asString(payload.sender_display_name ?? payload.from_name) || senderDigits || sender;

    const source = asString(payload.source).toLowerCase();
    const origem = fromMe
      ? this.recentSentIds.has(id) || source === 'api'
        ? 'coletor'
        : 'celular'
      : undefined;

    const msg: InboundMessage = {
      id,
      groupJid: chatJid,
      groupName,
      isDirect,
      conversationSlug,
      sender,
      senderName,
      fromMe,
      timestamp: ts,
      type,
      text,
      quotedText,
      quotedSender,
      media,
      origem,
    };
    this.emitter.emit('message', msg);
  }

  private extractContent(
    msgId: string,
    chatJid: string,
    payload: Record<string, unknown>,
  ): { type: MessageType; text: string; media: MediaDescriptor | null } {
    const body = asString(payload.body ?? payload.text);
    const mediaTypes: Array<{ key: string; kind: MediaKind }> = [
      { key: 'image', kind: 'image' },
      { key: 'video', kind: 'video' },
      { key: 'audio', kind: 'audio' },
      { key: 'document', kind: 'document' },
      { key: 'sticker', kind: 'sticker' },
    ];

    for (const { key, kind } of mediaTypes) {
      const m = payload[key] as Record<string, unknown> | string | undefined;
      if (!m) continue;
      const caption = typeof m === 'object' ? asString(m.caption) || body : body;
      const mimetype = typeof m === 'object' ? asString(m.mimetype ?? m.mime_type) || null : null;
      const ext =
        (typeof m === 'object' ? extname(asString(m.filename ?? m.file_name)).replace('.', '') : '') ||
        EXT_BY_KIND[kind];
      const descriptor: MediaDescriptor = {
        kind,
        mimetype,
        fileExtension: ext,
        download: () => this.downloadMedia(msgId, chatJid),
      };
      return { type: kind, text: caption, media: descriptor };
    }

    if (payload.location) return { type: 'location', text: body || '[Localização]', media: null };
    if (payload.contact) return { type: 'contact', text: body || '[Contato]', media: null };
    return { type: 'text', text: body, media: null };
  }

  private handleInboundReaction(payload: Record<string, unknown>, envTs?: string): void {
    const chatJid = normalizarJid(payload.chat_id ?? payload.from);
    const targetId = asString(payload.reacted_message_id ?? payload.id);
    if (!chatJid || !targetId) return;

    const { isDirect, conversationSlug, groupName } = this.resolveConv(chatJid);
    const reactor = normalizarJid(payload.from ?? chatJid);

    const reaction: InboundReaction = {
      groupJid: chatJid,
      groupName,
      isDirect,
      conversationSlug,
      targetId,
      emoji: asString(payload.reaction ?? payload.emoji),
      reactor,
      reactorName: asString(payload.sender_display_name ?? payload.from_name) || reactor,
      fromMe: Boolean(payload.is_from_me),
      timestamp: parseDate(payload.timestamp, envTs),
    };
    this.emitter.emit('reaction', reaction);
  }

  private handleInboundEdit(payload: Record<string, unknown>, envTs?: string): void {
    const chatJid = normalizarJid(payload.chat_id ?? payload.from);
    const targetId = asString(payload.original_message_id ?? payload.id);
    if (!chatJid || !targetId) return;

    const { isDirect, conversationSlug } = this.resolveConv(chatJid);

    this.emitter.emit('edit', {
      targetId,
      chatJid,
      isDirect,
      conversationSlug,
      newText: asString(payload.body ?? payload.new_text ?? payload.text),
      timestamp: parseDate(payload.timestamp, envTs),
    } satisfies InboundEdit);
  }

  private handleInboundDelete(payload: Record<string, unknown>, envTs?: string): void {
    const chatJid = normalizarJid(payload.chat_id ?? payload.from);
    const targetId = asString(payload.revoked_message_id ?? payload.id);
    if (!chatJid || !targetId) return;

    const { isDirect, conversationSlug } = this.resolveConv(chatJid);

    this.emitter.emit('delete', {
      targetId,
      chatJid,
      isDirect,
      conversationSlug,
      by: normalizarJid(payload.from) || null,
      timestamp: parseDate(payload.timestamp, envTs),
    } satisfies InboundDelete);
  }

  private handleInboundAck(payload: Record<string, unknown>, envTs?: string): void {
    const chatJid = normalizarJid(payload.chat_id ?? payload.from);
    const ids = Array.isArray(payload.ids)
      ? payload.ids.map((x) => asString(x)).filter(Boolean)
      : [asString(payload.id)].filter(Boolean);
    if (!chatJid || ids.length === 0) return;

    const { isDirect, conversationSlug, groupName } = this.resolveConv(chatJid);
    const status = mapAckStatus(payload.ack ?? payload.receipt_type);

    for (const targetId of ids) {
      this.emitter.emit('receipt', {
        groupJid: chatJid,
        groupName,
        isDirect,
        conversationSlug,
        targetId,
        status,
        readBy: status === 'read' ? 1 : 0,
        deliveredBy: status === 'delivered' || status === 'read' ? 1 : 0,
        readByJids: [],
        deliveredByJids: [],
        timestamp: parseDate(payload.timestamp, envTs),
      } satisfies InboundReceipt);
    }
  }

  private handleInboundPresence(payload: Record<string, unknown>, envTs?: string): void {
    const chatJid = normalizarJid(payload.chat_id ?? payload.from);
    if (!chatJid) return;
    const { isDirect, conversationSlug } = this.resolveConv(chatJid);
    const participant = normalizarJid(payload.from ?? chatJid);

    this.emitter.emit('presence', {
      chatJid,
      isDirect,
      conversationSlug,
      participant,
      state: mapPresenceState(payload.type ?? payload.state),
      lastSeen: null,
      timestamp: parseDate(payload.timestamp, envTs),
    } satisfies InboundPresence);
  }

  private handleInboundCall(event: string, payload: Record<string, unknown>, envTs?: string): void {
    const callId = asString(payload.call_id ?? payload.id);
    const chatJid = normalizarJid(payload.chat_id ?? payload.from);
    if (!callId || !chatJid) return;

    const { isDirect, conversationSlug } = this.resolveConv(chatJid);
    const { status, outcome } = mapCallOutcome(event);

    this.emitter.emit('call', {
      callId,
      chatJid,
      isDirect,
      conversationSlug,
      from: normalizarJid(payload.from ?? chatJid),
      fromName: asString(payload.sender_display_name ?? payload.from_name) || chatJid,
      isVideo: Boolean(payload.is_video),
      isGroup: !isDirect,
      status,
      outcome,
      timestamp: parseDate(payload.timestamp, envTs),
    } satisfies InboundCall);
  }

  private async downloadMedia(msgId: string, chatJid: string): Promise<Readable> {
    const url = `${this.baseUrl}/message/${encodeURIComponent(msgId)}/download?phone=${encodeURIComponent(chatJid)}`;
    const res = await this.fetchFn(url, { headers: this.buildHeaders() });
    if (!res.ok || !res.body) {
      throw new Error(`GOWA media download failed (${res.status})`);
    }
    return Readable.fromWeb(res.body as unknown as import('node:stream/web').ReadableStream);
  }

  private async fetchDeviceStatus(): Promise<{ connected: boolean; jid?: string }> {
    const path = this.deviceId
      ? `/devices/${encodeURIComponent(this.deviceId)}/status`
      : '/app/info';
    const res = await this.requestJson<{
      results?: { is_logged_in?: boolean; is_connected?: boolean; jid?: string; device_id?: string };
    }>('GET', path);
    const results = res?.results;
    if (!results) return { connected: false };
    const connected = Boolean(results.is_logged_in ?? results.is_connected ?? results.jid);
    return {
      connected,
      jid: results.jid ? normalizarJid(results.jid) : undefined,
    };
  }

  private buildHeaders(extra?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = { ...extra };
    if (this.authHeader) headers.Authorization = this.authHeader;
    if (this.deviceId) headers['X-Device-Id'] = this.deviceId;
    return headers;
  }

  private async requestJson<T = unknown>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<T> {
    const headers = this.buildHeaders(
      body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    );
    const res = await this.fetchFn(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`GOWA ${method} ${path} failed (${res.status}): ${text.slice(0, 200)}`);
    }
    return text ? (JSON.parse(text) as T) : ({} as T);
  }

  private async requestForm<T = unknown>(path: string, form: FormData): Promise<T> {
    const res = await this.fetchFn(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: this.buildHeaders(),
      body: form,
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`GOWA POST ${path} failed (${res.status}): ${text.slice(0, 200)}`);
    }
    return text ? (JSON.parse(text) as T) : ({} as T);
  }

  private emitStatus(connection: string | undefined, qr: string | null): void {
    this.emitter.emit('status', { connection, qr } satisfies GatewayStatus);
  }

  private trackSentId(id: string): void {
    this.recentSentIds.add(id);
    if (this.recentSentIds.size > 500) {
      const first = this.recentSentIds.values().next().value;
      if (first) this.recentSentIds.delete(first);
    }
  }
}

export { slugify };
