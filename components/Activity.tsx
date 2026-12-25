"use client";

// Attività interattive: il bambino costruisce la risposta, `onDone` la manda a chi corregge.
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useI18n } from "@/components/I18nProvider";
import { SEP } from "@/lib/activities/check";
import type { GenExercise, Interaction } from "@/lib/math5/exercise-types";

type Ix<K extends Interaction["kind"]> = Extract<Interaction, { kind: K }>;
interface P<K extends Interaction["kind"]> { ix: Ix<K>; disabled: boolean; onDone: (response: string) => void }

export default function Activity({ ex, disabled, onDone }: { ex: GenExercise; disabled: boolean; onDone: (response: string) => void }) {
  const ix = ex.interaction!;
  const p = { disabled, onDone };
  switch (ix.kind) {
    case "order": return <Order ix={ix} {...p} />;
    case "match": return <Match ix={ix} {...p} />;
    case "line": return <Line ix={ix} {...p} />;
    case "table": return <Table ix={ix} {...p} />;
    case "fill": return <Fill ix={ix} {...p} />;
    case "clock": return <Clock ix={ix} {...p} />;
    case "compose": return <Compose ix={ix} {...p} />;
    case "memory": return <Memory ix={ix} {...p} />;
    case "grid": return <Grid ix={ix} {...p} />;
    case "trace": return <Trace ix={ix} {...p} />;
  }
}

