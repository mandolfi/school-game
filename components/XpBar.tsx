/** Barra XP «gonfiabile»: valore 0–100, etichette opzionali. */
export default function XpBar({ pct, label, tone = "xp", big = false }: { pct: number; label?: string; tone?: "xp" | "goal" | "ok"; big?: boolean }) {
  const p = Math.max(0, Math.min(100, pct));
  return (
    <div className={`xpbar ${tone} ${big ? "big" : ""}`} role="progressbar" aria-valuenow={Math.round(p)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="xpbar-fill" style={{ width: `${p}%`, minWidth: p > 0 ? 10 : 0 }}>{p >= 12 && <i aria-hidden>⚡</i>}</div>
    </div>
  );
}
