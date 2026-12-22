"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";
import { AVATAR_EMOJI, AVATAR_KEYS } from "@/lib/avatars";
import { api, errorText } from "@/lib/client-api";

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
  const [fam, setFam] = useState<Family | null | undefined>(undefined);
  const [dash, setDash] = useState<ChildDash[]>([]);
  const [rule, setRule] = useState<Rule | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const action = useAction();

  const load = useCallback(async () => {
    const f = await api<{ family: Family | null }>("/api/family");
    if (f.status === 401) { window.location.assign("/login"); return; }
    if (!f.ok) { setFatal(errorText(f.error)); return; }
    setFam(f.data!.family);
    if (f.data!.family) {
      const [d, r] = await Promise.all([
        api<{ children: ChildDash[] }>("/api/family/dashboard"),
        api<{ rule: Rule }>("/api/family/rule"),
      ]);
      if (d.ok) setDash(d.data!.children);
      if (r.ok) setRule(r.data!.rule);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function run(p: Promise<{ ok: boolean; error: string | null }>, okText: string) {
    const r = await p;
    action.set({ text: r.ok ? okText : errorText(r.error), ok: r.ok });
    if (r.ok) await load();
    return r.ok;
  }

  if (fatal) return <p className="err">{fatal}</p>;
  if (fam === undefined) return <p className="muted">Caricamento…</p>;
  if (!fam) return <Onboarding onDone={load} />;

  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h1>{fam.family.name}</h1>
        <button className="ghost" onClick={async () => { await authClient.signOut(); window.location.assign("/"); }}>Esci</button>
      </div>
      {action.msg && <p className={action.msg.ok ? "good" : "err"} role="status">{action.msg.text}</p>}

      {dash.length === 0 && <div className="card"><p>Nessun bambino ancora: aggiungine uno qui sotto.</p></div>}
      {dash.map((d) => <ChildCard key={d.child.id} d={d} onDeliver={(id) =>
        run(api(`/api/family/goals/${id}`, "PATCH", { action: "deliver" }), "Premio segnato come consegnato.")}
        onRemove={(id) => run(api(`/api/family/goals/${id}`, "DELETE"), "Obiettivo rimosso.")} />)}

      <AddGoal kids={dash.map((d) => d.child)} onAdd={(b) => run(api("/api/family/goals", "POST", b), "Obiettivo creato.")} />
      <AddChild onAdd={(b) => run(api("/api/family/children", "POST", b), "Bambino aggiunto.")} />
      <Devices onAuthorize={() => run(api("/api/family/devices", "POST", { label: navigator.userAgent.slice(0, 40) }),
        "Questo dispositivo ora può essere usato dai bambini (/bambino).")} />
      <Invite />
      {rule && <RuleEditor rule={rule} onSave={(r) => run(api("/api/family/rule", "PUT", r), "Regola salvata.")} />}
    </>
  );
}

function Onboarding({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  async function create(e: FormEvent) {
    e.preventDefault();
    const r = await api("/api/family", "POST", { name });
    if (r.ok) onDone(); else setErr(errorText(r.error));
  }
  async function join(e: FormEvent) {
    e.preventDefault();
    const r = await api("/api/family/join", "POST", { code });
    if (r.ok) onDone(); else setErr(errorText(r.error));
  }
  return (
    <>
      <h1>Benvenuto</h1>
      <form className="card row" onSubmit={create}>
        <h2 style={{ width: "100%" }}>Crea la tua famiglia</h2>
        <input placeholder="Nome famiglia" required value={name} onChange={(e) => setName(e.target.value)} />
        <button>Crea</button>
      </form>
      <form className="card row" onSubmit={join}>
        <h2 style={{ width: "100%" }}>Oppure entra con un codice invito</h2>
        <input placeholder="XXXX-XXXX" required value={code} onChange={(e) => setCode(e.target.value)} />
        <button>Entra</button>
      </form>
      {err && <p className="err">{err}</p>}
    </>
  );
}

function ChildCard({ d, onDeliver, onRemove }: { d: ChildDash; onDeliver: (id: string) => void; onRemove: (id: string) => void }) {
  const pct = Math.min(100, (d.today.xp / Math.max(1, d.today.xp + d.today.xpToThreshold)) * 100);
  return (
    <section className="card">
      <h2><span className="avatar">{AVATAR_EMOJI[d.child.avatar]}</span> {d.child.nickname} · {d.child.grade}ª classe</h2>
      <div className="bar" aria-label="XP di oggi"><div style={{ width: `${pct}%` }} /></div>
      <p className="muted">Oggi: {fmt(d.today.xp)} XP → {d.today.playMinutes} min di gioco sbloccati
        {d.today.xpToThreshold > 0 ? ` (mancano ${fmt(d.today.xpToThreshold)} XP al pacchetto base)` : " (pacchetto base raggiunto)"}</p>
      <div className="grid">
        <div className="stat"><b>{min(d.today.activeSeconds)} min</b>studio oggi</div>
        <div className="stat"><b>{fmt(d.weekXp)}</b>XP settimana</div>
        <div className="stat"><b>{min(d.weekActiveSeconds)} min</b>studio settimana</div>
        <div className="stat"><b>{fmt(d.totalXp)}</b>XP totali</div>
        <div className="stat"><b>{d.correctRate === null ? "–" : `${Math.round(d.correctRate * 100)}%`}</b>risposte giuste</div>
      </div>
      <h3>Argomenti deboli (30 giorni)</h3>
      {d.weakTopics.length === 0 ? <p className="muted">Nessun errore registrato.</p> : (
        <ul>{d.weakTopics.map((w) => <li key={w.exerciseType}>{w.exerciseType}: {w.errors} errori su {w.attempts}</li>)}</ul>
      )}
      <h3>Obiettivi</h3>
      {d.goals.length === 0 ? <p className="muted">Nessun obiettivo.</p> : d.goals.map((g) => (
        <div key={g.id} style={{ marginBottom: ".6rem" }}>
          <div>{g.label} → <b>{g.reward}</b> ({g.period === "week" ? "settimana" : "totale"}: {fmt(g.xp)}/{g.targetXp} XP)</div>
          <div className="bar"><div style={{ width: `${Math.min(100, (g.xp / g.targetXp) * 100)}%` }} /></div>
          <div className="row">
            {g.achieved && !g.deliveredAt && <button onClick={() => onDeliver(g.id)}>Segna come consegnato</button>}
            {g.deliveredAt && <span className="good">Consegnato</span>}
            <button className="ghost" onClick={() => onRemove(g.id)}>Rimuovi</button>
          </div>
        </div>
      ))}
    </section>
  );
}

function AddChild({ onAdd }: { onAdd: (b: object) => Promise<boolean> }) {
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState("fox");
  const [grade, setGrade] = useState(5);
  const [pin, setPin] = useState("");
  const [consent, setConsent] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (await onAdd({ nickname, avatar, grade, pin })) { setNickname(""); setPin(""); setConsent(false); }
  }
  return (
    <form className="card row" onSubmit={submit}>
      <h2 style={{ width: "100%" }}>Aggiungi un bambino</h2>
      <label>Soprannome<input required maxLength={20} value={nickname} onChange={(e) => setNickname(e.target.value)} /></label>
      <label>Avatar<select value={avatar} onChange={(e) => setAvatar(e.target.value)}>
        {AVATAR_KEYS.map((k) => <option key={k} value={k}>{AVATAR_EMOJI[k]} {k}</option>)}</select></label>
      <label>Classe<input type="number" min={1} max={13} value={grade} onChange={(e) => setGrade(Number(e.target.value))} /></label>
      <label>PIN (4 cifre)<input required inputMode="numeric" pattern="\d{4}" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} /></label>
      <label style={{ display: "flex", gap: ".5rem", alignItems: "center", width: "100%" }}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
        Sono il genitore e acconsento a creare il profilo (solo soprannome, classe, avatar e risultati).
      </label>
      <button disabled={!consent}>Aggiungi</button>
    </form>
  );
}

