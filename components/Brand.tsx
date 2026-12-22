"use client";

import Link from "next/link";
import LangSwitch from "@/components/LangSwitch";
import { useI18n } from "@/components/I18nProvider";

export default function Brand({ right }: { right?: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <header className="topbar">
      <Link href="/" className="brand" aria-label={t("brand.home")}>
        <span className="brand-logo" aria-hidden>🎓</span>
        <span>School<b>Game</b></span>
      </Link>
      <div className="topbar-right">
        <LangSwitch />
        {right}
      </div>
    </header>
  );
}
