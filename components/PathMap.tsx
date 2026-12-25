"use client";

// Il percorso: nodi tondi a serpentina, Gufo sulla tappa attuale, trofeo a fine capitolo.
import Mascot from "@/components/Mascot";
import { useI18n } from "@/components/I18nProvider";
import type { StepStatus } from "@/lib/path";
import type { Chapter, Step } from "@/lib/path/types";

export type MapStep = Step & { status: StepStatus };
export interface MapSubject { subject: string; current: string | null; chapters: (Omit<Chapter, "steps"> & { steps: MapStep[] })[] }

const WAVE = [0, 55, 80, 55, 0, -55, -80, -55];
const ICON: Record<StepStatus, string> = { passed: "✅", open: "⭐", locked: "🔒", skipped: "" };

export default function PathMap({ path, onOpen }: { path: MapSubject; onOpen: (s: MapStep) => void }) {
  const { lang } = useI18n();
  let n = 0;
  return (
    <div className="path">
      {path.chapters.map((c, i) => (
        <section key={i}>
          <h3 className="path-chapter">{c.title[lang]}</h3>
          {c.steps.filter((s) => s.status !== "skipped").map((s) => {
            const current = s.id === path.current;
            return (
              <div key={s.id} className="node-wrap" style={{ transform: `translateX(${WAVE[n++ % WAVE.length]}px)` }}>
                {current && <Mascot mood="happy" size={56} />}
                <button type="button" className={`node ${s.status} ${current ? "current" : ""} ${s.trophy ? "trophy" : ""}`}
                  disabled={s.status === "locked"} onClick={() => onOpen(s)} aria-label={s.title[lang]}>
                  {s.trophy && s.status !== "locked" ? "🏆" : ICON[s.status]}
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
