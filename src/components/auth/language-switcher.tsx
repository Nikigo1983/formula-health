import type { Locale } from "@/types/auth";
import { cn } from "@/lib/utils";

type LanguageSwitcherProps = {
  locale: Locale;
  onChange: (locale: Locale) => void;
};

export function LanguageSwitcher({ locale, onChange }: LanguageSwitcherProps) {
  return (
    <div className="inline-flex h-10 items-stretch rounded-lg border border-border p-1 lg:h-12">
      {(["ru", "en"] as Locale[]).map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={cn(
            "flex min-w-[2.5rem] items-center justify-center rounded-md px-2.5 text-xs font-semibold uppercase transition-colors sm:min-w-[2.75rem] sm:px-3 lg:text-sm",
            item === locale ? "bg-accent text-white" : "text-muted hover:text-white",
          )}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
