import { useState } from 'react';

export function FormField({ id, label, error, children, hint }) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && <p className="field-hint" id={hintId}>{hint}</p>}
      {error && <p className="field-error" id={errorId}>{error}</p>}
    </div>
  );
}

export function PasswordInput({ id, value, onChange, autoComplete, invalid, describedBy, placeholder = 'Enter your password' }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-control">
      <input
        className="form-control"
        id={id}
        name={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        aria-invalid={Boolean(invalid)}
        aria-describedby={describedBy}
      />
      <button className="password-toggle" type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible}>
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}
