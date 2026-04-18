"use client";

import { useRouter } from "next/navigation";
import { LanguageSwitcher } from "@/components/auth/language-switcher";
import { LOCALE_COOKIE } from "@/lib/i18n/shared";
import type { Locale } from "@/types/auth";

type DashboardLanguageSwitcherProps = {
  locale: Locale;
};

export function DashboardLanguageSwitcher({ locale }: DashboardLanguageSwitcherProps) {
  const router = useRouter();

  const onChange = (nextLocale: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return <LanguageSwitcher locale={locale} onChange={onChange} />;
}
