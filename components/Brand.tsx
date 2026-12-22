import Link from "next/link";

export default function Brand({ right }: { right?: React.ReactNode }) {
  return (
    <header className="topbar">
      <Link href="/" className="brand" aria-label="School Game, home">
        <span className="brand-logo" aria-hidden>🎓</span>
        <span>School<b>Game</b></span>
      </Link>
      {right}
    </header>
  );
}