function AddGoal({ kids, onAdd }: { kids: { id: string; nickname: string }[]; onAdd: (b: object) => Promise<boolean> }) {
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
    <form className="card row" onSubmit={submit}>
      <h2 style={{ width: "100%" }}>Nuovo obiettivo</h2>
      <label>Per<select value={childId} onChange={(e) => setChildId(e.target.value)}>
        <option value="">Tutti i bambini</option>{kids.map((k) => <option key={k.id} value={k.id}>{k.nickname}</option>)}</select></label>
      <label>Obiettivo<input required maxLength={60} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="1.000 XP" /></label>
      <label>XP<input type="number" min={1} value={targetXp} onChange={(e) => setTargetXp(Number(e.target.value))} /></label>
      <label>Periodo<select value={period} onChange={(e) => setPeriod(e.target.value)}>
        <option value="total">Totale</option><option value="week">Settimana</option></select></label>
      <label>Premio<input required maxLength={60} value={reward} onChange={(e) => setReward(e.target.value)} placeholder="Un giocattolo" /></label>
      <button>Crea</button>
    </form>
  );
}

function Devices({ onAuthorize }: { onAuthorize: () => void }) {
  return (
    <section className="card">
      <h2>Dispositivo dei bambini</h2>
      <p className="muted">Autorizza questo browser: i bambini potranno scegliere il loro profilo e inserire il PIN su <b>/bambino</b>.</p>
      <button onClick={onAuthorize}>Autorizza questo dispositivo</button>
    </section>
  );
}

