"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";
import Brand from "@/components/Brand";
import Mascot from "@/components/Mascot";
import XpBar from "@/components/XpBar";
import { AVATAR_EMOJI, AVATAR_KEYS } from "@/lib/avatars";
import Rich from "@/components/Rich";
import { useI18n } from "@/components/I18nProvider";
import { api, errorText, type ApiResult } from "@/lib/client-api";
import type { MessageKey } from "@/lib/i18n/messages";

interface Family { family: { id: string; name: string }; parents: { id: string; name: string | null }[]; children: unknown[] }
interface Goal { id: string; label: string; targetXp: number; period: string; reward: string; xp: number; achieved: boolean; deliveredAt: string | null; childId: string | null }
interface Today { xp: number; playMinutes: number; xpToThreshold: number; activeSeconds: number }
interface ChildDash {
  child: { id: string; nickname: string; avatar: string; grade: number };
  today: Today; totalXp: number; weekXp: number; weekActiveSeconds: number; exercises: number;
  correctRate: number | null;
  weakTopics: { exerciseType: string; errors: number; attempts: number }[];
  errorTags: { tag: string; count: number }[];
  goals: Goal[];
}
interface Rule { thresholdXp: number; basePlayMin: number; perXpPlayMin: number; proportionalBelow: boolean; dailyXpCap: number }

const min = (s: number) => Math.round(s / 60);
const fmt = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");

function useAction() {
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  return { msg, set: setMsg };
}

export default function ParentApp() {
  const { t } = useI18n();
  const [fam, setFam] = useState<Family | null | undefined>(undefined);
  const [dash, setDash] = useState<ChildDash[]>([]);
  const [rule, setRule] = useState<Rule | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const action = useAction();
  const [gate, setGate] = useState<"verify" | "set" | null>(null);
  const gateDone = useRef<((ok: boolean) => void) | null>(null);

  /** Sensitive calls: if the server wants the parent PIN, ask for it, then retry once. */
  const guarded = useCallback(async <T,>(fn: () => Promise<ApiResult<T>>): Promise<ApiResult<T>> => {
    let r = await fn();
    if (r.error === "pin_required" || r.error === "pin_not_set") {
      const okPin = await new Promise<boolean>((resolve) => {
        gateDone.current = resolve;
        setGate(r.error === "pin_not_set" ? "set" : "verify");
      });
      setGate(null);
      if (okPin) r = await fn();
    }
    return r;
  }, []);

  const load = useCallback(async () => {
    const f = await api<{ family: Family | null }>("/api/family");
    if (f.status === 401) { window.location.assign("/login"); return; }
    if (f.error === "child_device") {
      // Child device: the parent area stays locked and any parent session here is dropped.
      await authClient.signOut().catch(() => undefined);
      setFatal(t("parent.childDevice"));
      return;
    }
    if (!f.ok) { setFatal(errorText(f.error, t)); return; }
    setFam(f.data!.family);
    if (f.data!.family) {
      const [d, r] = await Promise.all([
        api<{ children: ChildDash[] }>("/api/family/dashboard"),
        api<{ rule: Rule }>("/api/family/rule"),
      ]);
      if (d.ok) setDash(d.data!.children);
      if (r.ok) setRule(r.data!.rule);
    }
  }, [t]);
  useEffect(() => { void load(); }, [load]);

  async function run(fn: () => Promise<ApiResult<unknown>>, okKey: MessageKey) {
    const r = await guarded(fn);
    action.set({ text: r.ok ? t(okKey) : errorText(r.error, t), ok: r.ok });
    if (r.ok) await load();
    return r.ok;
  }

  if (fatal) return <p className="notice bad">{fatal}</p>;
  if (fam === undefined) return <div className="center"><Mascot mood="think" size={110} /><p className="muted">{t("common.loading")}</p></div>;
  if (!fam) return <Onboarding onDone={load} />;

  return (
    <>
      <Brand right={<button className="ghost small" onClick={async () => { await authClient.signOut(); window.location.assign("/"); }}>{t("common.logout")}</button>} />
      <div className="parent-hero">
        <Mascot mood="happy" size={72} />
        <div><p className="muted" style={{ margin: 0 }}>{t("parent.area")}</p><h1>{t("parent.family", { name: fam.family.name })}</h1></div>
      </div>
      {action.msg && <p className={`notice ${action.msg.ok ? "" : "bad"}`} role="status">{action.msg.text}</p>}

      {dash.length === 0 && <div className="card center"><p>{t("parent.noKids")}</p></div>}
      {dash.map((d) => <ChildCard key={d.child.id} d={d} onDeliver={(id) =>
        run(() => api(`/api/family/goals/${id}`, "PATCH", { action: "deliver" }), "parent.ok.delivered")}
        onRemove={(id) => run(() => api(`/api/family/goals/${id}`, "DELETE"), "parent.ok.goalRemoved")} />)}

      <AddGoal kids={dash.map((d) => d.child)} onAdd={(b) => run(() => api("/api/family/goals", "POST", b), "parent.ok.goalCreated")} />
      <AddChild onAdd={(b) => run(() => api("/api/family/children", "POST", b), "parent.ok.childAdded")} />
      <Devices guarded={guarded} onRevoked={(id) => run(() => api(`/api/family/devices/${id}`, "DELETE"), "parent.ok.deviceRevoked")} />
      <Invite guarded={guarded} />
      {rule && <RuleEditor rule={rule} onSave={(r) => run(() => api("/api/family/rule", "PUT", r), "parent.ok.ruleSaved")} />}
      <ChangePin onSaved={() => action.set({ text: t("parent.ok.pinSet"), ok: true })} />
      {gate && <PinGate mode={gate} onDone={(okPin) => gateDone.current?.(okPin)} />}
    </>
  );
}

