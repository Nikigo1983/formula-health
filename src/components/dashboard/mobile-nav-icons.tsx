import type { ReactNode } from "react";
import type { MobileNavIconId } from "@/lib/navigation/dashboard-navigation";

function IconWrap({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      {children}
    </svg>
  );
}

export function MobileNavIcon({ id, className }: { id: MobileNavIconId; className?: string }) {
  const stroke = "currentColor";
  const sw = 1.75;
  switch (id) {
    case "home":
      return (
        <IconWrap className={className}>
          <path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        </IconWrap>
      );
    case "documents":
      return (
        <IconWrap className={className}>
          <path
            d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M14 2v6h6" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M12 11v7M9 15l3 3 3-3" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </IconWrap>
      );
    case "analyses":
      return (
        <IconWrap className={className}>
          <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </IconWrap>
      );
    case "checkups":
      return (
        <IconWrap className={className}>
          <rect x="4" y="5" width="16" height="15" rx="2" stroke={stroke} strokeWidth={sw} />
          <path d="M8 3v4M16 3v4M4 11h16" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </IconWrap>
      );
    case "more":
      return (
        <IconWrap className={className}>
          <circle cx="6" cy="6" r="1.75" fill={stroke} />
          <circle cx="12" cy="6" r="1.75" fill={stroke} />
          <circle cx="18" cy="6" r="1.75" fill={stroke} />
          <circle cx="6" cy="12" r="1.75" fill={stroke} />
          <circle cx="12" cy="12" r="1.75" fill={stroke} />
          <circle cx="18" cy="12" r="1.75" fill={stroke} />
          <circle cx="6" cy="18" r="1.75" fill={stroke} />
          <circle cx="12" cy="18" r="1.75" fill={stroke} />
          <circle cx="18" cy="18" r="1.75" fill={stroke} />
        </IconWrap>
      );
    default:
      return null;
  }
}
