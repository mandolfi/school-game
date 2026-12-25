import type { Metadata } from "next";
import type { ReactNode } from "react";
import { I18nProvider } from "@/components/I18nProvider";
import { getT } from "@/lib/i18n/server";
import "./globals.css";
import "./lessons.css";

export const viewport = { themeColor: "#6c4cf1", width: "device-width", initialScale: 1 };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("meta.title"), description: t("meta.description") };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang } = await getT();
  return (
    <html lang={lang}>
      <body><I18nProvider initialLang={lang}>{children}</I18nProvider></body>
    </html>
  );
}
