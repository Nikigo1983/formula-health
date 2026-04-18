import { getLocaleFromCookies } from "@/lib/i18n/server";
import { getMessages } from "@/lib/i18n/shared";
import { UpdatePasswordForm } from "@/components/auth/update-password-form";

export default async function UpdatePasswordPage() {
  const locale = await getLocaleFromCookies();
  const dictionary = getMessages(locale);
  return <UpdatePasswordForm labels={dictionary.auth.recovery} />;
}
