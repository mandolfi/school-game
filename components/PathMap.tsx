"use client";

// Il percorso: nodi tondi a serpentina, Gufo sulla tappa attuale, trofeo a fine capitolo.
import Mascot from "@/components/Mascot";
import { useI18n } from "@/components/I18nProvider";
import type { StepStatus } from "@/lib/path";
import type { Chapter, Step } from "@/lib/path/types";

export type MapStep = Step & { status: StepStatus; due?: boolean };
export interface MapSubject { subject: string; current: string | null; chapters: (Omit<Chapter, "steps"> & { steps: MapStep[] })[] }

const WAVE = [0, 55, 80, 55, 0, -55, -80, -55];
const ICON: Record<StepStatus, string> = { passed: "✅", open: "⭐", locked: "🔒", skipped: "" };

export default function PathMap({ path, newLeft, onOpen }: { path: MapSubject; newLeft: number | null; onOpen: (s: MapStep) => void }) {
  const { t, lang } = useI18n();
  const due = path.chapters.reduce((n, c) => n + c.steps.filter((s) => s.due).length, 0);
  let n = 0;
  return (
    <div className="path">
      {newLeft === 0 && <p className="notice" role="status">🌙 {t("kid.dayDone")}</p>}
      {due > 0 && <p className="notice" role="status">🔁 {t("kid.reviewDue", { n: due })}</p>}
      {path.chapters.map((c, i) => (
        <section key={i}>
          <h3 className="path-chapter">{c.title[lang]}</h3>
          {c.steps.filter((s) => s.status !== "skipped").map((s) => {
            const wait = newLeft === 0 && s.status === "open";
            const current = s.id === path.current && !wait;
            return (
              <div key={s.id} className="node-wrap" style={{ transform: `translateX(${WAVE[n++ % WAVE.length]}px)` }}>
                {current && <Mascot mood="happy" size={56} />}
                <button type="button" className={`node ${s.status} ${s.due ? "due" : ""} ${wait ? "locked" : ""} ${current ? "current" : ""} ${s.trophy ? "trophy" : ""}`}
                  disabled={s.status === "locked" || wait} onClick={() => onOpen(s)} aria-label={s.title[lang]}>
                  {s.due ? "🔁" : s.trophy && s.status !== "locked" ? "🏆" : ICON[s.status]}
                </button>
                <span>{s.title[lang]}</span>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
