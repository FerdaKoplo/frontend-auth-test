import { useState } from "react";
import Form from "../../components/shared/form";
import Input from "../../components/shared/input";
import { useAuthStore } from "../../hooks/use-auth";
import { authenticate } from "../../lib/auth-api";

interface RegisterProps {
  onSwitchToLogin?: () => void;
}

const Register = ({ onSwitchToLogin }: RegisterProps) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const login = useAuthStore((state) => state.login);

  const passwordMismatch =
    confirmPassword.length > 0 && password !== confirmPassword
      ? "Passwords do not match"
      : undefined;

  const handleSubmit = async () => {
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const data = await authenticate("/auth/register", { email, password });
      login(data.user, data.accessToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center  p-4">
      <Form
        title="Create account"
        description="Register with your email and a strong password."
        submitLabel="Create account"
        isSubmitting={isSubmitting}
        error={error}
        onSubmit={handleSubmit}
        footer={
          onSwitchToLogin ? (
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-medium text-slate-900 underline-offset-4 cursor-pointer"
            >
              Already have an account? Sign in
            </button>
          ) : null
        }
      >
        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          minLength={8}
          maxLength={72}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Input
          label="Confirm password"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Repeat your password"
          minLength={8}
          maxLength={72}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={passwordMismatch}
          required
        />
      </Form>
    </div>
  );
};

export default Register;
