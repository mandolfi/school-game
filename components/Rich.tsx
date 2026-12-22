import { Fragment, type ReactNode } from "react";

/** Rende i soli tag <em> e <b> dei testi tradotti, senza innerHTML. */
export default function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /<(em|b)>(.*?)<\/\1>/g;
  let last = 0; let m: RegExpExecArray | null; let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(m[1] === "em" ? <em key={i++}>{m[2]}</em> : <b key={i++}>{m[2]}</b>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out.map((n, k) => <Fragment key={k}>{n}</Fragment>)}</>;
}
