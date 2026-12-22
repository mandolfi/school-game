import Brand from "@/components/Brand";
import LoginForm from "@/components/LoginForm";
import Mascot from "@/components/Mascot";

export default function LoginPage() {
  return (
    <main>
      <Brand />
      <div className="auth">
        <div className="auth-head">
          <Mascot mood="happy" size={100} />
          <h1>Accesso genitori</h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
