import { useState } from "react";
import Form from "../../components/shared/form";
import Input from "../../components/shared/input";
import { useAuthStore } from "../../hooks/use-auth";
import { authenticate } from "../../lib/auth-api";

interface LoginProps {
  onSwitchToRegister?: () => void;
}

const Login = ({ onSwitchToRegister }: LoginProps) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const data = await authenticate("/auth/login", { email, password });
      login(data.user, data.accessToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Form
        title="Sign in"
        description="Enter your email and password to continue."
        submitLabel="Sign in"
        isSubmitting={isSubmitting}
        error={error}
        onSubmit={handleSubmit}
        footer={
          onSwitchToRegister ? (
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="font-medium text-slate-900 underline-offset-4 cursor-pointer"
            >
              Don't have an account? Register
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
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </Form>
    </div>
  );
};

export default Login;
