"use client";

// Lezione breve all'inizio di ogni tappa: una cosa per schermata, grande «Avanti».
// 1 Missione · 2 Guarda · 3 Prova tu · 4 Ricorda. Leggerla non dà XP.
import { useMemo, useState, type FormEvent } from "react";
import Activity from "@/components/Activity";
import Mascot from "@/components/Mascot";
import PicView from "@/components/PicView";
import Animation from "@/components/lesson/Animation";
import ChoiceCard from "@/components/lesson/ChoiceCard";
import Manipulative from "@/components/lesson/Manipulative";
import { useI18n } from "@/components/I18nProvider";
import { checkResponse } from "@/lib/activities/check";
import { findLesson } from "@/lib/lessons/content";
import { lessonInteractions } from "@/lib/lessons/lesson-interactions";
import { generateAtLevel, isCorrect, type GenExercise } from "@/lib/math5/exercise-types";
import { parseGermanNumber, seededRng } from "@/lib/math5/math";
import type { Step } from "@/lib/path/types";
import { speak, stopSpeaking } from "@/lib/speech";
import { findAnyDef } from "@/lib/topics";

const sample = (grade: number, types: string[], seed: number, plain: boolean): GenExercise => {
  const all = types.map((type) => generateAtLevel(findAnyDef(grade, type)!, 1, seededRng(seed)));
  return (plain ? all.find((e) => !e.interaction && !e.visual && !e.type.includes("_listen_")) : undefined) ?? all[0];
};

export default function Lesson({ grade, step, onStart, onClose }: { grade: number; step: Step; onStart: () => void; onClose: () => void }) {
  const { t, lang } = useI18n();
  const [screen, setScreen] = useState(0);
  const mt = step.mt ? findLesson(step.mt)?.lesson : undefined;
  const inter = step.mt ? lessonInteractions[step.mt] : undefined;
  const [seed] = useState(() => Math.floor(Math.random() * 1e6) + 1);
  const example = useMemo(() => sample(grade, step.types, seed, true), [grade, step, seed]);
  const trial = useMemo(() => sample(grade, step.types, seed + 7, false), [grade, step, seed]);

  const mission = mt ? mt.hook[lang] : step.mission?.[lang] ?? "";
  const remember = (mt ? mt.remember : step.remember ?? []).map((r) => r[lang]);
  const titles = [t("lesson.mission"), t("lesson.watch"), t("lesson.try"), t("lesson.remember")];
  const speech = [mission, mt ? mt.explain.map((e) => e[lang]).join(" ") : example.prompt[lang], trial.prompt[lang], remember.join(" ")][screen];
  const go = (n: number) => { stopSpeaking(); setScreen(n); };

  return (
    <section className="card lesson">
      <div className="lesson-top">
        <button type="button" className="ghost small" onClick={() => { stopSpeaking(); onClose(); }} aria-label={t("kid.back")}>✕</button>
        <div className="lesson-dots">{titles.map((x, i) => <i key={x} className={i <= screen ? "on" : ""} />)}</div>
        <button type="button" className="speaker" aria-label={t("kid.listen")} onClick={() => speak(speech, lang)}>🔊</button>
      </div>
      <h2>{step.title[lang]} · {titles[screen]}</h2>

      {screen === 0 && (
        <div className="lesson-mission">
          <Mascot mood="cheer" size={130} />
          <p className="bubble">{mission}</p>
        </div>
      )}
      {screen === 1 && (mt
        ? <><Animation steps={mt.animation} lang={lang} />
          <details><summary>{t("lesson.more")}</summary>{mt.explain.map((e, i) => <p key={i}>{e[lang]}</p>)}</details></>
        : <Watch ex={example} />)}
      {screen === 2 && (inter
        ? (inter.manip ? <Manipulative manip={inter.manip} lang={lang} xp={0} onReached={() => undefined} />
          : <ChoiceCard choice={inter.checkpoint} lang={lang} xp={0} onSolved={() => undefined} />)
        : <Try ex={trial} />)}
      {screen === 3 && (
        <>
          <ul className="lesson-remember">{remember.map((r) => <li key={r}>⭐ {r}</li>)}</ul>
          {mt && <p className="notice bad">⚠️ {mt.mistake[lang]}</p>}
        </>
      )}

      <div className="lesson-nav">
        {screen > 0 && <button type="button" className="ghost" onClick={() => go(screen - 1)}>⬅️</button>}
        {screen < 3
          ? <button type="button" className="mint big-next" onClick={() => go(screen + 1)}>{t("kid.next")}</button>
          : <button type="button" className="sun big-next" onClick={() => { stopSpeaking(); onStart(); }}>🚀 {t("lesson.start")}</button>}
      </div>
    </section>
  );
}

