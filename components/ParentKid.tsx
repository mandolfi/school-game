"use client";

// Le impostazioni di un bambino nell'area genitori: regola, dispositivi, PIN e percorso.
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useI18n } from "@/components/I18nProvider";
import Rich from "@/components/Rich";
import type { MapSubject } from "@/components/PathMap";
import { api, errorText, type ApiResult } from "@/lib/client-api";
import { defaultStepsFor, isScreenReward, REWARD_ICON, REWARD_KINDS, type DailyRule, type RewardKind } from "@/lib/economy";
import type { MessageKey } from "@/lib/i18n/messages";
import { hasPath } from "@/lib/path";

export type Run = (fn: () => Promise<ApiResult<unknown>>, okKey: MessageKey) => Promise<boolean>;
export interface DeviceRow { id: string; label: string | null; child_id: string | null; created_at: string; last_seen_at: string | null }
export interface Kid { id: string; nickname: string }
interface Issued { code: string; emailed: boolean; emailError?: boolean; emailErrorReason?: string }

/** Sezione richiudibile: il contenuto si carica solo quando la si apre. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="kid-section" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{title}</summary>
      {open && <div className="stack">{children}</div>}
    </details>
  );
}

export default function KidSettings({ child, kids, devices, run, reload }: { child: Kid & { grade: number }; kids: Kid[]; devices: DeviceRow[]; run: Run; reload: () => Promise<void> }) {
  const { t } = useI18n();
  const mine = devices.filter((d) => d.child_id === child.id);
  return (
    <>
      <Section title={`⚙️ ${t("parent.rule")}`}><RuleEditor childId={child.id} grade={child.grade} run={run} /></Section>
      <Section title={`📱 ${t("parent.devicesOf", { name: child.nickname })} (${mine.length})`}>
        <DeviceList devices={mine} kids={kids} run={run} reload={reload} />
        <Pairing childId={child.id} reload={reload} />
      </Section>
      <Section title={`🗺️ ${t("parent.pathTitle")}`}><PathEditor childId={child.id} run={run} /></Section>
      <Section title={`🔑 ${t("parent.pin")}`}><PinForm childId={child.id} run={run} /></Section>
    </>
  );
}

export function RewardSelect({ value, onChange }: { value: RewardKind; onChange: (k: RewardKind) => void }) {
  const { t } = useI18n();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as RewardKind)}>
      {REWARD_KINDS.map((k) => <option key={k} value={k}>{REWARD_ICON[k]} {t(`parent.kind.${k}` as MessageKey)}</option>)}
    </select>
  );
}

function RuleEditor({ childId, grade, run }: { childId: string; grade: number; run: Run }) {
  const { t } = useI18n();
  const [r, setR] = useState<DailyRule | null>(null);
  useEffect(() => {
    void api<{ rule: DailyRule }>(`/api/family/rule?childId=${childId}`).then((x) => { if (x.ok) setR(x.data!.rule); });
  }, [childId]);
  if (!r) return <p className="muted">{t("common.loading")}</p>;
  const num = (k: keyof DailyRule) => (e: React.ChangeEvent<HTMLInputElement>) => setR({ ...r, [k]: Number(e.target.value) });
  const screen = isScreenReward(r.rewardKind);
  return (
    <form className="form-grid" onSubmit={(e) => { e.preventDefault(); void run(() => api("/api/family/rule", "PUT", { ...r, childId }), "parent.ok.ruleSaved"); }}>
      <label>{t("parent.rule.kind")}<RewardSelect value={r.rewardKind} onChange={(rewardKind) => setR({ ...r, rewardKind })} /></label>
      {!screen && <label>{t("parent.rule.text")}<input required maxLength={60} value={r.rewardText} onChange={(e) => setR({ ...r, rewardText: e.target.value })} /></label>}
      <label>{t("parent.rule.threshold")}<input type="number" min={1} value={r.thresholdXp} onChange={num("thresholdXp")} /></label>
      {screen && <>
        <label>{t("parent.rule.baseMin")}<input type="number" min={0} value={r.basePlayMin} onChange={num("basePlayMin")} /></label>
        <label>{t("parent.rule.perXp")}<input type="number" min={0} step="0.5" value={r.perXpPlayMin} onChange={num("perXpPlayMin")} /></label>
      </>}
      <label>{t("parent.rule.cap")}<input type="number" min={1} value={r.dailyXpCap} onChange={num("dailyXpCap")} /></label>
      {screen && (
        <label className="check full">
          <input type="checkbox" checked={r.proportionalBelow} onChange={(e) => setR({ ...r, proportionalBelow: e.target.checked })} />
          {t("parent.rule.proportional")}
        </label>
      )}
      {hasPath(grade) && <label>{t("parent.rule.steps")}<input type="number" min={0} max={20} value={r.newStepsPerDay ?? defaultStepsFor(grade)} onChange={num("newStepsPerDay")} /></label>}
      <p className="muted full">{t("parent.rule.note")}</p>
      <button className="sun full">{t("parent.saveRule")}</button>
    </form>
  );
}

export function DeviceList({ devices, kids, run, reload }: { devices: DeviceRow[]; kids: Kid[]; run: Run; reload: () => Promise<void> }) {
  const { t, lang } = useI18n();
  const date = (d: string) => new Date(d).toLocaleDateString(lang);
  async function patch(id: string, body: object) {
    if (await run(() => api(`/api/family/devices/${id}`, "PATCH", body), "parent.ok.deviceSaved")) await reload();
  }
  if (devices.length === 0) return <p className="muted">{t("parent.deviceNone")}</p>;
  return (
    <ul className="path-list">{devices.map((d) => (
      <li key={d.id}>
        <div>
          <b>{d.label || t("parent.deviceUnnamed")}</b><br />
          <small className="muted">{t("parent.deviceAdded", { date: date(d.created_at) })}{d.last_seen_at ? ` · ${t("parent.deviceSeen", { date: date(d.last_seen_at) })}` : ""}</small>
        </div>
        <div className="row">
          <label className="grade-pick">{t("parent.deviceAssign")}
            <select value={d.child_id ?? ""} onChange={(e) => void patch(d.id, { childId: e.target.value || null })}>
              <option value="">{t("parent.deviceAll")}</option>
              {kids.map((k) => <option key={k.id} value={k.id}>{k.nickname}</option>)}
            </select>
          </label>
          <button className="ghost small" onClick={() => {
            const label = window.prompt(t("parent.deviceName"), d.label ?? "");
            if (label?.trim()) void patch(d.id, { label: label.trim() });
          }}>✏️ {t("parent.deviceRename")}</button>
          <button className="danger small" onClick={async () => {
            if (await run(() => api(`/api/family/devices/${d.id}`, "DELETE"), "parent.ok.deviceRevoked")) await reload();
          }}>{t("parent.deviceRevoke")}</button>
        </div>
      </li>
    ))}</ul>
  );
}

function PairShare({ code }: { code: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}/abbina#code=${encodeURIComponent(code)}`;
  return (
    <div className="stack center">
      <div style={{ background: "#fff", padding: 12, borderRadius: 12, lineHeight: 0 }}>
        <QRCodeSVG value={link} size={180} />
      </div>
      <div className="row">
        <a className="btn mint" target="_blank" rel="noreferrer"
          href={`https://wa.me/?text=${encodeURIComponent(`${t("parent.pairShareText")} ${link}`)}`}>{t("parent.pairShare")}</a>
        <button type="button" onClick={async () => {
          await navigator.clipboard?.writeText(link).catch(() => undefined); setCopied(true);
        }}>{copied ? t("parent.pairCopied") : t("parent.pairCopy")}</button>
      </div>
    </div>
  );
}

function Pairing({ childId, reload }: { childId: string; reload: () => Promise<void> }) {
  const { t, lang } = useI18n();
  const [label, setLabel] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [issued, setIssued] = useState<Issued | null>(null);
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const r = await api<Issued>("/api/family/pairings", "POST",
      { childId, label: label.trim(), ...(email.trim() ? { email: email.trim(), consent, lang } : {}) });
    if (r.ok) { setIssued(r.data!); setErr(null); setEmail(""); setConsent(false); } else { setIssued(null); setErr(errorText(r.error, t)); }
  }
  return (
    <form className="stack" onSubmit={submit}>
      <h3>{t("parent.pairNew")}</h3>
      <p className="muted"><Rich text={t("parent.devicesText")} /></p>
      <label>{t("parent.deviceName")}<input maxLength={40} value={label} onChange={(e) => setLabel(e.target.value)} /></label>
      <label>{t("parent.pairEmail")}<input type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      {email.trim() && (
        <label className="check">
          <input type="checkbox" checked={consent} required onChange={(e) => setConsent(e.target.checked)} />
          {t("parent.pairConsent")}
        </label>
      )}
      <button className="mint">{email.trim() ? t("parent.pairSend") : t("parent.pairGen")}</button>
      {issued && (
        <div className="stack">
          <p>{t("parent.pairInfo", { min: 60 })} <b className="chip sun">{issued.code}</b>
            {issued.emailed && <> · {t("parent.mailSent")}</>}
            {issued.emailError && <> · {t("parent.mailFailed")} <small className="muted">({issued.emailErrorReason})</small></>}</p>
          <PairShare code={issued.code} />
          <button type="button" className="ghost small" onClick={() => void reload()}>🔄 {t("parent.deviceRefresh")}</button>
        </div>
      )}
      {err && <p className="err">{err}</p>}
    </form>
  );
}

function PinForm({ childId, run }: { childId: string; run: Run }) {
  const { t } = useI18n();
  const [pin, setPin] = useState("");
  return (
    <form className="stack" onSubmit={async (e) => {
      e.preventDefault();
      if (await run(() => api(`/api/family/children/${childId}`, "PATCH", { pin }), "parent.ok.pinSaved")) setPin("");
    }}>
      <p className="muted">{t("parent.pinNote")}</p>
      <label>{t("parent.pinNew")}<input required inputMode="numeric" pattern="\d{4}" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} /></label>
      <button className="sun">{t("parent.pinSave")}</button>
    </form>
  );
}

function PathEditor({ childId, run }: { childId: string; run: Run }) {
  const { t, lang } = useI18n();
  const [subjects, setSubjects] = useState<(MapSubject & { classAt: string | null })[] | null>(null);
  const [active, setActive] = useState(0);
  const url = `/api/family/children/${childId}/path`;
  const load = useCallback(async () => {
    const r = await api<{ subjects: (MapSubject & { classAt: string | null })[] }>(url);
    if (r.ok) setSubjects(r.data!.subjects);
  }, [url]);
  useEffect(() => { void load(); }, [load]);
  if (!subjects) return <p className="muted">{t("common.loading")}</p>;
  if (subjects.length === 0) return <p className="muted">{t("parent.pathNone")}</p>;
  const sub = subjects[Math.min(active, subjects.length - 1)];
  const put = async (body: object) => { if (await run(() => api(url, "PUT", body), "parent.ok.pathSaved")) await load(); };
  return (
    <>
      <p className="muted">{t("parent.pathText")}</p>
      <div className="tabs">{subjects.map((s, i) => (
        <button key={s.subject} type="button" className={`subject ${s === sub ? "on" : ""}`} onClick={() => setActive(i)}>{t(`kid.subject.${s.subject}` as MessageKey)}</button>
      ))}</div>
      <label>{t("parent.classAt")}
        <select value={sub.classAt ?? ""} onChange={(e) => void put({ subject: sub.subject, classAt: e.target.value || null })}>
          <option value="">{t("parent.classNone")}</option>
          {sub.chapters.map((c, i) => (
            <optgroup key={i} label={c.title[lang]}>
              {c.steps.filter((s) => !s.trophy).map((s) => <option key={s.id} value={s.id}>{s.title[lang]}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      {sub.chapters.map((c, i) => (
        <div key={i}>
          <h4>{c.title[lang]}</h4>
          <ul className="path-list">{c.steps.filter((s) => !s.trophy).map((s) => (
            <li key={s.id} className={s.status === "skipped" ? "off" : ""}>
              <span>{s.status === "passed" ? "✅" : s.status === "open" ? "⭐" : s.status === "locked" ? "🔒" : "🚫"} {s.title[lang]}</span>
              <button type="button" className="ghost small" onClick={() => void put({ stepId: s.id, skipped: s.status !== "skipped" })}>
                {s.status === "skipped" ? t("parent.include") : t("parent.exclude")}</button>
            </li>
          ))}</ul>
        </div>
      ))}
    </>
  );
}
