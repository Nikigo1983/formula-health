import type { AuthMode } from "@/types/auth";
import { cn } from "@/lib/utils";

type AuthTabsProps = {
  mode: AuthMode;
  onChange: (mode: AuthMode) => void;
  signInLabel: string;
  signUpLabel: string;
};

export function AuthTabs({ mode, onChange, signInLabel, signUpLabel }: AuthTabsProps) {
  return (
    <div className="grid grid-cols-2 rounded-lg bg-slate-800/60 p-1">
      <button
        type="button"
        onClick={() => onChange("signin")}
        className={cn(
          "h-10 rounded-md text-sm font-medium transition-colors",
          mode === "signin" ? "bg-accent text-white" : "text-muted hover:text-white",
        )}
      >
        {signInLabel}
      </button>
      <button
        type="button"
        onClick={() => onChange("signup")}
        className={cn(
          "h-10 rounded-md text-sm font-medium transition-colors",
          mode === "signup" ? "bg-accent text-white" : "text-muted hover:text-white",
        )}
      >
        {signUpLabel}
      </button>
    </div>
  );
}
