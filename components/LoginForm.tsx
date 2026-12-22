"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

type Mode = "sign-in" | "sign-up";

function message(err: unknown): string {
  const e = (err ?? {}) as { message?: string; code?: string; status?: number };
  const hay = `${e.code ?? ""} ${e.message ?? ""}`.toLowerCase();
  if (hay.includes("not verified") || hay.includes("email_not_verified")) return "Email non ancora verificata: apri il link che ti abbiamo inviato.";
  if (hay.includes("invalid") && (hay.includes("password") || hay.includes("email"))) return "Email o password non corretti.";
  if (hay.includes("exist")) return "Esiste già un account con questa email.";
  if (hay.includes("password")) return "Password troppo corta o debole (minimo 8 caratteri).";
  if (e.status === 429) return "Troppi tentativi, riprova tra poco.";
  return "Accesso non riuscito. Riprova.";
}

/** Parent sign-in / sign-up with Neon Auth (email + password, Google). */
export default function LoginForm() {
  const [mode, setMode] = useState<Mode>("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setInfo(null);
    try {
      const callbackURL = `${window.location.origin}/genitore`;
      const res = mode === "sign-in"
        ? await authClient.signIn.email({ email: email.trim(), password })
        : await authClient.signUp.email({ name: name.trim() || email.trim(), email: email.trim(), password, callbackURL });
      if (res?.error) { setError(message(res.error)); return; }
      const session = await authClient.getSession();
      if (session?.data?.user) window.location.assign("/genitore");
      else setInfo("Controlla la tua email: ti abbiamo inviato un link di verifica. Poi torna qui e accedi.");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setError(null);
    try {
      const res = await authClient.signIn.social({ provider: "google", callbackURL: `${window.location.origin}/genitore` });
      const url = (res?.data as { url?: string } | null)?.url;
      if (url) window.location.assign(url);
      else if (res?.error) setError(message(res.error));
    } catch (err) {
      setError(message(err));
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h2>{mode === "sign-in" ? "Accedi" : "Crea l'account genitore"}</h2>
      <button type="button" className="ghost" onClick={google}>🔑 Continua con Google</button>
      <div className="divider">oppure con la tua email</div>
      {mode === "sign-up" && (
        <label>Il tuo nome<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
      )}
      <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      <label>Password (min. 8 caratteri)
        <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === "sign-in" ? "current-password" : "new-password"} />
      </label>
      {error && <p className="notice bad" role="alert">{error}</p>}
      {info && <p className="notice">{info}</p>}
      <button className="sun" disabled={busy}>{busy ? "Attendi…" : mode === "sign-in" ? "Accedi" : "Crea account"}</button>
      <button type="button" className="ghost" onClick={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}>
        {mode === "sign-in" ? "Nuovo? Crea un account" : "Hai già un account? Accedi"}
      </button>
      <p className="muted center">🧒 I bambini non hanno un account: li aggiungi tu dopo l'accesso.</p>
    </form>
  );
}