/** Esempio che si svolge un passo alla volta: le figure compaiono, poi la soluzione. */
function Watch({ ex }: { ex: GenExercise }) {
  const { lang, t } = useI18n();
  const [shown, setShown] = useState(false);
  const opts = ex.optionsL ? ex.optionsL.map((o) => o[lang]) : ex.options;
  return (
    <div className="lesson-watch">
      <p className="bubble">{ex.prompt[lang]}</p>
      {ex.pic && <div className="appear"><PicView pic={ex.pic} /></div>}
      {!shown ? <button type="button" onClick={() => setShown(true)}>👀 {t("lesson.show")}</button> : (
        <div className="appear answer">
          {opts && <b>{opts[ex.answer]}</b>}
          {ex.interaction?.kind === "match" && <Pairs ix={ex.interaction} />}
          <ol className="steps">{ex.solution.map((s, i) => <li key={i}>{s[lang]}</li>)}</ol>
        </div>
      )}
    </div>
  );
}

function Pairs({ ix }: { ix: Extract<NonNullable<GenExercise["interaction"]>, { kind: "match" }> }) {
  const { lang } = useI18n();
  return <ul className="lesson-remember">{ix.left.map((l) => <li key={l.id}>{l.label[lang]} ➜ {ix.right.find((r) => r.id === ix.pairs[l.id])!.label[lang]}</li>)}</ul>;
}

/** Un tentativo senza punti, corretto subito sul dispositivo. */
function Try({ ex }: { ex: GenExercise }) {
  const { lang, t } = useI18n();
  const [result, setResult] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const [round, setRound] = useState(0);
  const opts = ex.optionsL ? ex.optionsL.map((o) => o[lang]) : ex.options;
  const number = (e: FormEvent) => { e.preventDefault(); setResult(isCorrect(ex, parseGermanNumber(input))); };
  return (
    <div className="quest">
      <p className="bubble">{ex.prompt[lang]}</p>
      {ex.pic && <PicView pic={ex.pic} />}
      {ex.interaction ? <Activity key={round} ex={ex} disabled={result !== null} onDone={(r) => setResult(checkResponse(ex, r))} />
        : opts ? <div className="opt-grid wide">{opts.map((o, i) => <button key={i} type="button" className="opt" disabled={result !== null} onClick={() => setResult(i === ex.answer)}>{o}</button>)}</div>
          : <form className="answer-row" onSubmit={number}><input inputMode="decimal" value={input} onChange={(e) => setInput(e.target.value)} /><button className="mint">{t("kid.check")}</button></form>}
      {result !== null && (
        <div role="status" className={`feedback ${result ? "yes" : "no"}`}>
          <div className="head">{result ? `✅ ${t("kid.great")}` : `❌ ${t("kid.hint", { hint: ex.hint[lang] })}`}</div>
          {!result && <button type="button" onClick={() => { setResult(null); setInput(""); setRound(round + 1); }}>🔁 {t("lesson.again")}</button>}
        </div>
      )}
    </div>
  );
}
