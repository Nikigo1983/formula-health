"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Input } from "@/components/ui/input";

type PasswordInputProps = InputHTMLAttributes<HTMLInputElement> & {
  showText: string;
  hideText: string;
};

export function PasswordInput({ showText, hideText, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className="pr-20" />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted transition-colors hover:text-white"
      >
        {visible ? hideText : showText}
      </button>
    </div>
  );
}
