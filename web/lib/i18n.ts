import { PHRASES } from "./i18n-phrases";
export type Locale = "id" | "en" | "pt-BR";

export const DEFAULT_LOCALE: Locale = "id";

export const LOCALES: readonly Locale[] = ["id", "en", "pt-BR"] as const;

export const LOCALE_LABELS: Record<Locale, string> = {
  id: "Indonesia",
  en: "English",
  "pt-BR": "Português",
};

export const LOCALE_SHORT: Record<Locale, string> = {
  id: "ID",
  en: "EN",
  "pt-BR": "PT",
};

export function isValidLocale(value: unknown): value is Locale {
  return value === "id" || value === "en" || value === "pt-BR";
}

export interface Messages {
  nav: {
    today: string;
    inbox: string;
    clients: string;
    office: string;
    calendar: string;
    dashboard: string;
    team: string;
    links: string;
    contacts: string;
    settings: string;
    newChat: string;
    search: string;
    more: string;
  };
  menu: {
    accountAndSections: string;
    signedInAs: string;
    searchOrGoTo: string;
    installApp: string;
    lightTheme: string;
    darkTheme: string;
    language: string;
    signOut: string;
    signingOut: string;
  };
  cmdk: {
    placeholder: string;
    goTo: string;
    actions: string;
    goToGroup: string;
    noResults: string;
    navigateHint: string;
    selectHint: string;
    closeHint: string;
  };
  login: {
    title: string;
    continueGoogle: string;
    continueEmailCode: string;
    orUsernamePassword: string;
    username: string;
    password: string;
    show: string;
    hide: string;
    capsLock: string;
    signIn: string;
    signingIn: string;
    emailLabel: string;
    sendCode: string;
    sending: string;
    back: string;
    codeSentTo: string;
    codeLabel: string;
    verifyAndSignIn: string;
    resendCode: string;
    resendIn: string;
    changeEmail: string;
    privacy: string;
  };
  config: {
    sections: {
      conexao: string;
      sincronizacao: string;
      grupos: string;
      radar: string;
      transcricao: string;
      time: string;
      apps: string;
    };
    groups: {
      whatsapp: string;
      alertsAudio: string;
      people: string;
    };
  };
  common: {
    loading: string;
    save: string;
    cancel: string;
    close: string;
  };
}

