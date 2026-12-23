import Link from "next/link";
import Brand from "@/components/Brand";
import Mascot from "@/components/Mascot";
import Rich from "@/components/Rich";
import { getT } from "@/lib/i18n/server";

const STEPS = [
  { icon: "📚", key: "home.step1" },
  { icon: "⚡", key: "home.step2" },
  { icon: "🎮", key: "home.step3" },
] as const;

export default async function Home() {
  const { t } = await getT();
  return (
    <main>
      <Brand />
      <section className="hero">
        <Mascot mood="cheer" size={170} />
        <h1><Rich text={t("home.title")} /></h1>
        <p className="lead">{t("home.lead")}</p>
        <div className="cta">
          <Link className="btn sun big" href="/bambino">🚀 {t("home.kid")}</Link>
          <Link className="btn ghost" href="/genitore">👪 {t("home.parent")}</Link>
        </div>
      </section>
      <section className="steps" aria-label={t("home.steps.aria")}>
        {STEPS.map((s, i) => (
          <div className="step" key={s.key}>
            <span className="big" aria-hidden>{s.icon}</span>
            <b>{i + 1}. {t(`${s.key}.title`)}</b>
            <span className="t">{t(`${s.key}.text`)}</span>
          </div>
        ))}
      </section>
      <p className="trust">🔒 {t("home.trust")}</p>
    </main>
  );
}
