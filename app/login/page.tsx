import Brand from "@/components/Brand";
import LoginForm from "@/components/LoginForm";
import Mascot from "@/components/Mascot";
import { getT } from "@/lib/i18n/server";

export default async function LoginPage() {
  const { t } = await getT();
  return (
    <main>
      <Brand />
      <div className="auth">
        <div className="auth-head">
          <Mascot mood="happy" size={100} />
          <h1>{t("login.parentTitle")}</h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