const DICT: Record<Locale, Messages> = {
  id: {
    nav: {
      today: "Hari Ini",
      inbox: "Kotak Masuk",
      clients: "Klien",
      office: "Kantor",
      calendar: "Agenda",
      dashboard: "Dasbor",
      team: "Tim",
      links: "Tautan proyek",
      contacts: "Kontak",
      settings: "Pengaturan",
      newChat: "Percakapan baru",
      search: "Cari",
      more: "Lainnya",
    },
    menu: {
      accountAndSections: "Akun dan menu",
      signedInAs: "Masuk sebagai",
      searchOrGoTo: "Cari atau buka",
      installApp: "Instal aplikasi",
      lightTheme: "Tema terang",
      darkTheme: "Tema gelap",
      language: "Bahasa",
      signOut: "Keluar",
      signingOut: "Keluar...",
    },
    cmdk: {
      placeholder: "Cari grup, halaman, atau aksi...",
      goTo: "Buka",
      actions: "Aksi",
      goToGroup: "Buka grup",
      noResults: "Tidak ada hasil ditemukan.",
      navigateHint: "navigasi",
      selectHint: "pilih",
      closeHint: "tutup",
    },
    login: {
      title: "Masuk ke panel",
      continueGoogle: "Lanjutkan dengan Google",
      continueEmailCode: "Masuk dengan kode email",
      orUsernamePassword: "atau pakai username dan kata sandi",
      username: "Username",
      password: "Kata sandi",
      show: "Lihat",
      hide: "Sembunyikan",
      capsLock: "Caps Lock aktif",
      signIn: "Masuk",
      signingIn: "Sedang masuk...",
      emailLabel: "Email",
      sendCode: "Kirim kode",
      sending: "Mengirim...",
      back: "Kembali",
      codeSentTo: "Kode dikirim ke",
      codeLabel: "Kode verifikasi",
      verifyAndSignIn: "Verifikasi & masuk",
      resendCode: "Kirim ulang kode",
      resendIn: "Kirim ulang dalam",
      changeEmail: "Ganti email",
      privacy: "Privasi",
    },
    config: {
      sections: {
        conexao: "Koneksi",
        sincronizacao: "Sinkronisasi",
        grupos: "Grup",
        radar: "Radar",
        transcricao: "Transkripsi",
        time: "Tim saya",
        apps: "Aplikasi AI",
      },
      groups: {
        whatsapp: "WhatsApp",
        alertsAudio: "Notifikasi & audio",
        people: "Tim & AI",
      },
    },
    common: {
      loading: "Memuat...",
      save: "Simpan",
      cancel: "Batal",
      close: "Tutup",
    },
  },
  en: {
    nav: {
      today: "Today",
      inbox: "Inbox",
      clients: "Clients",
      office: "Office",
      calendar: "Calendar",
      dashboard: "Dashboard",
      team: "Team",
      links: "Project links",
      contacts: "Contacts",
      settings: "Settings",
      newChat: "New chat",
      search: "Search",
      more: "More",
    },
    menu: {
      accountAndSections: "Account & sections",
      signedInAs: "Signed in as",
      searchOrGoTo: "Search or go to",
      installApp: "Install app",
      lightTheme: "Light theme",
      darkTheme: "Dark theme",
      language: "Language",
      signOut: "Sign out",
      signingOut: "Signing out...",
    },
    cmdk: {
      placeholder: "Search groups, pages, or actions...",
      goTo: "Go to",
      actions: "Actions",
      goToGroup: "Go to group",
      noResults: "No results found.",
      navigateHint: "navigate",
      selectHint: "select",
      closeHint: "close",
    },
    login: {
      title: "Sign in to panel",
      continueGoogle: "Continue with Google",
      continueEmailCode: "Sign in with email code",
      orUsernamePassword: "or use username and password",
      username: "Username",
      password: "Password",
      show: "Show",
      hide: "Hide",
      capsLock: "Caps Lock is on",
      signIn: "Sign in",
      signingIn: "Signing in...",
      emailLabel: "Email",
      sendCode: "Send code",
      sending: "Sending...",
      back: "Back",
      codeSentTo: "Code sent to",
      codeLabel: "Verification code",
      verifyAndSignIn: "Verify & sign in",
      resendCode: "Resend code",
      resendIn: "Resend in",
      changeEmail: "Change email",
      privacy: "Privacy",
    },
    config: {
      sections: {
        conexao: "Connection",
        sincronizacao: "Sync",
        grupos: "Groups",
        radar: "Radar",
        transcricao: "Transcription",
        time: "My team",
        apps: "AI Apps",
      },
      groups: {
        whatsapp: "WhatsApp",
        alertsAudio: "Alerts & audio",
        people: "People & AI",
      },
    },
    common: {
      loading: "Loading...",
      save: "Save",
      cancel: "Cancel",
      close: "Close",
    },
  },
  "pt-BR": {
    nav: {
      today: "Hoje",
      inbox: "Caixa",
      clients: "Clientes",
      office: "Escritório",
      calendar: "Agenda",
      dashboard: "Painel",
      team: "Equipe",
      links: "Links de projeto",
      contacts: "Contatos",
      settings: "Configurações",
      newChat: "Nova conversa",
      search: "Buscar",
      more: "Mais",
    },
    menu: {
      accountAndSections: "Conta e seções",
      signedInAs: "Conectado como",
      searchOrGoTo: "Buscar ou ir para",
      installApp: "Instalar app",
      lightTheme: "Tema claro",
      darkTheme: "Tema escuro",
      language: "Idioma",
      signOut: "Sair",
      signingOut: "Saindo...",
    },
    cmdk: {
      placeholder: "Buscar grupos, páginas ou ações...",
      goTo: "Ir para",
      actions: "Ações",
      goToGroup: "Ir para grupo",
      noResults: "Nada encontrado.",
      navigateHint: "navegar",
      selectHint: "abrir",
      closeHint: "fechar",
    },
    login: {
      title: "Entrar no painel",
      continueGoogle: "Continuar com Google",
      continueEmailCode: "Entrar com código no e-mail",
      orUsernamePassword: "ou com usuário e senha",
      username: "Usuário",
      password: "Senha",
      show: "Ver",
      hide: "Ocultar",
      capsLock: "Caps Lock ligado",
      signIn: "Entrar",
      signingIn: "Entrando...",
      emailLabel: "E-mail",
      sendCode: "Enviar código",
      sending: "Enviando...",
      back: "Voltar",
      codeSentTo: "Código enviado para",
      codeLabel: "Código de verificação",
      verifyAndSignIn: "Verificar e entrar",
      resendCode: "Reenviar código",
      resendIn: "Reenviar em",
      changeEmail: "Trocar e-mail",
      privacy: "Privacidade",
    },
    config: {
      sections: {
        conexao: "Conexão",
        sincronizacao: "Sincronização",
        grupos: "Grupos",
        radar: "Radar",
        transcricao: "Transcrição",
        time: "Meu time",
        apps: "Apps de IA",
      },
      groups: {
        whatsapp: "WhatsApp",
        alertsAudio: "Avisos e áudio",
        people: "Pessoas",
      },
    },
    common: {
      loading: "Carregando...",
      save: "Salvar",
      cancel: "Cancelar",
      close: "Fechar",
    },
  },
};

