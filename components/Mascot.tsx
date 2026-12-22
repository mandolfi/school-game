"use client";

import { useI18n } from "@/components/I18nProvider";

/** «Gufo», la mascotte di School Game: SVG semplice, nessuna dipendenza. */
export type Mood = "happy" | "cheer" | "think" | "oops";

export default function Mascot({ mood = "happy", size = 120, className = "" }: { mood?: Mood; size?: number; className?: string }) {
  const { t } = useI18n();
  const eyeY = mood === "think" ? 66 : 68;
  return (
    <svg className={`mascot ${className}`} width={size} height={size} viewBox="0 0 140 140" role="img" aria-label={t("mascot.label")}>
      <ellipse cx="70" cy="132" rx="34" ry="6" fill="#1d1646" opacity=".12" />
      {/* orecchie */}
      <path d="M32 34 L46 14 L58 36 Z" fill="#6c4cf1" />
      <path d="M108 34 L94 14 L82 36 Z" fill="#6c4cf1" />
      {/* corpo */}
      <ellipse cx="70" cy="78" rx="46" ry="50" fill="#7d5cff" />
      <ellipse cx="70" cy="94" rx="30" ry="32" fill="#ffe9b8" />
      {/* pancia a piume */}
      <path d="M58 92q6 8 12 0q6 8 12 0M56 106q7 8 14 0q7 8 14 0" stroke="#f3c97a" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* ali */}
      <path d="M26 74q-10 22 8 40q6-20 2-38z" fill="#6c4cf1" />
      <path d="M114 74q10 22-8 40q-6-20-2-38z" fill="#6c4cf1" />
      {/* occhi */}
      <circle cx="52" cy={eyeY} r="17" fill="#fff" />
      <circle cx="88" cy={eyeY} r="17" fill="#fff" />
      {mood === "cheer" ? (
        <>
          <path d="M43 70q9-12 18 0" stroke="#1d1646" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M79 70q9-12 18 0" stroke="#1d1646" strokeWidth="5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={mood === "think" ? 56 : 53} cy={eyeY + 1} r="8" fill="#1d1646" />
          <circle cx={mood === "think" ? 92 : 89} cy={eyeY + 1} r="8" fill="#1d1646" />
          <circle cx={mood === "think" ? 59 : 56} cy={eyeY - 2} r="2.6" fill="#fff" />
          <circle cx={mood === "think" ? 95 : 92} cy={eyeY - 2} r="2.6" fill="#fff" />
        </>
      )}
      {mood === "oops" && <path d="M38 48l16 5M102 48l-16 5" stroke="#1d1646" strokeWidth="4" strokeLinecap="round" />}
      {/* becco */}
      <path d="M62 84 L78 84 L70 98 Z" fill="#ffb02e" />
      {mood === "cheer" && <path d="M58 100q12 12 24 0" stroke="#e8832a" strokeWidth="3" fill="none" strokeLinecap="round" />}
      {/* guance */}
      <circle cx="38" cy="88" r="6" fill="#ff8aa8" opacity=".55" />
      <circle cx="102" cy="88" r="6" fill="#ff8aa8" opacity=".55" />
      {/* zampe */}
      <path d="M56 124v8M60 124v8M80 124v8M84 124v8" stroke="#ffb02e" strokeWidth="4" strokeLinecap="round" />
      {mood === "cheer" && (
        <g fill="#ffc93c">
          <path d="M14 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
          <path d="M122 22l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
        </g>
      )}
    </svg>
  );
}