function Done({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  const { t } = useI18n();
  return <button type="button" className="mint act-done" disabled={disabled} onClick={onClick}>✓ {t("kid.done")}</button>;
}

function Order({ ix, disabled, onDone }: P<"order">) {
  const { lang } = useI18n();
  const [picked, setPicked] = useState<string[]>([]);
  const label = (id: string) => ix.items.find((i) => i.id === id)!.label[lang];
  return (
    <div className="act">
      <div className="act-row slots">{picked.map((id) => (
        <button key={id} type="button" className="chip-btn on" disabled={disabled} onClick={() => setPicked(picked.filter((x) => x !== id))}>{label(id)}</button>
      ))}{picked.length === 0 && <span className="muted">…</span>}</div>
      <div className="act-row">{ix.items.filter((i) => !picked.includes(i.id)).map((i) => (
        <button key={i.id} type="button" className="chip-btn" disabled={disabled} onClick={() => setPicked([...picked, i.id])}>{i.label[lang]}</button>
      ))}</div>
      <Done disabled={disabled || picked.length !== ix.items.length} onClick={() => onDone(picked.join(SEP))} />
    </div>
  );
}

function Match({ ix, disabled, onDone }: P<"match">) {
  const { lang } = useI18n();
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [sel, setSel] = useState<string | null>(null);
  const leftOfRight = (r: string) => Object.keys(pairs).find((l) => pairs[l] === r);
  const num = (l: string | undefined) => (l === undefined ? "" : `c${ix.left.findIndex((x) => x.id === l) % 6}`);
  function tapLeft(id: string) {
    if (pairs[id]) { const next = { ...pairs }; delete next[id]; setPairs(next); }
    setSel(id);
  }
  function tapRight(id: string) {
    if (!sel) return;
    const next = { ...pairs };
    const old = leftOfRight(id);
    if (old) delete next[old];
    next[sel] = id;
    setPairs(next);
    setSel(null);
  }
  return (
    <div className="act">
      <div className="match">
        <div>{ix.left.map((l) => <button key={l.id} type="button" disabled={disabled} className={`chip-btn ${pairs[l.id] ? num(l.id) : ""} ${sel === l.id ? "sel" : ""}`} onClick={() => tapLeft(l.id)}>{l.label[lang]}</button>)}</div>
        <div>{ix.right.map((r) => <button key={r.id} type="button" disabled={disabled} className={`chip-btn ${num(leftOfRight(r.id))}`} onClick={() => tapRight(r.id)}>{r.label[lang]}</button>)}</div>
      </div>
      <Done disabled={disabled || Object.keys(pairs).length !== ix.left.length} onClick={() => onDone(Object.entries(pairs).map(([l, r]) => `${l}=${r}`).join(SEP))} />
    </div>
  );
}

function Line({ ix, disabled, onDone }: P<"line">) {
  const [v, setV] = useState<number | null>(null);
  const n = Math.round((ix.max - ix.min) / ix.step);
  const values = Array.from({ length: n + 1 }, (_, i) => ix.min + i * ix.step);
  // si scrivono solo gli estremi, lo zero e le decine: il resto va contato
  const every = n <= 10 ? 5 : 10;
  const show = (x: number) => x === ix.min || x === ix.max || x === 0 || x % (every * ix.step) === 0;
  return (
    <div className="act">
      <div className="nline">
        {values.map((x) => (
          <button key={x} type="button" disabled={disabled} className={`tick ${v === x ? "on" : ""}`} aria-label={String(x)} onClick={() => setV(x)}>
            <i />{<span>{show(x) ? x : "\u00a0"}</span>}
          </button>
        ))}
      </div>
      <input type="range" min={ix.min} max={ix.max} step={ix.step} value={v ?? ix.min} disabled={disabled} onChange={(e) => setV(Number(e.target.value))} aria-label="↔" />
      <Done disabled={disabled || v === null} onClick={() => onDone(String(v))} />
    </div>
  );
}

function Table({ ix, disabled, onDone }: P<"table">) {
  const { lang } = useI18n();
  const [vals, setVals] = useState<string[]>(ix.blanks.map(() => ""));
  const set = (i: number, s: string) => setVals(vals.map((v, k) => (k === i ? s : v)));
  return (
    <div className="act">
      <table className="act-table">
        <thead><tr>{ix.columns.map((c, i) => <th key={i}>{c[lang]}</th>)}</tr></thead>
        <tbody>{ix.rows.map((row, r) => (
          <tr key={r}>{row.map((cell, c) => {
            const i = ix.blanks.findIndex((b) => b.row === r && b.col === c);
            return <td key={c}>{cell ?? <input inputMode="decimal" value={vals[i]} disabled={disabled} onChange={(e) => set(i, e.target.value)} aria-label={ix.columns[c][lang]} />}</td>;
          })}</tr>
        ))}</tbody>
      </table>
      <Done disabled={disabled || vals.some((v) => !v.trim())} onClick={() => onDone(vals.join(SEP))} />
    </div>
  );
}

function Fill({ ix, disabled, onDone }: P<"fill">) {
  const { lang } = useI18n();
  const [vals, setVals] = useState<string[]>(ix.blanks.map(() => ""));
  const [sel, setSel] = useState(0);
  function put(word: string) {
    const next = vals.map((v, k) => (k === sel ? word : v));
    setVals(next);
    const empty = next.findIndex((v) => !v);
    if (empty >= 0) setSel(empty);
  }
  return (
    <div className="act">
      <table className="act-table">
        <thead><tr>{ix.columns.map((c, i) => <th key={i}>{c[lang]}</th>)}</tr></thead>
        <tbody>{ix.rows.map((row, r) => (
          <tr key={r}>{row.map((cell, c) => {
            const i = ix.blanks.findIndex((b) => b.row === r && b.col === c);
            return <td key={c}>{cell ?? <button type="button" disabled={disabled} className={`chip-btn slot ${sel === i ? "sel" : ""}`} onClick={() => setSel(i)}>{vals[i] || "…"}</button>}</td>;
          })}</tr>
        ))}</tbody>
      </table>
      <div className="act-row">{ix.bank.map((w) => <button key={w} type="button" className="chip-btn" disabled={disabled} onClick={() => put(w)}>{w}</button>)}</div>
      <Done disabled={disabled || vals.some((v) => !v)} onClick={() => onDone(vals.join(SEP))} />
    </div>
  );
}

function Clock({ ix, disabled, onDone }: P<"clock">) {
  // si parte da un'ora diversa da quella chiesta
  const [h, setH] = useState(ix.h === 12 ? 3 : 12);
  const [m, setM] = useState(0);
  const pos = (deg: number, r: number) => ({ x: 100 + r * Math.sin((deg * Math.PI) / 180), y: 100 - r * Math.cos((deg * Math.PI) / 180) });
  const hour = pos((h % 12) * 30 + m / 2, 45), minute = pos(m * 6, 68);
  return (
    <div className="act">
      <svg viewBox="0 0 200 200" className="clock-face">
        <circle cx="100" cy="100" r="96" fill="#fff" stroke="#6c4cf1" strokeWidth="6" />
        {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
          <g key={n} onClick={() => !disabled && setH(n)} style={{ cursor: "pointer" }}>
            <circle {...{ cx: pos(n * 30, 80).x, cy: pos(n * 30, 80).y }} r="13" fill={h === n ? "#ece7ff" : "transparent"} />
            <text x={pos(n * 30, 80).x} y={pos(n * 30, 80).y + 6} textAnchor="middle" fontSize="17" fontWeight="800">{n}</text>
          </g>
        ))}
        <line x1="100" y1="100" x2={minute.x} y2={minute.y} stroke="#6c4cf1" strokeWidth="5" strokeLinecap="round" />
        <line x1="100" y1="100" x2={hour.x} y2={hour.y} stroke="#1d1646" strokeWidth="8" strokeLinecap="round" />
        <circle cx="100" cy="100" r="7" fill="#1d1646" />
      </svg>
      <div className="act-row">
        {Array.from({ length: 60 / ix.step }, (_, i) => i * ix.step).map((x) => (
          <button key={x} type="button" disabled={disabled} className={`chip-btn ${m === x ? "on" : ""}`} onClick={() => setM(x)}>:{String(x).padStart(2, "0")}</button>
        ))}
      </div>
      <Done disabled={disabled} onClick={() => onDone(`${h}:${m}`)} />
    </div>
  );
}

