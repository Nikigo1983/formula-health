import { AuthModule } from "@/components/auth/auth-module";
import { messages } from "@/messages";
import { getLocaleFromCookies } from "@/lib/i18n/server";

export default async function AuthPage() {
  const locale = await getLocaleFromCookies();
  return <AuthModule initialLocale={locale} dictionaries={messages} />;
}
