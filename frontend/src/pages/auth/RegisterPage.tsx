import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { useAuth } from "../../hooks/useAuth";

const schema = z
  .object({
    username: z.string().min(1, "Username is required"),
    email: z.string().email("Invalid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm_password: z.string(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    role: z.enum(["PATIENT", "DOCTOR", "LAB_TECH"], "Select a role"),
    phone_number: z.string().optional(),
    date_of_birth: z.string().optional(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords must match",
    path: ["confirm_password"],
  });

type FormValues = z.infer<typeof schema>;

export const RegisterPage: React.FC = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      await registerUser(values);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-card auth-card--wide">
        <div className="auth-card__header">
          <h1>Create your Medicare Connect account</h1>
          <p>Register to access dashboards tailored to your role.</p>
        </div>

        <form className="form-grid form-grid--two" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Username" {...register("username")} error={errors.username?.message} />
          <Input label="Email" type="email" {...register("email")} error={errors.email?.message} />
          <Input label="Password" type="password" showToggle {...register("password")} error={errors.password?.message} />
          <Input
            label="Confirm Password"
            type="password"
            showToggle
            {...register("confirm_password")}
            error={errors.confirm_password?.message}
          />
          <Input label="First Name" {...register("first_name")} error={errors.first_name?.message} />
          <Input label="Last Name" {...register("last_name")} error={errors.last_name?.message} />
          <Select label="Role" {...register("role")} error={errors.role?.message}>
            <option value="">Select role</option>
            <option value="PATIENT">Patient</option>
            <option value="DOCTOR">Doctor</option>
            <option value="LAB_TECH">Lab Technician</option>
          </Select>
          <Input label="Phone Number" {...register("phone_number")} error={errors.phone_number?.message} />
          <Input label="Date of Birth" type="date" {...register("date_of_birth")} error={errors.date_of_birth?.message} />
          <div className="form-grid__full">
            <ErrorAlert message={error} />
          </div>
          <div className="form-grid__full">
            <Button type="submit" className="btn--block">
              Create account
            </Button>
          </div>
        </form>

        <p className="auth-footer">
          Already have an account? <a href="/login">Sign in</a>
        </p>
      </div>
    </div>
  );
};