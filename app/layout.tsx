import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const viewport = { themeColor: "#6c4cf1", width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  title: "School Game",
  description: "Studia, guadagna XP, gioca: l'app che aiuta i bambini a studiare.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
