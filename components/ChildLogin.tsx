"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Brand from "@/components/Brand";
import Mascot from "@/components/Mascot";
import { AVATAR_EMOJI } from "@/lib/avatars";
import { api, errorText } from "@/lib/client-api";

interface Kid { id: string; nickname: string; avatar: string }

/** «Chi studia?»: picker + PIN pad on a device authorised by a parent. */
export default function ChildLogin() {
  const [kids, setKids] = useState<Kid[] | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [sel, setSel] = useState<Kid | null>(null);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const me = await api("/api/child/me");
      if (me.ok) { window.location.assign("/bambino/studia"); return; }
      const r = await api<{ children: Kid[] }>("/api/child/children");
      if (r.ok) setKids(r.data!.children); else setBlocked(true);
    })();
  }, []);

  async function press(d: string) {
    if (!sel) return;
    const next = (pin + d).slice(0, 4);
    setPin(next); setErr(null);
    if (next.length === 4) {
      const r = await api("/api/child/login", "POST", { childId: sel.id, pin: next });
      if (r.ok) window.location.assign("/bambino/studia");
      else { setErr(errorText(r.error)); setPin(""); }
    }
  }

  if (blocked) {
    return (
      <div className="center">
        <Brand />
        <Mascot mood="think" size={130} />
        <h1>Dispositivo non autorizzato</h1>
        <p className="muted">Chiedi a un genitore di aprire la sua area e premere «Autorizza questo dispositivo».</p>
        <Link className="btn ghost" href="/genitore">👪 Area genitori</Link>
      </div>
    );
  }
  if (!kids) return <div className="center"><Mascot mood="think" size={110} /><p className="muted">Caricamento…</p></div>;
  if (!sel) {
    return (
      <>
        <Brand />
        <div className="center"><Mascot mood="cheer" size={120} /><h1>Chi studia oggi?</h1></div>
        {kids.length === 0 && <p className="card center">Nessun profilo: un genitore deve aggiungere un bambino.</p>}
        <div className="pick">
          {kids.map((k) => (
            <button key={k.id} onClick={() => setSel(k)}>
              <span className="avatar">{AVATAR_EMOJI[k.avatar]}</span>{k.nickname}
            </button>
          ))}
        </div>
      </>
    );
  }
  return (
    <div className="pin-wrap center">
      <Brand />
      <span className="avatar">{AVATAR_EMOJI[sel.avatar]}</span>
      <h1>Ciao {sel.nickname}!</h1>
      <p className="muted">Inserisci il tuo PIN segreto</p>
      <div className="dots" role="img" aria-label={`${pin.length} cifre su 4`}>
        {[0, 1, 2, 3].map((i) => <i key={i} className={i < pin.length ? "on" : ""} />)}
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="pad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => <button key={d} onClick={() => press(d)}>{d}</button>)}
        <button className="ghost" onClick={() => { setSel(null); setPin(""); setErr(null); }}>←</button>
        <button onClick={() => press("0")}>0</button>
        <button className="ghost" onClick={() => setPin(pin.slice(0, -1))}>⌫</button>
      </div>
    </div>
  );
}
