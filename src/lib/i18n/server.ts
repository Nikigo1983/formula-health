import "server-only";

import { cookies } from "next/headers";
import { DEFAULT_LOCALE, getMessages, isLocale } from "@/lib/i18n/shared";
import type { Locale } from "@/types/auth";

export async function getLocaleFromCookies(): Promise<Locale> {
  const cookieStore = await cookies();
  const locale = cookieStore.get("lang")?.value;
  return locale && isLocale(locale) ? locale : DEFAULT_LOCALE;
}

export async function getServerI18n() {
  const locale = await getLocaleFromCookies();
  return {
    locale,
    messages: getMessages(locale),
  };
}
