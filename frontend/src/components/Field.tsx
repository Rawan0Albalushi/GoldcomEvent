import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

export function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type NumberFieldProps = {
  id: string;
  label: string;
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type">;

export function NumberField({ id, label, error, ...rest }: NumberFieldProps) {
  return (
    <Field id={id} label={label} error={error}>
      <input
        {...rest}
        id={id}
        type="number"
        inputMode="decimal"
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onWheel={(event) => event.currentTarget.blur()}
      />
    </Field>
  );
}

type SelectFieldProps = {
  id: string;
  label: string;
  children: ReactNode;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "id">;

export function SelectField({ id, label, children, ...rest }: SelectFieldProps) {
  return (
    <Field id={id} label={label}>
      <select {...rest} id={id}>
        {children}
      </select>
    </Field>
  );
}