function Invite() {
  const [code, setCode] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  return (
    <section className="card">
      <h2>Invita l'altro genitore</h2>
      <button onClick={async () => {
        const r = await api<{ code: string }>("/api/family/invites", "POST");
        if (r.ok) { setCode(r.data!.code); setErr(null); } else setErr(errorText(r.error));
      }}>Genera codice</button>
      {code && <p>Codice (valido 48 ore, monouso): <b>{code}</b></p>}
      {err && <p className="err">{err}</p>}
    </section>
  );
}

function RuleEditor({ rule, onSave }: { rule: Rule; onSave: (r: Rule) => void }) {
  const [r, setR] = useState(rule);
  const num = (k: keyof Rule) => (e: React.ChangeEvent<HTMLInputElement>) => setR({ ...r, [k]: Number(e.target.value) });
  return (
    <form className="card row" onSubmit={(e) => { e.preventDefault(); onSave(r); }}>
      <h2 style={{ width: "100%" }}>Regola giornaliera</h2>
      <label>XP per il pacchetto base<input type="number" min={1} value={r.thresholdXp} onChange={num("thresholdXp")} /></label>
      <label>Minuti di gioco del pacchetto<input type="number" min={0} value={r.basePlayMin} onChange={num("basePlayMin")} /></label>
      <label>Minuti per XP extra<input type="number" min={0} step="0.5" value={r.perXpPlayMin} onChange={num("perXpPlayMin")} /></label>
      <label>Tetto XP al giorno<input type="number" min={1} value={r.dailyXpCap} onChange={num("dailyXpCap")} /></label>
      <label style={{ display: "flex", gap: ".5rem", alignItems: "center" }}>
        <input type="checkbox" checked={r.proportionalBelow} onChange={(e) => setR({ ...r, proportionalBelow: e.target.checked })} />
        Gioco proporzionale sotto la soglia
      </label>
      <p className="muted" style={{ width: "100%" }}>1 XP ≈ 1 minuto di studio. Il credito scade a fine giornata. Valori provvisori.</p>
      <button>Salva</button>
    </form>
  );
}
