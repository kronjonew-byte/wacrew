import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, getMessages, isValidLocale, LOCALES, translatePhrase } from "./i18n";

describe("i18n", () => {
  it("supports id, en, and pt-BR with complete navigation and login translations", () => {
    expect(LOCALES).toEqual(["id", "en", "pt-BR"]);
    expect(DEFAULT_LOCALE).toBe("id");

    for (const loc of LOCALES) {
      const m = getMessages(loc);
      expect(m.nav.today).toBeTruthy();
      expect(m.nav.inbox).toBeTruthy();
      expect(m.nav.settings).toBeTruthy();
      expect(m.login.signIn).toBeTruthy();
      expect(m.menu.language).toBeTruthy();
      expect(m.config.sections.conexao).toBeTruthy();
    }

    expect(getMessages("id").nav.inbox).toBe("Kotak Masuk");
    expect(getMessages("en").nav.inbox).toBe("Inbox");
    expect(getMessages("pt-BR").nav.inbox).toBe("Caixa");
  });

  it("translates dynamic dashboard, date, relative time, and Hoje patterns", () => {
    expect(translatePhrase("id", "nenhuma nos 30 dias anteriores")).toBe("tidak ada dalam 30 hari sebelumnya");
    expect(translatePhrase("en", "nenhuma nos 30 dias anteriores")).toBe("none in the previous 30 days");

    expect(translatePhrase("id", "nenhuma em novembro")).toBe("tidak ada di November");
    expect(translatePhrase("en", "nenhuma em novembro")).toBe("none in November");

    expect(translatePhrase("id", "Quarta, 17 de dezembro")).toBe("Rabu, 17 Desember");
    expect(translatePhrase("en", "Quarta, 17 de dezembro")).toBe("Wednesday, December 17");

    expect(translatePhrase("id", "há 12min")).toBe("12 mnt lalu");
    expect(translatePhrase("en", "há 3h")).toBe("3h ago");

    expect(
      translatePhrase("id", "Ninguém esperando resposta, a IA sem envios na fila e nenhum compromisso até o fim do dia."),
    ).toBe("Tidak ada yang menunggu balasan, AI tidak ada antrean kirim, dan tidak ada jadwal hari ini.");

    expect(translatePhrase("id", "Painel")).toBe("Dasbor");
    expect(translatePhrase("en", "Painel")).toBe("Dashboard");
    expect(translatePhrase("pt-BR", "Painel")).toBe("Painel");
  });

  it("validates locale strings safely", () => {
    expect(isValidLocale("id")).toBe(true);
    expect(isValidLocale("en")).toBe(true);
    expect(isValidLocale("pt-BR")).toBe(true);
    expect(isValidLocale("fr")).toBe(false);
    expect(isValidLocale(null)).toBe(false);
  });
});
