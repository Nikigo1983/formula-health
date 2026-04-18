"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { createClient } from "@/supabase/client";
import type { Messages } from "@/messages";

type RecoveryLabels = Messages["auth"]["recovery"];

export function UpdatePasswordForm({ labels }: { labels: RecoveryLabels }) {
  const router = useRouter();
  const [linkReady, setLinkReady] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const becameReadyRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    const markReady = () => {
      if (cancelled || becameReadyRef.current) return;
      becameReadyRef.current = true;
      setLinkReady(true);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        markReady();
      }
    });

    const hashRaw = window.location.hash;
    const hash = hashRaw.startsWith("#") ? hashRaw.slice(1) : hashRaw;
    if (hash) {
      const params = new URLSearchParams(hash);
      const access_token = params.get("access_token");
      const refresh_token = params.get("refresh_token");
      if (access_token && refresh_token) {
        void supabase.auth.setSession({ access_token, refresh_token }).then(({ error }) => {
          if (cancelled) return;
          if (error) {
            setLinkError(labels.linkInvalid);
            return;
          }
          markReady();
          window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.search}`);
        });
      }
    } else {
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) {
        void supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
          if (cancelled) return;
          if (error) {
            setLinkError(labels.linkInvalid);
            return;
          }
          markReady();
          const url = new URL(window.location.href);
          url.searchParams.delete("code");
          window.history.replaceState({}, document.title, `${url.pathname}${url.search}`);
        });
      }
    }

    const timer = window.setTimeout(() => {
      if (cancelled || becameReadyRef.current) return;
      setLinkError(labels.linkInvalid);
    }, 8000);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [labels.linkInvalid]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setStatus(null);

    if (password.length < 8) {
      setFormError(labels.passwordMin);
      return;
    }
    if (password !== confirm) {
      setFormError(labels.passwordMatch);
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setFormError(error.message || labels.error);
      setIsLoading(false);
      return;
    }

    setStatus(labels.success);
    await supabase.auth.signOut();
    setIsLoading(false);
    window.setTimeout(() => {
      router.push("/auth");
      router.refresh();
    }, 1200);
  };

  if (linkError) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-8">
        <Card className="w-full max-w-md space-y-4 p-6">
          <p className="text-sm text-rose-300">{linkError}</p>
          <Button type="button" onClick={() => router.push("/auth")}>
            {labels.backToSignIn}
          </Button>
        </Card>
      </main>
    );
  }

  if (!linkReady) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-8">
        <Card className="w-full max-w-md p-6">
          <p className="text-center text-sm text-muted">{labels.loadingLink}</p>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md space-y-5 p-6">
        <h1 className="text-xl font-semibold text-white">{labels.title}</h1>
        <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
          <FormField label={labels.newPassword} htmlFor="recovery-password">
            <PasswordInput
              id="recovery-password"
              name="new-password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              showText={labels.showPassword}
              hideText={labels.hidePassword}
            />
          </FormField>
          <FormField label={labels.confirmPassword} htmlFor="recovery-confirm">
            <PasswordInput
              id="recovery-confirm"
              name="confirm-new-password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              showText={labels.showPassword}
              hideText={labels.hidePassword}
            />
          </FormField>
          {formError ? <p className="text-sm text-rose-300">{formError}</p> : null}
          {status ? <p className="text-sm text-emerald-300">{status}</p> : null}
          <Button type="submit" isLoading={isLoading}>
            {labels.submit}
          </Button>
        </form>
      </Card>
    </main>
  );
}
