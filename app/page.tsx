import Link from "next/link";
import Brand from "@/components/Brand";
import Mascot from "@/components/Mascot";

const STEPS = [
  { icon: "📚", title: "Studia", text: "Esercizi brevi e divertenti, a misura di classe." },
  { icon: "⚡", title: "Guadagna XP", text: "Ogni risposta giusta riempie la barra e fa salire di livello." },
  { icon: "🎮", title: "Gioca", text: "Gli XP diventano tempo di gioco e premi scelti dai genitori." },
];

export default function Home() {
  return (
    <main>
      <Brand />
      <section className="hero">
        <Mascot mood="cheer" size={170} />
        <h1>Studia, guadagna <em>XP</em>, gioca!</h1>
        <p className="lead">Con Gufo imparare diventa un gioco. Più studi, più tempo di gioco sblocchi.</p>
        <div className="cta">
          <Link className="btn sun big" href="/bambino">🚀 Sono un bambino</Link>
          <Link className="btn ghost" href="/genitore">👪 Sono un genitore</Link>
        </div>
      </section>
      <section className="steps" aria-label="Come funziona">
        {STEPS.map((s, i) => (
          <div className="step" key={s.title}>
            <span className="big" aria-hidden>{s.icon}</span>
            <b>{i + 1}. {s.title}</b>
            <span className="t">{s.text}</span>
          </div>
        ))}
      </section>
      <p className="trust">🔒 Niente pubblicità, nessun dato personale dei bambini: solo soprannome e risultati. I genitori decidono le regole.</p>
    </main>
  );
}
