import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean;
};

export function Button({ className, children, isLoading, disabled, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-all",
        "hover:bg-[#7b0909] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-70",
        className,
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? "..." : children}
    </button>
  );
}
