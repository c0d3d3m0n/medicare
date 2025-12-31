import clsx from "clsx";
import type { SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
}

export const Select: React.FC<SelectProps> = ({ label, error, className, id, children, ...props }) => {
  const selectId = id ?? props.name;
  return (
    <label className="form-field" htmlFor={selectId}>
      <span className="form-field__label">{label}</span>
      <select
        id={selectId}
        className={clsx("form-field__input", error && "form-field__input--error", className)}
        {...props}
      >
        {children}
      </select>
      {error ? <span className="form-field__error">{error}</span> : null}
    </label>
  );
};