function Onboarding({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { // e-mailed invitation link: /genitore#invito=XXXX-XXXX (code stays out of server logs)
    const m = /(?:^|[#&])invito=([^&]+)/.exec(window.location.hash);
    if (m) { setCode(decodeURIComponent(m[1])); history.replaceState(null, "", window.location.pathname); }
  }, []);
  async function create(e: FormEvent) {
    e.preventDefault();
    const r = await api("/api/family", "POST", { name });
    if (r.ok) onDone(); else setErr(errorText(r.error, t));
  }
  async function join(e: FormEvent) {
    e.preventDefault();
    const r = await api("/api/family/join", "POST", { code });
    if (r.ok) onDone(); else setErr(errorText(r.error, t));
  }
  return (
    <>
      <Brand />
      <div className="center"><Mascot mood="cheer" size={120} /><h1>{t("parent.welcome")}</h1></div>
      <form className="card stack" onSubmit={create}>
        <h2>🏠 {t("parent.createFamily")}</h2>
        <input placeholder={t("parent.familyName")} required value={name} onChange={(e) => setName(e.target.value)} />
        <button className="sun">{t("parent.create")}</button>
      </form>
      <form className="card stack" onSubmit={join}>
        <h2>🔗 {t("parent.joinTitle")}</h2>
        <input placeholder="XXXX-XXXX" required value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="ghost">{t("parent.join")}</button>
      </form>
      {err && <p className="notice bad">{err}</p>}
    </>
  );
}

function ChildCard({ d, onDeliver, onRemove }: { d: ChildDash; onDeliver: (id: string) => void; onRemove: (id: string) => void }) {
  const { t } = useI18n();
  const pct = Math.min(100, (d.today.xp / Math.max(1, d.today.xp + d.today.xpToThreshold)) * 100);
  return (
    <section className="card">
      <div className="kid-head">
        <div className="av">{AVATAR_EMOJI[d.child.avatar]}</div>
        <div>
          <h2>{d.child.nickname}</h2>
          <span className="chip">🎒 {t("parent.grade", { n: d.child.grade })}</span>
        </div>
      </div>
      <XpBar pct={pct} tone={d.today.xpToThreshold > 0 ? "xp" : "ok"} label={t("parent.xpToday")} />
      <p className="muted"><Rich text={t("parent.todaySummary", { xp: fmt(d.today.xp), min: d.today.playMinutes })} />
        {d.today.xpToThreshold > 0 ? t("parent.missingBase", { xp: fmt(d.today.xpToThreshold) }) : t("parent.baseDone")}</p>
      <div className="grid">
        <div className="stat"><span className="ico">⏱️</span><b>{t("parent.stat.minutes", { n: min(d.today.activeSeconds) })}</b>{t("parent.stat.studyToday")}</div>
        <div className="stat"><span className="ico">⚡</span><b>{fmt(d.weekXp)}</b>{t("parent.stat.weekXp")}</div>
        <div className="stat"><span className="ico">📅</span><b>{t("parent.stat.minutes", { n: min(d.weekActiveSeconds) })}</b>{t("parent.stat.studyWeek")}</div>
        <div className="stat"><span className="ico">🏅</span><b>{fmt(d.totalXp)}</b>{t("parent.stat.totalXp")}</div>
        <div className="stat"><span className="ico">🎯</span><b>{d.correctRate === null ? "–" : `${Math.round(d.correctRate * 100)}%`}</b>{t("parent.stat.correct")}</div>
      </div>
      <h3>🔍 {t("parent.weak")}</h3>
      {d.weakTopics.length === 0 ? <p className="muted">{t("parent.noErrors")}</p> : (
        <ul className="weak">{d.weakTopics.map((w) => <li key={w.exerciseType}>{t("parent.weakItem", { type: w.exerciseType, errors: w.errors, attempts: w.attempts })}</li>)}</ul>
      )}
      <h3>🏆 {t("parent.goals")}</h3>
      {d.goals.length === 0 ? <p className="muted">{t("parent.noGoals")}</p> : d.goals.map((g) => (
        <div key={g.id} className={`goal ${g.achieved ? "done" : ""}`}>
          <div className="gift" aria-hidden>{g.deliveredAt ? "✅" : g.achieved ? "🎉" : "🎁"}</div>
          <div className="stack" style={{ gap: ".35rem" }}>
            <div className="t">{g.label} → <span>{g.reward}</span> <span className="muted">({g.period === "week" ? t("parent.periodWeek") : t("parent.periodTotal")}: {fmt(g.xp)}/{g.targetXp} XP)</span></div>
            <XpBar pct={(g.xp / g.targetXp) * 100} tone={g.achieved ? "ok" : "goal"} label={g.label} />
            <div className="row">
              {g.achieved && !g.deliveredAt && <button className="mint small" onClick={() => onDeliver(g.id)}>{t("parent.deliver")}</button>}
              {g.deliveredAt && <span className="good">{t("parent.delivered")}</span>}
              <button className="danger small" onClick={() => onRemove(g.id)}>{t("common.remove")}</button>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

function AddChild({ onAdd }: { onAdd: (b: object) => Promise<boolean> }) {
  const { t, lang } = useI18n();
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState("fox");
  const [grade, setGrade] = useState(5);
  const [pin, setPin] = useState("");
  const [consent, setConsent] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (await onAdd({ nickname, avatar, grade, pin, lang })) { setNickname(""); setPin(""); setConsent(false); }
  }
  return (
    <form className="card form-grid" onSubmit={submit}>
      <h2 className="full">👶 {t("parent.addChild")}</h2>
      <label>{t("parent.nickname")}<input required maxLength={20} value={nickname} onChange={(e) => setNickname(e.target.value)} /></label>
      <label>{t("parent.avatar")}<select value={avatar} onChange={(e) => setAvatar(e.target.value)}>
        {AVATAR_KEYS.map((k) => <option key={k} value={k}>{AVATAR_EMOJI[k]} {t(`avatar.${k}` as MessageKey)}</option>)}</select></label>
      <label>{t("parent.gradeLabel")}<input type="number" min={1} max={13} value={grade} onChange={(e) => setGrade(Number(e.target.value))} /></label>
      <label>{t("parent.pin4")}<input required inputMode="numeric" pattern="\d{4}" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} /></label>
      <label className="check full">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
        {t("parent.consent")}
      </label>
      <button className="sun full" disabled={!consent}>{t("parent.add")}</button>
    </form>
  );
}

function AddGoal({ kids, onAdd }: { kids: { id: string; nickname: string }[]; onAdd: (b: object) => Promise<boolean> }) {
  const { t } = useI18n();
  const [childId, setChildId] = useState("");
  const [label, setLabel] = useState("");
  const [targetXp, setTargetXp] = useState(100);
  const [period, setPeriod] = useState("total");
  const [reward, setReward] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (await onAdd({ childId: childId || null, label, targetXp, period, reward })) { setLabel(""); setReward(""); }
  }
  return (
    <form className="card form-grid" onSubmit={submit}>
      <h2 className="full">🎁 {t("parent.newGoal")}</h2>
      <label>{t("parent.for")}<select value={childId} onChange={(e) => setChildId(e.target.value)}>
        <option value="">{t("common.all")}</option>{kids.map((k) => <option key={k.id} value={k.id}>{k.nickname}</option>)}</select></label>
      <label>{t("parent.goal")}<input required maxLength={60} value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t("parent.goalPlaceholder")} /></label>
      <label>XP<input type="number" min={1} value={targetXp} onChange={(e) => setTargetXp(Number(e.target.value))} /></label>
      <label>{t("parent.period")}<select value={period} onChange={(e) => setPeriod(e.target.value)}>
        <option value="total">{t("parent.periodTotal")}</option><option value="week">{t("parent.periodWeek")}</option></select></label>
      <label>{t("parent.reward")}<input required maxLength={60} value={reward} onChange={(e) => setReward(e.target.value)} placeholder={t("parent.rewardPlaceholder")} /></label>
      <button className="sun full">{t("parent.createGoal")}</button>
    </form>
  );
}

type Guarded = <T,>(fn: () => Promise<ApiResult<T>>) => Promise<ApiResult<T>>;
interface DeviceRow { id: string; label: string | null; created_at: string; last_seen_at: string | null }
interface Issued { code: string; emailed: boolean; emailError?: boolean; emailErrorReason?: string }

function Devices({ guarded, onRevoked }: { guarded: Guarded; onRevoked: (id: string) => Promise<boolean> }) {
  const { t, lang } = useI18n();
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [issued, setIssued] = useState<Issued | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const reload = useCallback(async () => {
    const r = await api<{ devices: DeviceRow[] }>("/api/family/devices");
    if (r.ok) setDevices(r.data!.devices);
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const r = await guarded(() => api<Issued>("/api/family/pairings", "POST",
      email.trim() ? { email: email.trim(), consent, lang } : {}));
    if (r.ok) { setIssued(r.data!); setErr(null); setEmail(""); setConsent(false); } else { setIssued(null); setErr(errorText(r.error, t)); }
  }
  return (
    <section className="card stack">
      <h2>📱 {t("parent.devices")}</h2>
      <p className="muted"><Rich text={t("parent.devicesText")} /></p>
      <form className="stack" onSubmit={submit}>
        <h3>{t("parent.pairNew")}</h3>
        <label>{t("parent.pairEmail")}<input type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        {email.trim() && (
          <label className="check">
            <input type="checkbox" checked={consent} required onChange={(e) => setConsent(e.target.checked)} />
            {t("parent.pairConsent")}
          </label>
        )}
        <button className="mint">{email.trim() ? t("parent.pairSend") : t("parent.pairGen")}</button>
      </form>
      {issued && (
        <p>{t("parent.pairInfo", { min: 10 })} <b className="chip sun">{issued.code}</b>
          {issued.emailed && <> · {t("parent.mailSent")}</>}
          {issued.emailError && <> · {t("parent.mailFailed")} <small className="muted">({issued.emailErrorReason})</small></>}</p>
      )}
      {err && <p className="err">{err}</p>}
      <h3>{t("parent.deviceList")}</h3>
      {devices.length === 0 ? <p className="muted">{t("parent.deviceNone")}</p> : (
        <ul className="weak">{devices.map((d) => (
          <li key={d.id} className="row">{d.label || t("parent.deviceUnnamed")} · {new Date(d.created_at).toLocaleDateString(lang)}{" "}
            <button className="danger small" onClick={async () => { if (await onRevoked(d.id)) void reload(); }}>{t("parent.deviceRevoke")}</button></li>
        ))}</ul>
      )}
    </section>
  );
}

function Invite({ guarded }: { guarded: Guarded }) {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [issued, setIssued] = useState<Issued | null>(null);
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const r = await guarded(() => api<Issued>("/api/family/invites", "POST",
      email.trim() ? { email: email.trim(), consent, lang } : {}));
    if (r.ok) { setIssued(r.data!); setErr(null); setEmail(""); setConsent(false); } else { setIssued(null); setErr(errorText(r.error, t)); }
  }
  return (
    <form className="card stack" onSubmit={submit}>
      <h2>💌 {t("parent.invite")}</h2>
      <label>{t("parent.inviteEmail")}<input type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      {email.trim() && (
        <label className="check">
          <input type="checkbox" checked={consent} required onChange={(e) => setConsent(e.target.checked)} />
          {t("parent.inviteConsent")}
        </label>
      )}
      <button>{email.trim() ? t("parent.inviteSend") : t("parent.genCode")}</button>
      {issued && <p>{t("parent.codeInfo")} <b className="chip sun">{issued.code}</b>
        {issued.emailed && <> · {t("parent.mailSent")}</>}
        {issued.emailError && <> · {t("parent.mailFailed")} <small className="muted">({issued.emailErrorReason})</small></>}</p>}
      {err && <p className="err">{err}</p>}
    </form>
  );
}

/** Asks for the parent PIN (or to choose one, the first time) before a sensitive action. */
function PinGate({ mode, onDone }: { mode: "verify" | "set"; onDone: (ok: boolean) => void }) {
  const { t } = useI18n();
  const [pin, setPin] = useState("");
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const r = await api("/api/family/pin", mode === "set" ? "PUT" : "POST", { pin });
    if (r.ok) onDone(true); else { setErr(errorText(r.error, t)); setPin(""); }
  }
  return (
    <div className="pin-overlay">
    <form className="card stack pin-dialog" onSubmit={submit} role="dialog" aria-modal="true" aria-label={t("parent.pinGate.title")}>
      <h2>🔐 {t("parent.pinGate.title")}</h2>
      <p className="muted">{mode === "set" ? t("parent.pinGate.set") : t("parent.pinGate.verify")}</p>
      <input type="password" inputMode="numeric" pattern="\d{4,8}" minLength={4} maxLength={8} required autoFocus
        autoComplete="off" value={pin} onChange={(e) => setPin(e.target.value)} aria-label={t("parent.pinGate.title")} />
      {err && <p className="err" role="alert">{err}</p>}
      <div className="row">
        <button className="sun">{t("parent.pinGate.go")}</button>
        <button type="button" className="ghost" onClick={() => onDone(false)}>{t("parent.pinGate.cancel")}</button>
      </div>
    </form>
    </div>
  );
}

function ChangePin({ onSaved }: { onSaved: () => void }) {
  const { t } = useI18n();
  const [cur, setCur] = useState("");
  const [pin, setPin] = useState("");
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const r = await api("/api/family/pin", "PUT", { pin, currentPin: cur });
    if (r.ok) { setCur(""); setPin(""); setErr(null); onSaved(); } else setErr(errorText(r.error, t));
  }
  return (
    <form className="card form-grid" onSubmit={submit}>
      <h2 className="full">🔐 {t("parent.pinSection")}</h2>
      <label>{t("parent.pinCurrent")}<input type="password" inputMode="numeric" maxLength={8} value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="off" /></label>
      <label>{t("parent.pinNew")}<input type="password" inputMode="numeric" pattern="\d{4,8}" minLength={4} maxLength={8} required value={pin} onChange={(e) => setPin(e.target.value)} autoComplete="off" /></label>
      {err && <p className="err full">{err}</p>}
      <button className="ghost full">{t("parent.pinGate.go")}</button>
    </form>
  );
}

function RuleEditor({ rule, onSave }: { rule: Rule; onSave: (r: Rule) => void }) {
  const { t } = useI18n();
  const [r, setR] = useState(rule);
  const num = (k: keyof Rule) => (e: React.ChangeEvent<HTMLInputElement>) => setR({ ...r, [k]: Number(e.target.value) });
  return (
    <form className="card form-grid" onSubmit={(e) => { e.preventDefault(); onSave(r); }}>
      <h2 className="full">⚙️ {t("parent.rule")}</h2>
      <label>{t("parent.rule.threshold")}<input type="number" min={1} value={r.thresholdXp} onChange={num("thresholdXp")} /></label>
      <label>{t("parent.rule.baseMin")}<input type="number" min={0} value={r.basePlayMin} onChange={num("basePlayMin")} /></label>
      <label>{t("parent.rule.perXp")}<input type="number" min={0} step="0.5" value={r.perXpPlayMin} onChange={num("perXpPlayMin")} /></label>
      <label>{t("parent.rule.cap")}<input type="number" min={1} value={r.dailyXpCap} onChange={num("dailyXpCap")} /></label>
      <label className="check full">
        <input type="checkbox" checked={r.proportionalBelow} onChange={(e) => setR({ ...r, proportionalBelow: e.target.checked })} />
        {t("parent.rule.proportional")}
      </label>
      <p className="muted full">{t("parent.rule.note")}</p>
      <button className="sun full">{t("parent.saveRule")}</button>
    </form>
  );
}
