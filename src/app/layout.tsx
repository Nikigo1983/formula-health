import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { messages } from "@/messages";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin", "latin-ext"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: messages.ru.appName,
  description: "Secure bilingual auth cabinet MVP",
  icons: {
    icon: [{ url: "/logo111.png", type: "image/png" }],
    apple: [{ url: "/logo111.png", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${sora.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
