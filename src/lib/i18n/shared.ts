import { messages } from "@/messages";
import type { Locale } from "@/types/auth";

export const LOCALE_COOKIE = "lang";
export const DEFAULT_LOCALE: Locale = "ru";
export const localeOptions: Locale[] = ["ru", "en"];

export function isLocale(value: string): value is Locale {
  return localeOptions.includes(value as Locale);
}

export function getMessages(locale: Locale) {
  return messages[locale];
}
