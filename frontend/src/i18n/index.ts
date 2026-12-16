import { defaultLocale, isLocale, type Locale } from "./config";
import { en, type Dictionary } from "./dictionaries/en";
import { kn } from "./dictionaries/kn";
import { mr } from "./dictionaries/mr";

const dictionaries: Record<Locale, Dictionary> = { en, mr, kn };

export function getDictionary(locale: string): Dictionary {
  return dictionaries[isLocale(locale) ? locale : defaultLocale];
}

export function resolveLocale(locale: string): Locale {
  return isLocale(locale) ? locale : defaultLocale;
}

export function localePath(locale: Locale, path = ""): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean === "/" ? "" : clean}`;
}

export type { Dictionary };
