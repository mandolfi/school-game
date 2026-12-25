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
import { exerciseKey, pickExercise, type Picked } from "@/lib/pick-exercise";
import Activity from "@/components/Activity";
import Lesson from "@/components/Lesson";
import PathMap, { type MapStep, type MapSubject } from "@/components/PathMap";
import { REWARD_ICON, isScreenReward, type RewardKind } from "@/lib/economy";
import { findTopic, topicsFor, type Subject } from "@/lib/topics";
import { speak, speechSupported, stopSpeaking, unlockAudio } from "@/lib/speech";
import { subjectsForGrade, type SubjectId } from "@/lib/subjects";

interface Goal { id: string; label: string; reward: string; kind: RewardKind; targetXp: number; xp: number; achieved: boolean; period: string }
interface Dash {
  today: { xp: number; playMinutes: number; xpToThreshold: number; rule: { thresholdXp: number; basePlayMin: number; rewardKind: RewardKind; rewardText: string } };
  goals: Goal[]; focus: { type: string; name: Record<string, string>; correct: number; target: number; done: boolean } | null; totalXp: number; level: number; nextAt: number | null;
}
interface StepResult { id: string; correct: number; total: number; need: number; justPassed: boolean; review: "going" | "ok" | "retry" | null }
interface Feedback { correct: boolean; xp: number; reason: string; step: StepResult | null }
interface Path { subjects: MapSubject[]; openTypes: string[] | null; newLeft?: number | null }
/** Quanti esercizi recenti non si ripropongono. */
const SEEN_MAX = 60;

const ex0 = (c: Picked) => c.ex.hint;
const fmt = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
const REASONS = ["incorrect", "repeat", "too_fast", "daily_cap", "guessing", "locked"];

