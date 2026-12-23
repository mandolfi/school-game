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
import PicView from "@/components/PicView";
import { isPrimaryGrade } from "@/lib/grade1";
import { pickExercise, type Picked } from "@/lib/pick-exercise";
import { findTopic, topicsFor, type Subject } from "@/lib/topics";
import { speak, speechSupported, stopSpeaking } from "@/lib/speech";
import { subjectsForGrade, type SubjectId } from "@/lib/subjects";

interface Goal { id: string; label: string; reward: string; targetXp: number; xp: number; achieved: boolean; period: string }
interface Dash {
  today: { xp: number; playMinutes: number; xpToThreshold: number; rule: { thresholdXp: number; basePlayMin: number } };
  goals: Goal[]; focus: { type: string; name: Record<string, string>; correct: number; target: number; done: boolean } | null; totalXp: number; level: number; nextAt: number | null;
}
interface Feedback { correct: boolean; xp: number; reason: string }

const ex0 = (c: Picked) => c.ex.hint;
const fmt = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
const REASONS = ["incorrect", "repeat", "too_fast", "daily_cap"];

export default function ChildHome() {
  const { t, lang, setLang } = useI18n();
  const [me, setMe] = useState<{ nickname: string; avatar: string; lang?: string; grade: number } | null>(null);
  const [dash, setDash] = useState<Dash | null>(null);
  const [cur, setCur] = useState<Picked | null>(null);
  const [level, setLevel] = useState<ExerciseLevel>(1);
  const [streak, setStreak] = useState(0);
  const [input, setInput] = useState("");
  const [fb, setFb] = useState<Feedback | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const started = useRef(0);
  const touched = useRef(false); // i browser leggono ad alta voce solo dopo un primo tocco
  const grade = useRef(5);
  const [subject, setSubject] = useState<Subject>("math");
  const subjectRef = useRef<Subject>("math");
  const [topic, setTopic] = useState<{ type: string; name: Record<string, string> } | null>(null);
  const topicRef = useRef<string | undefined>(undefined);
  const [picker, setPicker] = useState(false);
  const [filter, setFilter] = useState("");
  const [example, setExample] = useState<Picked | null>(null);

  const refresh = useCallback(async () => {
    const d = await api<Dash>("/api/child/dashboard");
    if (d.status === 401) { window.location.assign("/bambino"); return; }
    if (d.ok) setDash(d.data);
  }, []);
  const next = useCallback((lv: ExerciseLevel) => {
    setCur(pickExercise(lv, Math.random, grade.current, subjectRef.current, speechSupported(), topicRef.current)); setChosen(null); setInput(""); setFb(null); setErr(null); started.current = Date.now();
  }, []);

  useEffect(() => {
    (async () => {
      const m = await api<{ child: { nickname: string; avatar: string; lang?: string; grade: number } }>("/api/child/me");
      if (!m.ok) { window.location.assign("/bambino"); return; }
      grade.current = m.data!.child.grade;
      setMe(m.data!.child);
      setLang(normalizeLang(m.data!.child.lang)); // la lingua del profilo vince su quella del dispositivo
      await refresh();
      next(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, next]);

  const little = !!me && isPrimaryGrade(me.grade);
  function chooseSubject(sub: Subject) { subjectRef.current = sub; topicRef.current = undefined; setTopic(null); setPicker(false); setExample(null); setSubject(sub); setLevel(1); setStreak(0); next(1); }
  /** Allenamento su un solo argomento: prima un esempio svolto, poi gli esercizi. */
  function startTopic(type: string, name: Record<string, string>, sub: Subject) {
    subjectRef.current = sub; setSubject(sub);
    topicRef.current = type; setTopic({ type, name });
    setPicker(false); setFilter(""); setLevel(1); setStreak(0);
    setExample(pickExercise(1, Math.random, grade.current, sub, speechSupported(), type));
    next(1);
  }
  function endTopic() { topicRef.current = undefined; setTopic(null); setExample(null); setPicker(false); setLevel(1); setStreak(0); next(1); }
  const topicList = topicsFor(grade.current, subject).filter((x) => (speechSupported() || !x.type.includes("_listen_")) && (!filter.trim() || x.name[lang].toLowerCase().includes(filter.trim().toLowerCase())));
  // Gli esercizi di Deutsch sono sempre letti con la voce tedesca.
  const say = useCallback((text: string) => speak(text, subject === "deutsch" ? "de" : lang), [lang, subject]);

  useEffect(() => {
    const on = () => { touched.current = true; };
    window.addEventListener("pointerdown", on, { once: true });
    return () => { window.removeEventListener("pointerdown", on); stopSpeaking(); };
  }, []);
  // Classi 1–2: la domanda viene letta da sola (dopo il primo tocco); classi 3–4: lettura col pulsante 🔊.
  const autoRead = !!me && me.grade <= 2;
  useEffect(() => {
    if (little && autoRead && cur && touched.current) say((cur.ex.say ?? cur.ex.prompt)[lang]);
  }, [cur, little, autoRead, lang, say]);

  async function submit(answer: number) {
    if (!cur || busy || fb) return;
    if (little) setChosen(answer);
    setBusy(true); setErr(null);
    const r = await api<{ correct: boolean; reason: string; xpAwarded: number }>("/api/child/attempts", "POST", {
      exerciseType: cur.ex.type, level: cur.level, seed: cur.seed, answer, durationMs: Date.now() - started.current,
    });
    setBusy(false);
    if (!r.ok) { setErr(errorText(r.error, t)); return; }
    setFb({ correct: r.data!.correct, xp: r.data!.xpAwarded, reason: r.data!.reason });
    if (little) speak(r.data!.correct ? t("kid.great") : ex0(cur)[lang], lang);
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

  const subjectOf = (type: string): Subject => findTopic(grade.current, type)?.subject ?? "math";
  const topicBar = !picker && !example && (
    <section className="card topicbar">
      {dash.focus && !topic && (
        <div className="tip">
          <p><b>{t("kid.parentTip", { name: dash.focus.name[lang] })}</b>{" "}
            <span className="muted">{dash.focus.done ? t("kid.focusDone") : t("kid.focusProgress", { n: dash.focus.correct, m: dash.focus.target })}</span></p>
          <button className="mint" onClick={() => startTopic(dash.focus!.type, dash.focus!.name, subjectOf(dash.focus!.type))}>{t("kid.practiceThis")}</button>
        </div>
      )}
      <div className="row">
        {topic ? (
          <>
            <b>{t("kid.topicNow", { name: topic.name[lang] })}</b>
            <button className="ghost small" onClick={endTopic}>{t("kid.allTopics")}</button>
          </>
        ) : (
          <button className="ghost" onClick={() => setPicker(true)}>{t("kid.topics")}</button>
        )}
      </div>
    </section>
  );
  const topicPanel = picker ? (
    <section className="card topics">
      <h2>{t("kid.topicsTitle")}</h2>
      <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={t("kid.topicsSearch")} aria-label={t("kid.topicsSearch")} />
      <div className="topic-list">
        {topicList.length === 0 && <p className="muted">{t("kid.topicsNone")}</p>}
        {topicList.map((x) => (
          <button key={x.type} className="topic" onClick={() => startTopic(x.type, x.name, subject)}>{x.name[lang]}</button>
        ))}
      </div>
      <button className="ghost small" onClick={() => { setPicker(false); setFilter(""); }}>{t("kid.allTopics")}</button>
    </section>
  ) : example ? (
    <section className="card topics example">
      <h2>{t("kid.exampleTitle")}{topic ? `: ${topic.name[lang]}` : ""}</h2>
      <p className="bubble">{example.ex.prompt[lang]}</p>
      {example.ex.pic && <PicView pic={example.ex.pic} />}
      <ol className="steps">{example.ex.solution.map((st, i) => <li key={i}>{st[lang]}</li>)}</ol>
      <div className="row">
        {speechSupported() && <button className="speaker" aria-label={t("kid.listen")} onClick={() => { touched.current = true; say([example.ex.prompt[lang], ...example.ex.solution.map((st) => st[lang])].join(". ")); }}>🔊</button>}
        <button className="mint" onClick={() => { stopSpeaking(); setExample(null); started.current = Date.now(); }}>{t("kid.exampleTry")}</button>
      </div>
    </section>
  ) : null;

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

      {!little && subjectsForGrade(me.grade).length > 1 && (
        <div className="subjects wrap" role="tablist" aria-label={t("kid.subject.aria")}>
          {subjectsForGrade(me.grade).map((sub) => (
            <button key={sub} role="tab" aria-selected={subject === sub} className={`subject ${subject === sub ? "on" : ""}`} onClick={() => chooseSubject(sub)}>
              {t(`kid.subject.${sub}` as MessageKey)}
            </button>
          ))}
        </div>
      )}

      {topicPanel}
      {topicBar}
      {little ? (
        <>
          <section className={`card today little ${unlocked ? "unlocked" : ""}`}>
            <XpBar pct={pct} big label={t("kid.todayXp")} />
            <p className="big-msg">{unlocked ? `🎮 ${td.playMinutes} min` : `⭐ ${fmt(td.xp)} / ${td.rule.thresholdXp}`}</p>
          </section>
          <section hidden={picker || !!example} className="card quest little">
            <div className="subjects" role="tablist">
              {[...subjectsForGrade(me.grade), "hsu" as const].map((sub) => (
                <button key={sub} role="tab" aria-selected={subject === sub} className={`subject ${subject === sub ? "on" : ""}`} onClick={() => chooseSubject(sub)}>
                  {t(`kid.subject.${sub}` as MessageKey)}
                </button>
              ))}
            </div>
            <div className="quest-head">
              <Mascot mood={mood} size={88} />
              <p className="bubble">{ex.prompt[lang]}</p>
              {speechSupported() && (
                <button className="speaker" aria-label={t("kid.listen")} onClick={() => { touched.current = true; say((ex.say ?? ex.prompt)[lang]); }}>🔊</button>
              )}
            </div>
            {ex.pic && <PicView pic={ex.pic} />}
            <div className={`opt-grid ${(opts ?? []).some((o) => o.length > 14) ? "wide" : ""}`}>
              {(opts ?? []).map((o, i) => (
                <button key={i} className={`opt big ${o.length > 5 && !/\p{Extended_Pictographic}/u.test(o) ? "txt" : ""} ${fb && i === ex.answer ? "right" : ""} ${fb && !fb.correct && i === chosen ? "wrong" : ""}`}
                  disabled={busy || !!fb} onClick={() => submit(i)}>{o}</button>
              ))}
            </div>
            {err && <p className="err" role="alert">{err}</p>}
            {fb && (
              <div role="status" className={`feedback little-fb ${fb.correct ? "yes" : "no"}`}>
                <div className="head">
                  <span className="mark" aria-hidden>{fb.correct ? "✅" : "❌"}</span>
                  <span className="sr-only">{fb.correct ? t("kid.great") : t("kid.tryNew")}</span>
                  {fb.correct && fb.xp > 0 && <span className="xp-pop">+{fmt(fb.xp)} ⭐</span>}
                </div>
                {!fb.correct && !autoRead && <p className="bubble">{t("kid.hint", { hint: ex.hint[lang] })}</p>}
                <button className="mint next-big" aria-label={t("kid.next")} onClick={() => next(level)}>➡️</button>
              </div>
            )}
          </section>
        </>
      ) : (
        <>
      <section className={`card today ${unlocked ? "unlocked" : ""}`}>
        <h2>🎮 {t("kid.today")}</h2>
        <XpBar pct={pct} big label={t("kid.todayXp")} />
        <p className="big-msg">{unlocked
          ? tr("kid.unlocked", { min: td.playMinutes })
          : tr("kid.missing", { xp: fmt(td.xpToThreshold), min: td.rule.basePlayMin })}</p>
        <p className="sub">{tr("kid.earnedToday", { xp: fmt(td.xp) })}</p>
      </section>

      <section hidden={picker || !!example} className="card quest">
        <div className="quest-head">
          <Mascot mood={mood} size={96} />
          <p className="bubble">{ex.prompt[lang]}</p>
          {ex.ttsEn && speechSupported() && (!ex.ttsAfterAnswer || fb) && (
            <button className="speaker" aria-label={t("kid.listenEnglish")} onClick={() => { touched.current = true; speak(ex.ttsEn!, "en"); }}>🔊</button>
          )}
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
            {!fb.correct && ex.solution.length > 0 && (
              <>
                <p><b>{t("kid.explain")}</b></p>
                <ol className="steps">{ex.solution.map((st, i) => <li key={i}>{st[lang]}</li>)}</ol>
              </>
            )}
            <button className={fb.correct ? "mint" : ""} onClick={() => next(level)}>{t("kid.next")}</button>
          </div>
        )}
      </section>

        </>
      )}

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