export function getMessages(locale: Locale): Messages {
  return DICT[locale] ?? DICT[DEFAULT_LOCALE];
}

const MONTHS_MAP: Record<string, { id: string; en: string }> = {
  janeiro: { id: "Januari", en: "January" },
  fevereiro: { id: "Februari", en: "February" },
  março: { id: "Maret", en: "March" },
  abril: { id: "April", en: "April" },
  maio: { id: "Mei", en: "May" },
  junho: { id: "Juni", en: "June" },
  julho: { id: "Juli", en: "July" },
  agosto: { id: "Agustus", en: "August" },
  setembro: { id: "September", en: "September" },
  outubro: { id: "Oktober", en: "October" },
  novembro: { id: "November", en: "November" },
  dezembro: { id: "Desember", en: "December" },
  jan: { id: "Jan", en: "Jan" },
  fev: { id: "Feb", en: "Feb" },
  mar: { id: "Mar", en: "Mar" },
  abr: { id: "Apr", en: "Apr" },
  mai: { id: "Mei", en: "May" },
  jun: { id: "Jun", en: "Jun" },
  jul: { id: "Jul", en: "Jul" },
  ago: { id: "Agu", en: "Aug" },
  set: { id: "Sep", en: "Sep" },
  out: { id: "Okt", en: "Oct" },
  nov: { id: "Nov", en: "Nov" },
  dez: { id: "Des", en: "Dec" },
};

const WEEKDAYS_MAP: Record<string, { id: string; en: string }> = {
  domingo: { id: "Minggu", en: "Sunday" },
  segunda: { id: "Senin", en: "Monday" },
  terça: { id: "Selasa", en: "Tuesday" },
  quarta: { id: "Rabu", en: "Wednesday" },
  quinta: { id: "Kamis", en: "Thursday" },
  sexta: { id: "Jumat", en: "Friday" },
  sábado: { id: "Sabtu", en: "Saturday" },
  dom: { id: "Min", en: "Sun" },
  seg: { id: "Sen", en: "Mon" },
  ter: { id: "Sel", en: "Tue" },
  qua: { id: "Rab", en: "Wed" },
  qui: { id: "Kam", en: "Thu" },
  sex: { id: "Jum", en: "Fri" },
  sáb: { id: "Sab", en: "Sat" },
};

function translateMonth(locale: "id" | "en", raw: string): string {
  const m = MONTHS_MAP[raw.trim().toLowerCase()];
  return m ? m[locale] : raw;
}

