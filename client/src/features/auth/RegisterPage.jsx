import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthFrame from './AuthFrame.jsx';
import { FormField, PasswordInput } from './FormField.jsx';
import { useAuth } from './AuthContext.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function passwordChecks(password) {
  return [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
}

function PasswordStrength({ password }) {
  const checks = useMemo(() => passwordChecks(password), [password]);
  const score = checks.filter(Boolean).length;
  const labels = ['Add 8 or more characters', 'Use uppercase and lowercase letters', 'Add a number', 'Add a symbol'];
  const strength = score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong';
  return (
    <div className="strength-wrap" aria-live="polite">
      <div className="strength-topline"><span>Password strength</span><strong className={`strength-label strength-${strength.toLowerCase()}`}>{password ? strength : 'Not entered'}</strong></div>
      <div className="strength-bars" role="img" aria-label={`Password strength: ${password ? strength : 'not entered'}`}>
        {[0, 1, 2, 3].map((index) => <span key={index} className={index < score ? `strength-fill strength-fill-${strength.toLowerCase()}` : ''} />)}
      </div>
      <ul className="strength-checks">{checks.map((passed, index) => <li className={passed ? 'passed' : ''} key={labels[index]}><span aria-hidden="true">{passed ? '✓' : '·'}</span>{labels[index]}</li>)}</ul>
    </div>
  );
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const nextErrors = {};
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName) nextErrors.name = 'Enter your full name.';
    else if (cleanName.length > 100) nextErrors.name = 'Name must be 100 characters or fewer.';
    if (!cleanEmail) nextErrors.email = 'Enter your email address.';
    else if (!emailPattern.test(cleanEmail)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Create a password.';
    else if (new TextEncoder().encode(password).length < 8) nextErrors.password = 'Use at least 8 characters.';
    else if (new TextEncoder().encode(password).length > 72) nextErrors.password = 'Use no more than 72 UTF-8 bytes.';
    else if (passwordChecks(password).filter(Boolean).length < 3) nextErrors.password = 'Meet at least 3 of the 4 password strength checks.';
    if (!confirmPassword) nextErrors.confirmPassword = 'Confirm your password.';
    else if (password !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.';
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setIsSubmitting(true);
    try {
      await register({ name: cleanName, email: cleanEmail, password });
      navigate('/dashboard', { replace: true, state: { notice: 'Your TaskHub account is ready. Welcome aboard.' } });
    } catch (submitError) {
      setError(submitError.message || 'We could not create your account. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthFrame mode="register">
      <div className="auth-form-heading">
        <span className="eyebrow">GET STARTED FOR FREE</span>
        <h2 id="auth-title">Create your account</h2>
        <p>Just a few details to get your workspace ready.</p>
      </div>
      <form className="auth-form register-form" onSubmit={handleSubmit} noValidate>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <FormField className="form-control" id="register-name" label="Full name" error={fieldErrors.name}>
          <input className="form-control" id="register-name" name="name" type="text" value={name} onChange={(event) => { setName(event.target.value); setFieldErrors((current) => ({ ...current, name: '' })); }} autoComplete="name" placeholder="Your name" maxLength={100} required aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? 'register-name-error' : undefined} />
        </FormField>
        <FormField className="form-control" id="register-email" label="Email address" error={fieldErrors.email}>
          <input className="form-control" id="register-email" name="email" type="email" value={email} onChange={(event) => { setEmail(event.target.value); setFieldErrors((current) => ({ ...current, email: '' })); }} autoComplete="email" placeholder="you@example.com" required aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'register-email-error' : undefined} />
        </FormField>
        <FormField id="register-password" label="Password" error={fieldErrors.password}>
          <PasswordInput id="register-password" value={password} onChange={(event) => { setPassword(event.target.value); setFieldErrors((current) => ({ ...current, password: '' })); }} autoComplete="new-password" invalid={fieldErrors.password} describedBy={fieldErrors.password ? 'register-password-error' : undefined} />
          <PasswordStrength password={password} />
        </FormField>
        <FormField id="register-confirm-password" label="Confirm password" error={fieldErrors.confirmPassword}>
          <PasswordInput id="register-confirm-password" value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setFieldErrors((current) => ({ ...current, confirmPassword: '' })); }} autoComplete="new-password" placeholder="Re-enter your password" invalid={fieldErrors.confirmPassword} describedBy={fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined} />
        </FormField>
        <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? <><span className="button-spinner" aria-hidden="true" /> Creating account…</> : <>Create account <span aria-hidden="true">→</span></>}
        </button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      <p className="auth-security-note"><span aria-hidden="true">⌑</span> Your account details are kept private and secure.</p>
    </AuthFrame>
  );
}
