import { Lock, Mail, User } from "lucide-react";
import AuthForm from "../components/auth/AuthForm";
import AuthLayout from "../components/auth/AuthLayout";
import { useAuth } from "../context/AuthContext";

const FIELDS = [
  { name: "name", label: "Full name", icon: User, autoComplete: "name", minLength: 2, maxLength: 60 },
  { name: "email", label: "Email", type: "email", icon: Mail, autoComplete: "email", placeholder: "you@example.com" },
  { name: "password", label: "Password", type: "password", icon: Lock, autoComplete: "new-password", minLength: 8, maxLength: 128, hint: "At least 8 characters." },
];

export default function SignUp() {
  const { signUp } = useAuth();
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Plan your units before the bill arrives."
      switchText="Already have an account?"
      switchLabel="Log in"
      switchTo="/login"
    >
      <AuthForm key="signup" fields={FIELDS} submitLabel="Create account" busyLabel="Creating account" onSubmit={signUp} />
    </AuthLayout>
  );
}