export function translatePhrase(locale: Locale, ptText: string): string {
  if (locale === "pt-BR" || !ptText) return ptText;
  const entry = PHRASES[ptText];
  if (entry) return entry[locale] ?? ptText;

  const trimmed = ptText.trim();
  const entryTrimmed = PHRASES[trimmed];
  if (entryTrimmed) return entryTrimmed[locale] ?? ptText;

  // Month & weekday standalone
  const mMonth = MONTHS_MAP[trimmed.toLowerCase()];
  if (mMonth) return mMonth[locale];
  const mDay = WEEKDAYS_MAP[trimmed.toLowerCase()];
  if (mDay) return mDay[locale];

  // "Quarta, 17 de dezembro"
  const dateExt = /^(Domingo|Segunda|Terça|Quarta|Quinta|Sexta|Sábado),\s*(\d+)\s+de\s+([a-zç]+)$/i.exec(trimmed);
  if (dateExt) {
    const wd = WEEKDAYS_MAP[dateExt[1].toLowerCase()]?.[locale] ?? dateExt[1];
    const mo = translateMonth(locale, dateExt[3]);
    return locale === "id" ? `${wd}, ${dateExt[2]} ${mo}` : `${wd}, ${mo} ${dateExt[2]}`;
  }

  // Dashboard indicator footers & periods
  let m = /^nenhuma nos (\d+) dias anteriores$/i.exec(trimmed);
  if (m) return locale === "id" ? `tidak ada dalam ${m[1]} hari sebelumnya` : `none in the previous ${m[1]} days`;

  m = /^vs\. (\d+) dias anteriores$/i.exec(trimmed);
  if (m) return locale === "id" ? `vs. ${m[1]} hari sebelumnya` : `vs. previous ${m[1]} days`;

  m = /^sem respostas nos (\d+) dias anteriores$/i.exec(trimmed);
  if (m) return locale === "id" ? `belum ada balasan dalam ${m[1]} hari sebelumnya` : `no replies in previous ${m[1]} days`;

  m = /^igual aos (\d+) dias anteriores$/i.exec(trimmed);
  if (m) return locale === "id" ? `sama dengan ${m[1]} hari sebelumnya` : `same as previous ${m[1]} days`;

  if (trimmed === "mais rápido que antes") return locale === "id" ? "lebih cepat dari sebelumnya" : "faster than before";
  if (trimmed === "mais lento que antes") return locale === "id" ? "lebih lambat dari sebelumnya" : "slower than before";

  m = /^nenhuma em (.+)$/i.exec(trimmed);
  if (m) return locale === "id" ? `tidak ada di ${translateMonth(locale, m[1])}` : `none in ${translateMonth(locale, m[1])}`;

  m = /^(\d+) em (.+)$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} di ${translateMonth(locale, m[2])}` : `${m[1]} in ${translateMonth(locale, m[2])}`;

  m = /^conversa desde ([a-zç]+)\s+(\d{4})$/i.exec(trimmed);
  if (m) return locale === "id" ? `percakapan sejak ${translateMonth(locale, m[1])} ${m[2]}` : `chat since ${translateMonth(locale, m[1])} ${m[2]}`;

  m = /^(\d+)\s+dias?$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} hari` : `${m[1]} ${m[1] === "1" ? "day" : "days"}`;

  // Relative time ("há 12min", "há 3h", "há 1 dia", "há 2 dias")
  m = /^há\s+(\d+)\s*min$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} mnt lalu` : `${m[1]}m ago`;
  m = /^há\s+(\d+)\s*h$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} j lalu` : `${m[1]}h ago`;
  m = /^há\s+(\d+)\s+dias?$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} hari lalu` : `${m[1]} ${m[1] === "1" ? "day" : "days"} ago`;

  // Counts
  m = /^(\d+)\s+mensage(?:m|ns)$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} pesan` : `${m[1]} ${m[1] === "1" ? "message" : "messages"}`;
  m = /^(\d+)\s+clientes?$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} klien` : `${m[1]} ${m[1] === "1" ? "client" : "clients"}`;
  m = /^(\d+)\s+conversas?$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} percakapan` : `${m[1]} ${m[1] === "1" ? "conversation" : "conversations"}`;
  m = /^(\d+)\s+respostas?$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} balasan` : `${m[1]} ${m[1] === "1" ? "reply" : "replies"}`;
  m = /^(\d+)\s+na fila$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} dalam antrean` : `${m[1]} in queue`;
  if (trimmed === "fila vazia") return locale === "id" ? "antrean kosong" : "queue empty";
  if (trimmed === "nada na fila") return locale === "id" ? "tidak ada di antrean" : "nothing in queue";
  if (trimmed === "fila indisponível") return locale === "id" ? "antrean tidak tersedia" : "queue unavailable";
  m = /^(\d+)\s+entregando agora$/i.exec(trimmed);
  if (m) return locale === "id" ? `${m[1]} mengirim sekarang` : `${m[1]} sending now`;
  m = /^próxima às (.+)$/i.exec(trimmed);
  if (m) return locale === "id" ? `berikutnya pukul ${m[1]}` : `next at ${m[1]}`;

  // Signals & contracts
  m = /^renova em (\d+) dias?$/i.exec(trimmed);
  if (m) return locale === "id" ? `perpanjangan ${m[1]} hari lagi` : `renews in ${m[1]} days`;

  // Hoje header sentence (fraseDoDia)
  if (trimmed.includes("esperando resposta") && (trimmed.includes("a IA") || trimmed.includes("compromisso"))) {
    let out = trimmed;
    out = out.replace(/Ninguém esperando resposta/g, locale === "id" ? "Tidak ada yang menunggu balasan" : "Nobody waiting for a reply");
    out = out.replace(/(\d+)\s+clientes?\s+esperando resposta/g, (_, n) =>
      locale === "id" ? `${n} klien menunggu balasan` : `${n} ${n === "1" ? "client" : "clients"} waiting for a reply`,
    );
    out = out.replace(/a IA sem envios na fila/g, locale === "id" ? "AI tidak ada antrean kirim" : "AI has no queued sends");
    out = out.replace(/a IA cuidando de (\d+)\s+conversas?/g, (_, n) =>
      locale === "id" ? `AI menangani ${n} percakapan` : `AI handling ${n} ${n === "1" ? "conversation" : "conversations"}`,
    );
    out = out.replace(/nenhum compromisso até o fim do dia/g, locale === "id" ? "tidak ada jadwal hari ini" : "no appointments for the rest of the day");
    out = out.replace(/(\d+)\s+compromissos?\s+até o fim do dia/g, (_, n) =>
      locale === "id" ? `${n} jadwal hari ini` : `${n} ${n === "1" ? "appointment" : "appointments"} remaining today`,
    );
    out = out.replace(/\s+e\s+/g, locale === "id" ? ", dan " : ", and ");
    return out;
  }

  return ptText;
}
