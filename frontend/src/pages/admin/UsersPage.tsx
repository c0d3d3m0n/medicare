import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createAdmin, fetchUsers } from "../../api/admin";
import { PageHeader } from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";
import { useAuth } from "../../hooks/useAuth";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import type { User } from "../../types/api";

const adminSchema = z
  .object({
    username: z.string().min(1, "Username is required"),
    email: z.string().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm_password: z.string().min(1, "Confirm password"),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords must match",
    path: ["confirm_password"],
  });

type AdminFormValues = z.infer<typeof adminSchema>;

export const UsersPage: React.FC = () => {
  const { user } = useAuth();
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminSuccess, setAdminSuccess] = useState<string | null>(null);

  const {
    register: adminRegister,
    handleSubmit: handleAdminSubmit,
    reset: resetAdminForm,
    formState: { errors: adminErrors },
  } = useForm<AdminFormValues>({
    resolver: zodResolver(adminSchema),
  });

  const usersQuery = useQuery({
    queryKey: ["users", roleFilter],
    queryFn: () => fetchUsers(roleFilter ? { role: roleFilter } : undefined),
    enabled: user?.role === "ADMIN",
  });

  if (user?.role !== "ADMIN") {
    return (
      <div>
        <PageHeader title="User Directory" description="Administrative overview of all registered users." />
        <Card className="section-gap">
          <p className="empty-state">Only platform administrators may access the user directory.</p>
        </Card>
      </div>
    );
  }

  const users = usersQuery.data?.results ?? [];

  const createAdminMutation = useMutation({
    mutationFn: createAdmin,
    onSuccess: () => {
      setAdminError(null);
      setAdminSuccess("Administrator account created successfully.");
      resetAdminForm();
      usersQuery.refetch();
    },
    onError: (err: unknown) => {
      setAdminSuccess(null);
      setAdminError(err instanceof Error ? err.message : "Failed to create administrator.");
    },
  });

  const submitAdminForm = (values: AdminFormValues) => {
    setAdminError(null);
    setAdminSuccess(null);
    createAdminMutation.mutate(values);
  };

  return (
    <div>
      <PageHeader
        title="User Directory"
        description="Administrative overview of all registered users."
        action={
          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="form-field__input">
            <option value="">All roles</option>
            <option value="PATIENT">Patient</option>
            <option value="DOCTOR">Doctor</option>
            <option value="LAB_TECH">Lab Technician</option>
            <option value="ADMIN">Administrator</option>
          </select>
        }
      />

      <Card className="section-gap" title="Create administrator account">
        <form className="form-grid form-grid--two" onSubmit={handleAdminSubmit(submitAdminForm)}>
          <Input label="Username" {...adminRegister("username")} error={adminErrors.username?.message} />
          <Input label="Email" type="email" {...adminRegister("email")} error={adminErrors.email?.message} />
          <Input
            label="Password"
            type="password"
            showToggle
            {...adminRegister("password")}
            error={adminErrors.password?.message}
          />
          <Input
            label="Confirm Password"
            type="password"
            showToggle
            {...adminRegister("confirm_password")}
            error={adminErrors.confirm_password?.message}
          />
          <Input label="First Name" {...adminRegister("first_name")} error={adminErrors.first_name?.message} />
          <Input label="Last Name" {...adminRegister("last_name")} error={adminErrors.last_name?.message} />
          <div className="form-grid__full">
            <ErrorAlert message={adminError} />
            {adminSuccess ? <p className="topbar__subtitle">{adminSuccess}</p> : null}
          </div>
          <div className="form-grid__full" style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button type="submit" disabled={createAdminMutation.isPending}>
              Create admin
            </Button>
          </div>
        </form>
      </Card>

      <div className="stack-lg section-gap">
        {users.length === 0 ? (
          <Card>
            <p className="empty-state">No users match the current filters.</p>
          </Card>
        ) : (
          users.map((user: User) => (
            <Card key={user.id}>
              <div className="flex-between">
                <div>
                  <p className="list-card__title">
                    {user.first_name} {user.last_name} ({user.username})
                  </p>
                  <p className="list-card__meta">{user.email}</p>
                </div>
                <p className="badge badge--pending">
                  {user.role.replace("_", " ").toLowerCase()}
                </p>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

