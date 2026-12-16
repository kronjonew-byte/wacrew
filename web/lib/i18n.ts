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

export function translatePhrase(locale: Locale, ptText: string): string {
  if (locale === "pt-BR") return ptText;
  const entry = PHRASES[ptText];
  if (!entry) return ptText;
  return entry[locale] ?? ptText;
}