function Compose({ ix, disabled, onDone }: P<"compose">) {
  const [used, setUsed] = useState<number[]>([]);
  const toggle = (i: number) => setUsed(used.includes(i) ? used.filter((x) => x !== i) : [...used, i]);
  return (
    <div className="act">
      <div className="act-row">{ix.tokens.map((tk, i) => (
        <button key={i} type="button" disabled={disabled} className={`token ${ix.unit ? "coin" : ""} ${used.includes(i) ? "on" : ""}`} aria-pressed={used.includes(i)} onClick={() => toggle(i)}>{tk.label}</button>
      ))}</div>
      <Done disabled={disabled || used.length === 0} onClick={() => onDone(used.join(SEP))} />
    </div>
  );
}

function Memory({ ix, disabled, onDone }: P<"memory">) {
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<[number, number][]>([]);
  const done = new Set(found.flat());
  function flip(i: number) {
    if (disabled || open.length === 2 || open.includes(i) || done.has(i)) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    const [a, b] = next;
    if (ix.cards[a].pair === ix.cards[b].pair) {
      const all: [number, number][] = [...found, [a, b]];
      setFound(all);
      setOpen([]);
      if (all.length === ix.cards.length / 2) onDone(all.map((p) => p.join("=")).join(SEP));
    } else setTimeout(() => setOpen([]), 1100);
  }
  return (
    <div className="act memory">
      {ix.cards.map((c, i) => {
        const up = open.includes(i) || done.has(i);
        return <button key={i} type="button" className={`card-m ${up ? "up" : ""} ${done.has(i) ? "found" : ""}`} onClick={() => flip(i)}>{up ? c.face : "🦉"}</button>;
      })}
    </div>
  );
}

function Grid({ ix, disabled, onDone }: P<"grid">) {
  const [p, setP] = useState<[number, number] | null>(null);
  const S = 30, W = S * ix.max + 40;
  const xs = (x: number) => 25 + x * S, ys = (y: number) => W - 25 - y * S;
  const all = Array.from({ length: ix.max + 1 }, (_, i) => i);
  return (
    <div className="act">
      <svg viewBox={`0 0 ${W} ${W}`} className="coord">
        {all.map((i) => (
          <g key={i} stroke="#d8d3f3">
            <line x1={xs(i)} y1={ys(0)} x2={xs(i)} y2={ys(ix.max)} />
            <line x1={xs(0)} y1={ys(i)} x2={xs(ix.max)} y2={ys(i)} />
            <text x={xs(i)} y={ys(0) + 17} textAnchor="middle" fontSize="11" stroke="none">{i}</text>
            {i > 0 && <text x={xs(0) - 12} y={ys(i) + 4} textAnchor="middle" fontSize="11" stroke="none">{i}</text>}
          </g>
        ))}
        <line x1={xs(0)} y1={ys(0)} x2={xs(ix.max)} y2={ys(0)} stroke="#1d1646" strokeWidth="2" />
        <line x1={xs(0)} y1={ys(0)} x2={xs(0)} y2={ys(ix.max)} stroke="#1d1646" strokeWidth="2" />
        {all.flatMap((x) => all.map((y) => (
          <circle key={`${x}-${y}`} cx={xs(x)} cy={ys(y)} r={S / 2} fill="transparent" onClick={() => !disabled && setP([x, y])} />
        )))}
        {p && <circle cx={xs(p[0])} cy={ys(p[1])} r="8" fill="#ff6b6b" />}
      </svg>
      <Done disabled={disabled || !p} onClick={() => onDone(`${p![0]}:${p![1]}`)} />
    </div>
  );
}

