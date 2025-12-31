import clsx from "clsx";
import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
}

export const Button: React.FC<ButtonProps> = ({ className, variant = "primary", ...props }) => {
  const variants = {
    primary: "btn--primary",
    secondary: "btn--secondary",
    ghost: "btn--ghost",
  } as const;

  return <button className={clsx("btn", variants[variant], className)} {...props} />;
};

