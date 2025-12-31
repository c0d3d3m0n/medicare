import clsx from "clsx";
import { useId, useState } from "react";
import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  showToggle?: boolean;
}

export const Input: React.FC<InputProps> = ({ label, error, className, id, showToggle, type, ...props }) => {
  const fallbackId = useId();
  const inputId = id ?? props.name ?? fallbackId;
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = type === "password" && showToggle;
  const resolvedType = isPasswordField && showPassword ? "text" : type;

  return (
    <label className="form-field" htmlFor={inputId}>
      <span className="form-field__label">{label}</span>
      <input
        id={inputId}
        type={resolvedType}
        className={clsx("form-field__input", error && "form-field__input--error", className)}
        {...props}
      />
      {isPasswordField ? (
        <button
          type="button"
          className="form-field__inline-toggle"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? "🙈" : "👁"}
        </button>
      ) : null}
      {error ? <span className="form-field__error">{error}</span> : null}
    </label>
  );
};