export default function ChildHome() {
  const { t, lang, setLang } = useI18n();
  const [me, setMe] = useState<{ id: string; nickname: string; avatar: string; lang?: string; grade: number } | null>(null);
  const [path, setPath] = useState<Path | null>(null);
  const openRef = useRef<string[] | undefined>(undefined);
  const [view, setView] = useState<"map" | "lesson" | "play">("play");
  const [step, setStep] = useState<MapStep | null>(null);
  const stepRef = useRef<MapStep | null>(null);
  const [stepCount, setStepCount] = useState<StepResult | null>(null);
  const seen = useRef<string[]>([]);
  const seenKey = useRef("");
  const lastType = useRef<string | undefined>(undefined);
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
  const loadPath = useCallback(async () => {
    const r = await api<Path>("/api/child/path");
    if (!r.ok) return null;
    openRef.current = r.data!.openTypes ?? undefined;
    setPath(r.data!.subjects.length ? r.data! : null);
    return r.data!;
  }, []);
  const pick = useCallback((lv: ExerciseLevel, type?: string) => {
    const st = stepRef.current;
    const p = pickExercise(lv, Math.random, grade.current, subjectRef.current, speechSupported(), type ?? topicRef.current,
      { types: st?.types ?? openRef.current, seen: new Set(seen.current), lastType: lastType.current });
    lastType.current = p.ex.type;
    seen.current = [...seen.current, exerciseKey(p.ex)].slice(-SEEN_MAX);
    try { localStorage.setItem(seenKey.current, JSON.stringify(seen.current)); } catch { /* memoria piena o bloccata: pazienza */ }
    return p;
  }, []);
  const next = useCallback((lv: ExerciseLevel) => {
    setCur(pick(lv)); setChosen(null); setInput(""); setFb(null); setErr(null); started.current = Date.now();
  }, [pick]);

  useEffect(() => {
    (async () => {
      const m = await api<{ child: { id: string; nickname: string; avatar: string; lang?: string; grade: number } }>("/api/child/me");
      if (!m.ok) { window.location.assign("/bambino"); return; }
      grade.current = m.data!.child.grade;
      setMe(m.data!.child);
      setLang(normalizeLang(m.data!.child.lang)); // la lingua del profilo vince su quella del dispositivo
      seenKey.current = `sg_seen_${m.data!.child.id}`;
      try { seen.current = JSON.parse(localStorage.getItem(seenKey.current) ?? "[]"); } catch { seen.current = []; }
      const [p] = await Promise.all([loadPath(), refresh()]);
      if (p?.subjects.length) setView("map");
      next(1);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, next, loadPath]);

  const little = !!me && isPrimaryGrade(me.grade);
  function reset() { setLevel(1); setStreak(0); setPicker(false); setExample(null); setFilter(""); setStepCount(null); }
  function leaveStep() { stepRef.current = null; setStep(null); }
  function chooseSubject(sub: Subject) {
    subjectRef.current = sub; setSubject(sub); topicRef.current = undefined; setTopic(null); leaveStep(); reset();
    setView(path ? "map" : "play"); next(1);
  }
  /** Allenamento su un solo argomento: prima un esempio svolto, poi gli esercizi. */
  function startTopic(type: string, name: Record<string, string>, sub: Subject) {
    subjectRef.current = sub; setSubject(sub);
    topicRef.current = type; setTopic({ type, name });
    leaveStep(); reset(); setView("play");
    setExample(pick(1, type));
    next(1);
  }
  function endTopic() { topicRef.current = undefined; setTopic(null); leaveStep(); reset(); setView(path ? "map" : "play"); next(1); }
  /** Tappa del percorso: prima la lezione (se nuova), poi gli esercizi. */
  function openStep(s: MapStep) {
    topicRef.current = undefined; setTopic(null); reset();
    stepRef.current = s; setStep(s);
    if (s.trophy || s.status === "passed") startStep(); else setView("lesson");
  }
  function startStep() { setView("play"); next(1); }
  const topicList = topicsFor(grade.current, subject).filter((x) => (!openRef.current || openRef.current.includes(x.type)) && (!filter.trim() || x.name[lang].toLowerCase().includes(filter.trim().toLowerCase())));
  // Gli esercizi di Deutsch sono sempre letti con la voce tedesca.
  const say = useCallback((text: string) => speak(text, subject === "deutsch" ? "de" : lang), [lang, subject]);

  useEffect(() => {
    const on = () => { touched.current = true; unlockAudio(); };
    window.addEventListener("pointerup", on, { once: true });
    return () => { window.removeEventListener("pointerup", on); stopSpeaking(); };
  }, []);
  // Classi 1–2: la domanda viene letta da sola (dopo il primo tocco); classi 3–4: lettura col pulsante 🔊.
  const autoRead = !!me && me.grade <= 2;
  useEffect(() => {
    if (little && autoRead && view === "play" && cur && touched.current) say((cur.ex.say ?? cur.ex.prompt)[lang]);
  }, [cur, view, little, autoRead, lang, say]);

  async function submit(answer: number, response?: string) {
    if (!cur || busy || fb) return;
    if (little) setChosen(answer);
    setBusy(true); setErr(null);
    const r = await api<{ correct: boolean; reason: string; xpAwarded: number; step: StepResult | null }>("/api/child/attempts", "POST", {
      exerciseType: cur.ex.type, level: cur.level, seed: cur.seed, answer, response, stepId: stepRef.current?.id, durationMs: Date.now() - started.current,
    });
    setBusy(false);
    if (!r.ok) { setErr(errorText(r.error, t)); return; }
    setFb({ correct: r.data!.correct, xp: r.data!.xpAwarded, reason: r.data!.reason, step: r.data!.step });
    if (r.data!.step) setStepCount(r.data!.step);
    if (little) speak(r.data!.correct ? t("kid.great") : ex0(cur)[lang], lang);
    const s = r.data!.correct ? streak + 1 : 0;
    setStreak(s);
    if (s >= 3 && level < 3) { setLevel((level + 1) as ExerciseLevel); setStreak(0); }
    if (!r.data!.correct && level > 1 && s === 0) setLevel((Math.max(1, level - 1)) as ExerciseLevel);
    const st = r.data!.step;
    await Promise.all([refresh(), st && (st.justPassed || st.review === "ok" || st.review === "retry") ? loadPath() : null]);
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

  const reward = td.rule.rewardKind;
  const rewardNow = isScreenReward(reward) ? `${REWARD_ICON[reward]} ${td.playMinutes} min` : `${REWARD_ICON[reward]} ${td.rule.rewardText}`;
  const subjectOf = (type: string): Subject => findTopic(grade.current, type)?.subject ?? "math";
  const review = fb?.step?.review;
  const passed = !!fb?.step?.justPassed || review === "ok" || review === "retry";
  const dots = step?.due ? 5 : 8;
  const after = () => {
    if (passed) { leaveStep(); reset(); setView("map"); next(1); } else next(level);
  };
  const stepBar = step && (
    <div className="stack" style={{ gap: ".35rem" }}>
      <div className="row">
        <button type="button" className="ghost small" onClick={endTopic}>⬅️ {t("kid.path")}</button>
        <b>{step.title[lang]}</b>
        {!step.trophy && <button type="button" className="ghost small" aria-label={t("lesson.open")} onClick={() => setView("lesson")}>💡</button>}
      </div>
      <div className="step-progress" role="img" aria-label={`${stepCount?.correct ?? 0} / ${dots}`}>
        {Array.from({ length: dots }, (_, i) => <i key={i} className={i < (stepCount?.correct ?? 0) ? "on" : ""} />)}
      </div>
    </div>
  );
  const passedBox = passed && <p className="notice" role="status">{review === "retry" ? `🔁 ${t("kid.reviewRetry")}` : `🎉 ${t(review === "ok" ? "kid.reviewOk" : "kid.stepPassed")}`}</p>;
  const activity = ex.interaction && (
    <Activity key={`${ex.type}-${cur.seed}`} ex={ex} disabled={busy || !!fb} onDone={(r) => submit(0, r)} />
  );
  const topicBar = !picker && !example && view !== "lesson" && !step && (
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
        {path && view === "play" && !topic && <button className="ghost small" onClick={endTopic}>🗺️ {t("kid.path")}</button>}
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
      <button className="ghost small" onClick={() => { setPicker(false); setFilter(""); }}>⬅️ {t("kid.back")}</button>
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

      {(path || !little) && subjectsForGrade(me.grade).length + (little ? 1 : 0) > 1 && view !== "lesson" && !step && (
        <div className="subjects wrap" role="tablist" aria-label={t("kid.subject.aria")}>
          {[...subjectsForGrade(me.grade), ...(little ? ["hsu" as const] : [])].map((sub) => (
            <button key={sub} role="tab" aria-selected={subject === sub} className={`subject ${subject === sub ? "on" : ""}`} onClick={() => chooseSubject(sub)}>
              {t(`kid.subject.${sub}` as MessageKey)}
            </button>
          ))}
        </div>
      )}

      {topicPanel}
      {topicBar}
      {view === "lesson" && step && <Lesson key={step.id} grade={me.grade} step={step} onStart={startStep} onClose={endTopic} />}
      {view === "map" && !picker && path && (() => {
        const p = path.subjects.find((x) => x.subject === subject);
        return p ? <section className="card"><PathMap path={p} newLeft={path.newLeft ?? null} onOpen={openStep} /></section> : null;
      })()}
      {little ? (
        <>
          <section className={`card today little ${unlocked ? "unlocked" : ""}`}>
            <XpBar pct={pct} big label={t("kid.todayXp")} />
            <p className="big-msg">{unlocked ? rewardNow : `⭐ ${fmt(td.xp)} / ${td.rule.thresholdXp} → ${REWARD_ICON[reward]}`}</p>
          </section>
          <section hidden={picker || !!example || view !== "play"} className="card quest little">
            {stepBar}
            {!path && <div className="subjects" role="tablist">
              {[...subjectsForGrade(me.grade), "hsu" as const].map((sub) => (
                <button key={sub} role="tab" aria-selected={subject === sub} className={`subject ${subject === sub ? "on" : ""}`} onClick={() => chooseSubject(sub)}>
                  {t(`kid.subject.${sub}` as MessageKey)}
                </button>
              ))}
            </div>}
            <div className="quest-head">
              <Mascot mood={mood} size={88} />
              <p className="bubble">{ex.prompt[lang]}</p>
              {speechSupported() && (
                <button className="speaker" aria-label={t("kid.listen")} onClick={() => { touched.current = true; say((ex.say ?? ex.prompt)[lang]); }}>🔊</button>
              )}
            </div>
            {ex.pic && <PicView pic={ex.pic} />}
            {activity}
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
                {fb.correct && fb.reason !== "ok" && REASONS.includes(fb.reason) && <p className="bubble">{t(`kid.reason.${fb.reason}` as MessageKey)}</p>}
                {passedBox}
                <button className="mint next-big" aria-label={t("kid.next")} onClick={after}>➡️</button>
              </div>
            )}
          </section>
        </>
      ) : (
        <>
      <section className={`card today ${unlocked ? "unlocked" : ""}`}>
        <h2>{REWARD_ICON[reward]} {t("kid.today")}</h2>
        <XpBar pct={pct} big label={t("kid.todayXp")} />
        <p className="big-msg">{isScreenReward(reward)
          ? unlocked ? tr("kid.unlocked", { min: td.playMinutes }) : tr("kid.missing", { xp: fmt(td.xpToThreshold), min: td.rule.basePlayMin })
          : unlocked ? tr("kid.unlockedThing", { reward: td.rule.rewardText }) : tr("kid.missingThing", { xp: fmt(td.xpToThreshold), reward: td.rule.rewardText })}</p>
        <p className="sub">{tr("kid.earnedToday", { xp: fmt(td.xp) })}</p>
      </section>

      <section hidden={picker || !!example || view !== "play"} className="card quest">
        {stepBar}
        <div className="quest-head">
          <Mascot mood={mood} size={96} />
          <p className="bubble">{ex.prompt[lang]}</p>
          {ex.ttsEn && speechSupported() && (!ex.ttsAfterAnswer || fb) && (
            <button className="speaker" aria-label={t("kid.listenEnglish")} onClick={() => { touched.current = true; speak(ex.ttsEn!, "en"); }}>🔊</button>
          )}
        </div>
        {ex.pic && <PicView pic={ex.pic} />}
        {ex.interaction ? activity : opts ? opts.map((o, i) => (
          <button key={i} className="opt" disabled={busy || !!fb} onClick={() => submit(i)}>{o}</button>
        )) : (
          <form className="answer-row" onSubmit={onNumber}>
            <button type="button" className="ghost minus" disabled={busy || !!fb} aria-label={t("kid.minus")}
              onClick={() => setInput(/^[-−]/.test(input) ? input.slice(1) : `-${input}`)}>±</button>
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
            {passedBox}
            <button className={fb.correct ? "mint" : ""} onClick={after}>{t("kid.next")}</button>
          </div>
        )}
      </section>

        </>
      )}

      <section className="card goals-card">
        <h2>🏆 {t("kid.goals")}</h2>
        {dash.goals.length === 0 && <p className="muted">{t("kid.noGoals")}</p>}
        {dash.goals.map((g) => (
          <div key={g.id} className={`goal ${g.achieved ? "done" : ""}`}>
            <div className="gift" aria-hidden>{g.achieved ? "🎉" : REWARD_ICON[g.kind]}</div>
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
