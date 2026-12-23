import type { Pic } from "@/lib/math5/exercise-types";

/** Immagini grandi per i più piccoli: emoji da contare, in righe da 5 (10 = due righe). */
function Dots({ emoji, n, crossed = 0 }: { emoji: string; n: number; crossed?: number }) {
  return (
    <span className="dots" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={`dot ${i >= n - crossed ? "gone" : ""} ${i % 5 === 4 ? "gap" : ""}`}>{emoji}</span>
      ))}
    </span>
  );
}

export default function PicView({ pic }: { pic: Pic }) {
  if (pic.kind === "count") return <div className="pic"><Dots emoji={pic.emoji} n={pic.n} /></div>;
  if (pic.kind === "big") return <div className={`pic ${pic.text.length > 28 ? "read-text" : "big-text"}`} aria-hidden>{pic.text}</div>;
  return (
    <div className="pic sum" aria-hidden>
      {pic.op === "+" ? (
        <>
          <Dots emoji={pic.emoji} n={pic.a} />
          <span className="op">+</span>
          <Dots emoji={pic.emoji} n={pic.b} />
        </>
      ) : (
        <>
          <Dots emoji={pic.emoji} n={pic.a} crossed={pic.b} />
          <span className="op">−</span>
          <span className="big-text">{pic.b}</span>
        </>
      )}
      <span className="op">=</span>
      <span className="big-text">❓</span>
    </div>
  );
}
