import { cookies } from "next/headers";
import { DEFAULT_LOCALE, isValidLocale, type Locale, translatePhrase } from "./i18n";

export async function getServerLocale(): Promise<Locale> {
  try {
    const val = (await cookies()).get("wac-lang")?.value;
    return isValidLocale(val) ? val : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export async function getServerTx(): Promise<(ptText: string) => string> {
  const locale = await getServerLocale();
  return (ptText: string) => translatePhrase(locale, ptText);
}
