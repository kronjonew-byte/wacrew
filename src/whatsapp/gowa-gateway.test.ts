import { createHmac } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type {
  InboundCall,
  InboundDelete,
  InboundEdit,
  InboundMessage,
  InboundPresence,
  InboundReaction,
  InboundReceipt,
} from '../core/message.js';
import { GowaGateway } from './gowa-gateway.js';

function makeFetchMock(responses: Array<{ ok?: boolean; status?: number; body?: unknown }>) {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  let idx = 0;
  const fetchFn: typeof globalThis.fetch = vi.fn(async (input, init) => {
    const url = typeof input === 'string' ? input : input.toString();
    calls.push({ url, init });
    const next = responses[idx++] ?? { ok: true, status: 200, body: { results: {} } };
    const status = next.status ?? (next.ok === false ? 500 : 200);
    return new Response(JSON.stringify(next.body ?? {}), {
      status,
      headers: { 'content-type': 'application/json' },
    });
  });
  return { fetchFn, calls };
}

describe('GowaGateway', () => {
  it('envia texto e checa número usando headers Basic Auth e X-Device-Id', async () => {
    const { fetchFn, calls } = makeFetchMock([
      { body: { results: { message_id: 'msg-1' } } },
      { body: { results: { is_on_whatsapp: true } } },
    ]);

    const gw = new GowaGateway({
      baseUrl: 'http://127.0.0.1:3000/',
      user: 'admin',
      pass: 'secret',
      deviceId: 'dev-1',
      fetchFn,
    });

    await gw.sendText('628123456789@s.whatsapp.net', 'Halo', undefined, undefined, 'quoted-1');
    const check = await gw.checkNumber('+62 812-3456-789');

    expect(calls[0]?.url).toBe('http://127.0.0.1:3000/send/message');
    const headers0 = calls[0]?.init?.headers as Record<string, string>;
    expect(headers0.Authorization).toBe(`Basic ${Buffer.from('admin:secret').toString('base64')}`);
    expect(headers0['X-Device-Id']).toBe('dev-1');
    expect(JSON.parse(calls[0]?.init?.body as string)).toEqual({
      phone: '628123456789@s.whatsapp.net',
      message: 'Halo',
      reply_message_id: 'quoted-1',
    });

    expect(calls[1]?.url).toBe('http://127.0.0.1:3000/user/check?phone=628123456789');
    expect(check).toEqual({ exists: true, jid: '628123456789@s.whatsapp.net' });
  });

  it('executa entregarHumano com chat-presence e envio de balões', async () => {
    const { fetchFn, calls } = makeFetchMock([
      { body: { results: {} } }, // chat-presence start
      { body: { results: { message_id: 'm1' } } }, // send/message
      { body: { results: {} } }, // chat-presence stop (finally)
    ]);

    const gw = new GowaGateway({ baseUrl: 'http://localhost:3000', fetchFn });
    const progress: number[] = [];
    const res = await gw.entregarHumano(
      '628111@s.whatsapp.net',
      [
        { tipo: 'digitando', ms: 1 },
        { tipo: 'enviar', texto: 'Halo kak' },
      ],
      undefined,
      (n) => progress.push(n),
    );

    expect(res).toEqual({ enviados: 1, total: 1, cancelado: false });
    expect(progress).toEqual([1]);
    expect(calls.map((c) => new URL(c.url).pathname)).toEqual([
      '/send/chat-presence',
      '/send/message',
      '/send/chat-presence',
    ]);
  });

  it('mapeia webhooks de message, reaction, edit, delete, ack, presence e call', async () => {
    const gw = new GowaGateway({ baseUrl: 'http://localhost:3000' });

    const messages: InboundMessage[] = [];
    const reactions: InboundReaction[] = [];
    const edits: InboundEdit[] = [];
    const deletes: InboundDelete[] = [];
    const receipts: InboundReceipt[] = [];
    const presences: InboundPresence[] = [];
    const calls: InboundCall[] = [];

    gw.onMessage((m) => messages.push(m));
    gw.onReaction((r) => reactions.push(r));
    gw.onEdit((e) => edits.push(e));
    gw.onDelete((d) => deletes.push(d));
    gw.onReceipt((rc) => receipts.push(rc));
    gw.onPresence((p) => presences.push(p));
    gw.onCall((c) => calls.push(c));

    await gw.handleWebhook({
      event: 'message',
      device_jid: '628000@s.whatsapp.net',
      timestamp: '2026-12-16T05:00:00Z',
      payload: {
        id: 'msg-100',
        chat_id: '628123456789@s.whatsapp.net',
        from: '628123456789@s.whatsapp.net',
        sender_display_name: 'Budi',
        body: 'Permisi, mau tanya',
        is_from_me: false,
      },
    });
    expect(gw.selfJid()).toBe('628000@s.whatsapp.net');
    expect(messages).toHaveLength(1);
    expect(messages[0]?.text).toBe('Permisi, mau tanya');
    expect(messages[0]?.senderName).toBe('Budi');
    expect(messages[0]?.isDirect).toBe(true);

    await gw.handleWebhook({
      event: 'message.reaction',
      payload: {
        chat_id: '628123456789@s.whatsapp.net',
        from: '628123456789@s.whatsapp.net',
        reacted_message_id: 'msg-100',
        reaction: '👍',
      },
    });
    expect(reactions[0]?.emoji).toBe('👍');
    expect(reactions[0]?.targetId).toBe('msg-100');

    await gw.handleWebhook({
      event: 'message.edited',
      payload: {
        chat_id: '628123456789@s.whatsapp.net',
        original_message_id: 'msg-100',
        body: 'Permisi, mau tanya harga',
      },
    });
    expect(edits[0]?.newText).toBe('Permisi, mau tanya harga');

    await gw.handleWebhook({
      event: 'message.revoked',
      payload: {
        chat_id: '628123456789@s.whatsapp.net',
        revoked_message_id: 'msg-100',
        from: '628123456789@s.whatsapp.net',
      },
    });
    expect(deletes[0]?.targetId).toBe('msg-100');

    await gw.handleWebhook({
      event: 'message.ack',
      payload: {
        chat_id: '628123456789@s.whatsapp.net',
        ids: ['msg-101'],
        ack: 3,
      },
    });
    expect(receipts[0]?.status).toBe('read');

    await gw.handleWebhook({
      event: 'chat_presence',
      payload: {
        chat_id: '628123456789@s.whatsapp.net',
        from: '628123456789@s.whatsapp.net',
        type: 'composing',
      },
    });
    expect(presences[0]?.state).toBe('composing');

    await gw.handleWebhook({
      event: 'call.reject',
      payload: {
        call_id: 'call-1',
        chat_id: '628123456789@s.whatsapp.net',
        from: '628123456789@s.whatsapp.net',
        is_video: false,
      },
    });
    expect(calls[0]?.outcome).toBe('rejected');
  });

  it('memverifikasi signature HMAC-SHA256 webhook saat GOWA_WEBHOOK_SECRET diatur', async () => {
    const secret = 'my-secret';
    const gw = new GowaGateway({ baseUrl: 'http://localhost:3000', webhookSecret: secret });
    const rawBody = JSON.stringify({ event: 'device.connected', payload: {} });
    const sig = createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');

    await expect(
      gw.handleWebhook(JSON.parse(rawBody), { 'x-hub-signature-256': `sha256=${sig}` }, rawBody),
    ).resolves.toBeUndefined();

    await expect(
      gw.handleWebhook(JSON.parse(rawBody), { 'x-hub-signature-256': 'sha256=deadbeef' }, rawBody),
    ).rejects.toThrow('Invalid GOWA webhook signature');
  });
});
