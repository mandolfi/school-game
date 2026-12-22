"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Mascot from "@/components/Mascot";
import XpBar from "@/components/XpBar";
import { AVATAR_EMOJI } from "@/lib/avatars";
import LangSwitch from "@/components/LangSwitch";
import { useI18n } from "@/components/I18nProvider";
import { api, errorText } from "@/lib/client-api";
import { normalizeLang } from "@/lib/i18n/lang";
import type { MessageKey } from "@/lib/i18n/messages";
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
const REASONS = ["incorrect", "repeat", "too_fast", "daily_cap"];

export default function ChildHome() {
  const { t, lang, setLang } = useI18n();
  const [me, setMe] = useState<{ nickname: string; avatar: string; lang?: string } | null>(null);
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
      const m = await api<{ child: { nickname: string; avatar: string; lang?: string } }>("/api/child/me");
      if (!m.ok) { window.location.assign("/bambino"); return; }
      setMe(m.data!.child);
      setLang(normalizeLang(m.data!.child.lang)); // la lingua del profilo vince su quella del dispositivo
      await refresh();
      next(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, next]);

  async function submit(answer: number) {
    if (!cur || busy || fb) return;
    setBusy(true); setErr(null);
    const r = await api<{ correct: boolean; reason: string; xpAwarded: number }>("/api/child/attempts", "POST", {
      exerciseType: cur.ex.type, level: cur.level, seed: cur.seed, answer, durationMs: Date.now() - started.current,
    });
    setBusy(false);
    if (!r.ok) { setErr(errorText(r.error, t)); return; }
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
    if (Number.isFinite(n)) void submit(n); else setErr(t("kid.needNumber"));
  }

  if (!me || !dash || !cur) return <div className="center"><Mascot mood="think" size={110} /><p className="muted">{t("common.loading")}</p></div>;
  const td = dash.today;
  const tr = t;
  const pct = Math.min(100, (td.xp / td.rule.thresholdXp) * 100);
  const unlocked = td.xpToThreshold <= 0;
  const lvlPct = dash.nextAt ? Math.min(100, (dash.totalXp / dash.nextAt) * 100) : 100;
  const ex = cur.ex;
  const opts = ex.optionsL ? ex.optionsL.map((o) => o[lang]) : ex.options;
  const mood = fb ? (fb.correct ? "cheer" : "oops") : "happy";

  return (
    <>
      <div className="player">
        <span className="avatar-sm">{AVATAR_EMOJI[me.avatar]}</span>
        <div>
          <div className="who">{me.nickname} <span className="level">⭐ {t("kid.level", { n: dash.level })}</span></div>
          <XpBar pct={lvlPct} tone="goal" label={t("kid.toNextLevel")} />
          <span className="muted">{t("kid.totalXp", { xp: fmt(dash.totalXp) })}{dash.nextAt ? t("kid.nextAt", { n: dash.nextAt }) : ""}</span>
        </div>
        <div className="player-actions">
          <LangSwitch />
          <button className="ghost small" onClick={async () => { await api("/api/child/login", "DELETE"); window.location.assign("/bambino"); }}>{t("kid.switchUser")}</button>
        </div>
      </div>

      <section className={`card today ${unlocked ? "unlocked" : ""}`}>
        <h2>🎮 {t("kid.today")}</h2>
        <XpBar pct={pct} big label={t("kid.todayXp")} />
        <p className="big-msg">{unlocked
          ? tr("kid.unlocked", { min: td.playMinutes })
          : tr("kid.missing", { xp: fmt(td.xpToThreshold), min: td.rule.basePlayMin })}</p>
        <p className="sub">{tr("kid.earnedToday", { xp: fmt(td.xp) })}</p>
      </section>

      <section className="card quest">
        <div className="quest-head">
          <Mascot mood={mood} size={96} />
          <p className="bubble">{ex.prompt[lang]}</p>
        </div>
        {opts ? opts.map((o, i) => (
          <button key={i} className="opt" disabled={busy || !!fb} onClick={() => submit(i)}>{o}</button>
        )) : (
          <form className="answer-row" onSubmit={onNumber}>
            <input inputMode="decimal" autoFocus value={input} disabled={busy || !!fb} onChange={(e) => setInput(e.target.value)} aria-label={t("kid.answer")} placeholder={t("kid.yourAnswer")} />
            {ex.unit && <b>{ex.unit}</b>}
            <button className="mint" disabled={busy || !!fb || !input}>{t("kid.check")}</button>
          </form>
        )}
        {err && <p className="err" role="alert">{err}</p>}
        {fb && (
          <div role="status" className={`feedback ${fb.correct ? "yes" : "no"}`}>
            <div className="head">
              {fb.correct ? <>{t("kid.right")}{fb.xp > 0 && <span className="xp-pop">+{fmt(fb.xp)} XP</span>}</> : t("kid.reason.incorrect")}
            </div>
            {fb.correct && fb.reason !== "ok" && <p>{REASONS.includes(fb.reason) ? t(`kid.reason.${fb.reason}` as MessageKey) : ""}</p>}
            {!fb.correct && <p>{t("kid.hint", { hint: ex.hint[lang] })}</p>}
            <button className={fb.correct ? "mint" : ""} onClick={() => next(level)}>{t("kid.next")}</button>
          </div>
        )}
      </section>

      <section className="card">
        <h2>🏆 {t("kid.goals")}</h2>
        {dash.goals.length === 0 && <p className="muted">{t("kid.noGoals")}</p>}
        {dash.goals.map((g) => (
          <div key={g.id} className={`goal ${g.achieved ? "done" : ""}`}>
            <div className="gift" aria-hidden>{g.achieved ? "🎉" : "🎁"}</div>
            <div>
              <div className="t">{g.label} → <span>{g.reward}</span></div>
              <XpBar pct={(g.xp / g.targetXp) * 100} tone={g.achieved ? "ok" : "goal"} label={g.label} />
              <span className="muted">{fmt(g.xp)} / {g.targetXp} XP{g.period === "week" ? t("kid.goalWeek") : ""}</span>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
