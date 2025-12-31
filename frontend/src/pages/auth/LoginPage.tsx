import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { Input } from "../../components/ui/Input";
import { FullscreenLoader } from "../../components/ui/FullscreenLoader";
import { useAuth } from "../../hooks/useAuth";

const schema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

export const LoginPage: React.FC = () => {
  const { login, loading, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const from = (location.state as { from?: { pathname: string } } | undefined)?.from?.pathname ?? "/";

  useEffect(() => {
    if (!loading && user) {
      navigate(from, { replace: true });
    }
  }, [user, loading, navigate, from]);

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      await login(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    }
  };

  if (loading && !user) {
    return <FullscreenLoader />;
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-card__header">
          <h1>Sign in to Medicare Connect</h1>
          <p>Streamline healthcare interactions with AI-powered clarity.</p>
        </div>

        <form className="form-grid" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Username" {...register("username")} error={errors.username?.message} />
          <Input
            label="Password"
            type="password"
            showToggle
            {...register("password")}
            error={errors.password?.message}
          />

          <ErrorAlert message={error} />

          <Button type="submit" className="btn--block">
            Sign in
          </Button>
        </form>

        <p className="auth-footer">
          Need an account? <a href="/register">Register now</a>
        </p>
      </div>
    </div>
  );
};

