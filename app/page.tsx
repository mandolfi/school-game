import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>School Game</h1>
      <p>Studia, guadagna XP, gioca.</p>
      <div className="row">
        <Link className="btn" href="/bambino">Sono un bambino</Link>
        <Link className="btn ghost" href="/genitore">Sono un genitore</Link>
      </div>
    </main>
  );
}
