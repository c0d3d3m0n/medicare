import clsx from "clsx";
import type { TextareaHTMLAttributes } from "react";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const TextArea: React.FC<TextAreaProps> = ({ label, error, className, id, ...props }) => {
  const inputId = id ?? props.name;
  return (
    <label className="form-field" htmlFor={inputId}>
      <span className="form-field__label">{label}</span>
      <textarea
        id={inputId}
        className={clsx("form-field__input", error && "form-field__input--error", className)}
        {...props}
      />
      {error ? <span className="form-field__error">{error}</span> : null}
    </label>
  );
};

