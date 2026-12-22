"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Mascot from "@/components/Mascot";
import XpBar from "@/components/XpBar";
import { AVATAR_EMOJI } from "@/lib/avatars";
import { api, errorText } from "@/lib/client-api";
import type { ExerciseLevel } from "@/lib/math5/exercise-types";
import { parseGermanNumber } from "@/lib/math5/math";
import { pickExercise, type Picked } from "@/lib/pick-exercise";

interface Goal { id: string; label: string; reward: string; targetXp: number; xp: number; achieved: boolean; period: string }
interface Dash {
  today: { xp: number; playMinutes: number; xpToThreshold: number; rule: { thresholdXp: number; basePlayMin: number } };
  goals: Goal[]; totalXp: number; level: number; nextAt: number | null;
}
interface Feedback { correct: boolean; xp: number; reason: string }

const fmt = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
const REASON: Record<string, string> = {
  incorrect: "Non è giusto: riprova!", repeat: "Già fatto: niente XP stavolta.",
  too_fast: "Troppo veloce! Leggi bene prima di rispondere.", daily_cap: "Hai raggiunto il massimo di XP di oggi. Bravo!",
};

export default function ChildHome() {
  const [me, setMe] = useState<{ nickname: string; avatar: string } | null>(null);
  const [dash, setDash] = useState<Dash | null>(null);
  const [cur, setCur] = useState<Picked | null>(null);
  const [level, setLevel] = useState<ExerciseLevel>(1);
  const [streak, setStreak] = useState(0);
  const [input, setInput] = useState("");
  const [fb, setFb] = useState<Feedback | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const started = useRef(0);

  const refresh = useCallback(async () => {
    const d = await api<Dash>("/api/child/dashboard");
    if (d.status === 401) { window.location.assign("/bambino"); return; }
    if (d.ok) setDash(d.data);
  }, []);
  const next = useCallback((lv: ExerciseLevel) => {
    setCur(pickExercise(lv)); setInput(""); setFb(null); setErr(null); started.current = Date.now();
  }, []);

  useEffect(() => {
    (async () => {
      const m = await api<{ child: { nickname: string; avatar: string } }>("/api/child/me");
      if (!m.ok) { window.location.assign("/bambino"); return; }
      setMe(m.data!.child);
      await refresh();
      next(1);
    })();
  }, [refresh, next]);

  async function submit(answer: number) {
    if (!cur || busy || fb) return;
    setBusy(true); setErr(null);
    const r = await api<{ correct: boolean; reason: string; xpAwarded: number }>("/api/child/attempts", "POST", {
      exerciseType: cur.ex.type, level: cur.level, seed: cur.seed, answer, durationMs: Date.now() - started.current,
    });
    setBusy(false);
    if (!r.ok) { setErr(errorText(r.error)); return; }
    setFb({ correct: r.data!.correct, xp: r.data!.xpAwarded, reason: r.data!.reason });
    const s = r.data!.correct ? streak + 1 : 0;
    setStreak(s);
    if (s >= 3 && level < 3) { setLevel((level + 1) as ExerciseLevel); setStreak(0); }
    if (!r.data!.correct && level > 1 && s === 0) setLevel((Math.max(1, level - 1)) as ExerciseLevel);
    await refresh();
  }

  function onNumber(e: FormEvent) {
    e.preventDefault();
    const n = parseGermanNumber(input);
    if (Number.isFinite(n)) void submit(n); else setErr("Scrivi un numero.");
  }

  if (!me || !dash || !cur) return <div className="center"><Mascot mood="think" size={110} /><p className="muted">Caricamento…</p></div>;
  const t = dash.today;
  const pct = Math.min(100, (t.xp / t.rule.thresholdXp) * 100);
  const unlocked = t.xpToThreshold <= 0;
  const lvlPct = dash.nextAt ? Math.min(100, (dash.totalXp / dash.nextAt) * 100) : 100;
  const ex = cur.ex;
  const opts = ex.optionsL ? ex.optionsL.map((o) => o.it) : ex.options;
  const mood = fb ? (fb.correct ? "cheer" : "oops") : "happy";

  return (
    <>
      <div className="player">
        <span className="avatar-sm">{AVATAR_EMOJI[me.avatar]}</span>
        <div>
          <div className="who">{me.nickname} <span className="level">⭐ Livello {dash.level}</span></div>
          <XpBar pct={lvlPct} tone="goal" label="Verso il prossimo livello" />
          <span className="muted">{fmt(dash.totalXp)} XP totali{dash.nextAt ? ` · prossimo livello a ${dash.nextAt}` : ""}</span>
        </div>
        <button className="ghost small" onClick={async () => { await api("/api/child/login", "DELETE"); window.location.assign("/bambino"); }}>Cambia utente</button>
      </div>

      <section className={`card today ${unlocked ? "unlocked" : ""}`}>
        <h2>🎮 Il tuo tempo di gioco di oggi</h2>
        <XpBar pct={pct} big label="XP di oggi" />
        <p className="big-msg">{unlocked
          ? `Hai sbloccato ${t.playMinutes} minuti di gioco! 🎉`
          : `Ancora ${fmt(t.xpToThreshold)} XP per i tuoi ${t.rule.basePlayMin} minuti!`}</p>
        <p className="sub">{fmt(t.xp)} XP guadagnati oggi</p>
      </section>

      <section className="card quest">
        <div className="quest-head">
          <Mascot mood={mood} size={96} />
          <p className="bubble">{ex.prompt.it}</p>
        </div>
        {opts ? opts.map((o, i) => (
          <button key={i} className="opt" disabled={busy || !!fb} onClick={() => submit(i)}>{o}</button>
        )) : (
          <form className="answer-row" onSubmit={onNumber}>
            <input inputMode="decimal" autoFocus value={input} disabled={busy || !!fb} onChange={(e) => setInput(e.target.value)} aria-label="Risposta" placeholder="La tua risposta" />
            {ex.unit && <b>{ex.unit}</b>}
            <button className="mint" disabled={busy || !!fb || !input}>Controlla ✔</button>
          </form>
        )}
        {err && <p className="err" role="alert">{err}</p>}
        {fb && (
          <div role="status" className={`feedback ${fb.correct ? "yes" : "no"}`}>
            <div className="head">
              {fb.correct ? <>Giusto! 🎉{fb.xp > 0 && <span className="xp-pop">+{fmt(fb.xp)} XP</span>}</> : REASON.incorrect}
            </div>
            {fb.correct && fb.reason !== "ok" && <p>{REASON[fb.reason] ?? ""}</p>}
            {!fb.correct && <p>💡 Suggerimento: {ex.hint.it}</p>}
            <button className={fb.correct ? "mint" : ""} onClick={() => next(level)}>Avanti →</button>
          </div>
        )}
      </section>

      <section className="card">
        <h2>🏆 I miei obiettivi</h2>
        {dash.goals.length === 0 && <p className="muted">I tuoi genitori non hanno ancora impostato obiettivi.</p>}
        {dash.goals.map((g) => (
          <div key={g.id} className={`goal ${g.achieved ? "done" : ""}`}>
            <div className="gift" aria-hidden>{g.achieved ? "🎉" : "🎁"}</div>
            <div>
              <div className="t">{g.label} → <span>{g.reward}</span></div>
              <XpBar pct={(g.xp / g.targetXp) * 100} tone={g.achieved ? "ok" : "goal"} label={g.label} />
              <span className="muted">{fmt(g.xp)} / {g.targetXp} XP{g.period === "week" ? " questa settimana" : ""}</span>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