const SIZE = 300;
/** Disegna la lettera al centro di una tela; `fat` allarga il contorno (margine di tolleranza). */
function drawGlyph(ctx: CanvasRenderingContext2D, glyph: string, color: string, fat = 0) {
  ctx.font = `700 240px ui-rounded, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(glyph, SIZE / 2, SIZE / 2 + 12);
  if (fat) { ctx.strokeStyle = color; ctx.lineWidth = fat; ctx.lineJoin = "round"; ctx.strokeText(glyph, SIZE / 2, SIZE / 2 + 12); }
}
const layer = () => { const c = document.createElement("canvas"); c.width = c.height = SIZE; return c.getContext("2d", { willReadFrequently: true })!; };

function Trace({ ix, disabled, onDone }: P<"trace">) {
  const { t } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<CanvasRenderingContext2D | null>(null);
  const last = useRef<[number, number] | null>(null);
  const [drawn, setDrawn] = useState(false);

  function reset() {
    const ctx = canvas.current!.getContext("2d")!;
    ctx.clearRect(0, 0, SIZE, SIZE);
    drawGlyph(ctx, ix.glyph, "#d9d4f5");
    strokes.current = layer();
    setDrawn(false);
  }
  useEffect(reset, [ix]);

  const at = (e: PointerEvent): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    return [((e.clientX - r.left) * SIZE) / r.width, ((e.clientY - r.top) * SIZE) / r.height];
  };
  function line(from: [number, number], to: [number, number]) {
    for (const ctx of [canvas.current!.getContext("2d")!, strokes.current!]) {
      ctx.strokeStyle = "#6c4cf1"; ctx.lineWidth = 26; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(...from); ctx.lineTo(...to); ctx.stroke();
    }
    setDrawn(true);
  }
  function check() {
    const glyph = layer(), fat = layer();
    drawGlyph(glyph, ix.glyph, "#000");
    drawGlyph(fat, ix.glyph, "#000", 40);
    const px = (c: CanvasRenderingContext2D) => c.getImageData(0, 0, SIZE, SIZE).data;
    const g = px(glyph), f = px(fat), s = px(strokes.current!);
    let gn = 0, hit = 0, sn = 0, out = 0;
    for (let i = 3; i < g.length; i += 4) {
      if (g[i] > 128) { gn++; if (s[i] > 128) hit++; }
      if (s[i] > 128) { sn++; if (f[i] <= 128) out++; }
    }
    onDone([Math.round((100 * hit) / Math.max(1, gn)), Math.round((100 * out) / Math.max(1, sn))].join(SEP));
  }
  return (
    <div className="act">
      <canvas ref={canvas} width={SIZE} height={SIZE} className="trace"
        onPointerDown={(e) => { if (disabled) return; e.currentTarget.setPointerCapture(e.pointerId); last.current = at(e); line(last.current, last.current); }}
        onPointerMove={(e) => { if (disabled || !last.current) return; const p = at(e); line(last.current, p); last.current = p; }}
        onPointerUp={() => { last.current = null; }} onPointerCancel={() => { last.current = null; }} />
      <div className="act-row">
        <button type="button" className="ghost" disabled={disabled} onClick={reset}>🧽 {t("kid.erase")}</button>
        <Done disabled={disabled || !drawn} onClick={check} />
      </div>
    </div>
  );
}
