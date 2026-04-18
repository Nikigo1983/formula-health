"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/supabase/client";

type LogoutButtonProps = {
  label: string;
  className?: string;
};

export function LogoutButton({ label, className }: LogoutButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleSignOut = async () => {
    setIsLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth");
    router.refresh();
  };

  return (
    <button
      type="button"
      disabled={isLoading}
      onClick={() => void handleSignOut()}
      className={cn(
        "inline-flex h-10 min-w-28 shrink-0 items-center justify-center rounded-lg bg-accent px-4 text-xs font-semibold text-white transition-all hover:bg-[#7b0909] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70 lg:h-12 lg:text-sm",
        className,
      )}
    >
      {isLoading ? "…" : label}
    </button>
  );
}
