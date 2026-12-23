"use client";

import { useEffect, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";
import Brand from "@/components/Brand";
import Mascot from "@/components/Mascot";
import { useI18n } from "@/components/I18nProvider";
import { api, errorText } from "@/lib/client-api";

/**
 * Child device: enter the one-time code from the parent's phone (or arrive via the e-mailed link,
 * where the code is in the URL fragment). The device receives ONLY a child-device cookie, and any
 * parent session left in this browser is signed out.
 */
export default function PairDevice() {
  const { t } = useI18n();
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const m = /(?:^|[#&])code=([^&]+)/.exec(window.location.hash);
    if (m) {
      setCode(decodeURIComponent(m[1]));
      history.replaceState(null, "", window.location.pathname); // never leave the code in the address bar
    }
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const r = await api("/api/child/pair", "POST", { code });
    if (!r.ok) { setBusy(false); setErr(errorText(r.error, t)); return; }
    await authClient.signOut().catch(() => undefined); // no parent session may stay on a child device
    window.location.assign("/bambino");
  }

  return (
    <form className="center stack" onSubmit={submit}>
      <Brand />
      <Mascot mood="cheer" size={120} />
      <h1>{t("pair.title")}</h1>
      <p className="muted">{t("pair.text")}</p>
      <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX" autoComplete="off"
        autoCapitalize="characters" required aria-label={t("pair.code")} />
      {err && <p className="err" role="alert">{err}</p>}
      <button className="sun" disabled={busy}>{busy ? t("common.wait") : t("pair.go")}</button>
    </form>
  );
}
