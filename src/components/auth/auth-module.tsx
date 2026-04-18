"use client";

import { type FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AuthTabs } from "@/components/auth/auth-tabs";
import { FormField } from "@/components/auth/form-field";
import { LanguageSwitcher } from "@/components/auth/language-switcher";
import { LogoBlock } from "@/components/auth/logo-block";
import { PasswordInput } from "@/components/auth/password-input";
import { LOCALE_COOKIE } from "@/lib/i18n/shared";
import { createSignInSchema, createSignUpSchema } from "@/lib/validation/auth";
import type { Messages } from "@/messages";
import { createClient } from "@/supabase/client";
import type { AuthMode, Locale, SignInFormValues, SignUpFormValues } from "@/types/auth";

type AuthModuleProps = {
  initialLocale: Locale;
  dictionaries: Record<Locale, Messages>;
};

type FormErrors = Partial<Record<keyof SignUpFormValues | keyof SignInFormValues, string>>;

function isSupabaseConfigurationError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message;
  return (
    msg.includes("Missing Supabase") ||
    msg.includes("URL and API key are required") ||
    msg.includes("required to create a Supabase client")
  );
}

const EMPTY_SIGN_IN: SignInFormValues = {
  email: "",
  password: "",
};

const EMPTY_SIGN_UP: SignUpFormValues = {
  firstName: "",
  lastName: "",
  gender: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export function AuthModule({ initialLocale, dictionaries }: AuthModuleProps) {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [signInValues, setSignInValues] = useState<SignInFormValues>(EMPTY_SIGN_IN);
  const [signUpValues, setSignUpValues] = useState<SignUpFormValues>(EMPTY_SIGN_UP);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);

  const dictionary = useMemo(() => dictionaries[locale], [dictionaries, locale]);

  const setLanguage = (nextLocale: Locale) => {
    setLocale(nextLocale);
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    setErrors({});
    setStatus(null);
  };

  const onSignIn = async () => {
    const schema = createSignInSchema(dictionary);
    const result = schema.safeParse(signInValues);

    if (!result.success) {
      const nextErrors: FormErrors = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof SignInFormValues;
        nextErrors[field] = issue.message;
      });
      setErrors(nextErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});
    setStatus(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: result.data.email,
        password: result.data.password,
      });

      if (error) {
        setStatus({ type: "error", text: error.message || dictionary.auth.genericError });
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (unknownError) {
      setStatus({
        type: "error",
        text: isSupabaseConfigurationError(unknownError)
          ? dictionary.auth.supabaseNotConfigured
          : dictionary.auth.genericError,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onSignUp = async () => {
    const schema = createSignUpSchema(dictionary);
    const result = schema.safeParse(signUpValues);

    if (!result.success) {
      const nextErrors: FormErrors = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof SignUpFormValues;
        nextErrors[field] = issue.message;
      });
      setErrors(nextErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});
    setStatus(null);
    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: result.data.email,
        password: result.data.password,
        options: {
          data: {
            first_name: result.data.firstName,
            last_name: result.data.lastName,
            gender: result.data.gender,
          },
        },
      });

      if (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("[auth signUp]", {
            message: error.message,
            code: error.code,
            status: error.status,
            name: error.name,
          });
        }
        setStatus({ type: "error", text: error.message || dictionary.auth.genericError });
        return;
      }

      if (!data.user) {
        const msg = dictionary.auth.genericError;
        if (process.env.NODE_ENV === "development") {
          console.error("[auth signUp] missing data.user", { session: !!data.session });
        }
        setStatus({ type: "error", text: msg });
        return;
      }

      // Profile row is created by DB trigger `on_auth_user_created` (see migration 004).
      // Client-side insert was removed: with email confirmation enabled there is often no
      // session yet, so auth.uid() is null and RLS blocks INSERT (new row with check
      // auth.uid() = user_id fails).

      if (process.env.NODE_ENV === "development") {
        console.info("[auth signUp] ok", {
          userId: data.user.id,
          hasSession: !!data.session,
          emailConfirmedAt: data.user.email_confirmed_at,
        });
      }

      if (data.session) {
        const { data: profileRow, error: profileReadError } = await supabase
          .from("profiles")
          .select("id")
          .eq("user_id", data.user.id)
          .maybeSingle();

        if (profileReadError) {
          if (process.env.NODE_ENV === "development") {
            console.error("[auth signUp] profile read after signup", {
              message: profileReadError.message,
              code: profileReadError.code,
              details: profileReadError.details,
              hint: profileReadError.hint,
            });
          }
          setStatus({
            type: "error",
            text:
              process.env.NODE_ENV === "development"
                ? `${dictionary.auth.profileFallbackError} (${profileReadError.code ?? ""}: ${profileReadError.message})`
                : dictionary.auth.profileFallbackError,
          });
          return;
        }

        if (!profileRow) {
          if (process.env.NODE_ENV === "development") {
            console.error("[auth signUp] profile row missing after signup (trigger may not be installed)", {
              userId: data.user.id,
            });
          }
          setStatus({
            type: "error",
            text:
              process.env.NODE_ENV === "development"
                ? `${dictionary.auth.profileFallbackError} (no profile row — run migration 004_profile_on_auth_user.sql in Supabase)`
                : dictionary.auth.profileFallbackError,
          });
          return;
        }
      }

      setStatus({ type: "success", text: dictionary.auth.successSignUp });
      setMode("signin");
      setSignInValues({ email: result.data.email, password: result.data.password });
      setSignUpValues(EMPTY_SIGN_UP);
      setForgotPasswordOpen(false);
    } catch (unknownError) {
      setStatus({
        type: "error",
        text: isSupabaseConfigurationError(unknownError)
          ? dictionary.auth.supabaseNotConfigured
          : dictionary.auth.genericError,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onSendPasswordReset = async () => {
    const email = signInValues.email.trim();
    if (!email) {
      setErrors({ email: dictionary.auth.validation.required });
      return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      setErrors({ email: dictionary.auth.validation.invalidEmail });
      return;
    }

    setIsLoading(true);
    setErrors({});
    setStatus(null);
    try {
      const supabase = createClient();
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}/auth/update-password`,
      });

      if (error) {
        setStatus({ type: "error", text: error.message || dictionary.auth.genericError });
        return;
      }

      setStatus({ type: "success", text: dictionary.auth.resetPasswordEmailSent });
      setForgotPasswordOpen(false);
    } catch (unknownError) {
      setStatus({
        type: "error",
        text: isSupabaseConfigurationError(unknownError)
          ? dictionary.auth.supabaseNotConfigured
          : dictionary.auth.genericError,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode === "signin" && forgotPasswordOpen) {
      return;
    }
    if (mode === "signin") {
      await onSignIn();
      return;
    }
    await onSignUp();
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-5 sm:space-y-6">
          <LogoBlock title={dictionary.appName} />
          <div className="flex justify-center">
            <LanguageSwitcher locale={locale} onChange={setLanguage} />
          </div>
        </div>
        <section className="space-y-2 text-center">
          <h2 className="text-3xl font-semibold text-white">{dictionary.auth.welcomeTitle}</h2>
          <p className="text-sm text-muted">{dictionary.auth.welcomeSubtitle}</p>
        </section>

        <Card className="space-y-5 p-5 sm:p-6">
          <AuthTabs
            mode={mode}
            onChange={(nextMode) => {
              setMode(nextMode);
              setErrors({});
              setStatus(null);
              setForgotPasswordOpen(false);
            }}
            signInLabel={dictionary.auth.signInTab}
            signUpLabel={dictionary.auth.signUpTab}
          />

          <form className="space-y-4" onSubmit={submit}>
            {mode === "signup" ? (
              <>
                <FormField label={dictionary.auth.firstName} htmlFor="firstName" error={errors.firstName}>
                  <Input
                    id="firstName"
                    value={signUpValues.firstName}
                    onChange={(event) => setSignUpValues((prev) => ({ ...prev, firstName: event.target.value }))}
                  />
                </FormField>
                <FormField label={dictionary.auth.lastName} htmlFor="lastName" error={errors.lastName}>
                  <Input
                    id="lastName"
                    value={signUpValues.lastName}
                    onChange={(event) => setSignUpValues((prev) => ({ ...prev, lastName: event.target.value }))}
                  />
                </FormField>
                <FormField label={dictionary.auth.genderLabel} htmlFor="gender-female" error={errors.gender}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-4" role="radiogroup">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-200">
                      <input
                        id="gender-female"
                        type="radio"
                        name="gender"
                        value="female"
                        checked={signUpValues.gender === "female"}
                        onChange={() => setSignUpValues((prev) => ({ ...prev, gender: "female" }))}
                        className="h-4 w-4 accent-accent"
                      />
                      {dictionary.auth.genderFemale}
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-200">
                      <input
                        id="gender-male"
                        type="radio"
                        name="gender"
                        value="male"
                        checked={signUpValues.gender === "male"}
                        onChange={() => setSignUpValues((prev) => ({ ...prev, gender: "male" }))}
                        className="h-4 w-4 accent-accent"
                      />
                      {dictionary.auth.genderMale}
                    </label>
                  </div>
                </FormField>
              </>
            ) : null}

            <FormField label={dictionary.auth.email} htmlFor="email" error={errors.email}>
              <Input
                id="email"
                type="email"
                autoComplete={mode === "signin" ? "email" : "email"}
                name="email"
                value={mode === "signin" ? signInValues.email : signUpValues.email}
                onChange={(event) =>
                  mode === "signin"
                    ? setSignInValues((prev) => ({ ...prev, email: event.target.value }))
                    : setSignUpValues((prev) => ({ ...prev, email: event.target.value }))
                }
              />
            </FormField>

            {mode === "signin" && !forgotPasswordOpen ? (
              <FormField label={dictionary.auth.password} htmlFor="signin-password" error={errors.password}>
                <PasswordInput
                  id="signin-password"
                  name="password"
                  autoComplete="current-password"
                  value={signInValues.password}
                  onChange={(event) => setSignInValues((prev) => ({ ...prev, password: event.target.value }))}
                  showText={dictionary.auth.showPassword}
                  hideText={dictionary.auth.hidePassword}
                />
              </FormField>
            ) : null}

            {mode === "signup" ? (
              <FormField label={dictionary.auth.password} htmlFor="signup-password" error={errors.password}>
                <PasswordInput
                  id="signup-password"
                  name="new-password"
                  autoComplete="new-password"
                  value={signUpValues.password}
                  onChange={(event) => setSignUpValues((prev) => ({ ...prev, password: event.target.value }))}
                  showText={dictionary.auth.showPassword}
                  hideText={dictionary.auth.hidePassword}
                />
              </FormField>
            ) : null}

            {mode === "signin" && forgotPasswordOpen ? (
              <p className="text-sm text-muted">{dictionary.auth.resetPasswordHint}</p>
            ) : null}

            {mode === "signin" && !forgotPasswordOpen ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setForgotPasswordOpen(true);
                    setStatus(null);
                    setErrors({});
                  }}
                  className="text-sm font-semibold text-white underline underline-offset-4"
                >
                  {dictionary.auth.forgotPassword}
                </button>
              </div>
            ) : null}

            {mode === "signup" ? (
              <FormField label={dictionary.auth.confirmPassword} htmlFor="confirmPassword" error={errors.confirmPassword}>
                <PasswordInput
                  id="confirmPassword"
                  name="confirm-new-password"
                  autoComplete="new-password"
                  value={signUpValues.confirmPassword}
                  onChange={(event) => setSignUpValues((prev) => ({ ...prev, confirmPassword: event.target.value }))}
                  showText={dictionary.auth.showPassword}
                  hideText={dictionary.auth.hidePassword}
                />
              </FormField>
            ) : null}

            {status ? (
              <p className={status.type === "error" ? "text-sm text-rose-300" : "text-sm text-emerald-300"}>{status.text}</p>
            ) : null}

            {mode === "signin" && forgotPasswordOpen ? (
              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  className="w-full border border-border bg-slate-800/90 hover:bg-slate-800 sm:w-auto"
                  onClick={() => setForgotPasswordOpen(false)}
                >
                  {dictionary.auth.resetPasswordBack}
                </Button>
                <Button type="button" className="w-full sm:w-auto" isLoading={isLoading} onClick={() => void onSendPasswordReset()}>
                  {dictionary.auth.sendResetLink}
                </Button>
              </div>
            ) : (
              <Button type="submit" isLoading={isLoading}>
                {mode === "signin" ? dictionary.auth.signInButton : dictionary.auth.signUpButton}
              </Button>
            )}
          </form>

          <p className="text-center text-sm text-muted">
            {mode === "signin" ? dictionary.auth.noAccount : dictionary.auth.haveAccount}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setErrors({});
                setStatus(null);
                setForgotPasswordOpen(false);
              }}
              className="font-semibold text-white underline underline-offset-4"
            >
              {mode === "signin" ? dictionary.auth.switchToSignUp : dictionary.auth.switchToSignIn}
            </button>
          </p>
        </Card>
      </div>
    </main>
  );
}
