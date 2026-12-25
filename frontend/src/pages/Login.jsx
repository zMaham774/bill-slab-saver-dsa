import { Lock, Mail } from "lucide-react";
import AuthForm from "../components/auth/AuthForm";
import AuthLayout from "../components/auth/AuthLayout";
import { useAuth } from "../context/AuthContext";

const FIELDS = [
  { name: "email", label: "Email", type: "email", icon: Mail, autoComplete: "email", placeholder: "you@example.com" },
  { name: "password", label: "Password", type: "password", icon: Lock, autoComplete: "current-password" },
];

export default function Login() {
  const { logIn } = useAuth();
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see your usage plan."
      switchText="New here?"
      switchLabel="Create an account"
      switchTo="/signup"
    >
      <AuthForm key="login" fields={FIELDS} submitLabel="Log in" busyLabel="Logging in" onSubmit={logIn} />
    </AuthLayout>
  );
}
