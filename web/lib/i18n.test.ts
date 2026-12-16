import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, getMessages, isValidLocale, LOCALES } from "./i18n";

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

  it("validates locale strings safely", () => {
    expect(isValidLocale("id")).toBe(true);
    expect(isValidLocale("en")).toBe(true);
    expect(isValidLocale("pt-BR")).toBe(true);
    expect(isValidLocale("fr")).toBe(false);
    expect(isValidLocale(null)).toBe(false);
  });
});
