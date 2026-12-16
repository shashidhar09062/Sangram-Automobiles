export const locales = ["en", "mr", "kn"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  en: "English",
  mr: "मराठी",
  kn: "ಕನ್ನಡ",
};

export const localeShort: Record<Locale, string> = {
  en: "EN",
  mr: "मराठी",
  kn: "ಕನ್ನಡ",
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export const htmlLang: Record<Locale, string> = {
  en: "en-IN",
  mr: "mr-IN",
  kn: "kn-IN",
};
