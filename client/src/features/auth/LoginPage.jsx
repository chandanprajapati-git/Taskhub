import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthFrame from './AuthFrame.jsx';
import { FormField, PasswordInput } from './FormField.jsx';
import { useAuth } from './AuthContext.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setPasswordError('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setEmailError('Enter your email address.');
      return;
    }
    if (!emailPattern.test(normalizedEmail)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError('');
    if (!password) {
      setPasswordError('Enter your password to continue.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: normalizedEmail, password });
      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true, state: { notice: 'Welcome back. You’re signed in.' } });
    } catch (submitError) {
      setError(submitError.message || 'We could not sign you in. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthFrame mode="login">
      <div className="auth-form-heading">
        <span className="eyebrow">YOUR WORKSPACE AWAITS</span>
        <h2 id="auth-title">Sign in</h2>
        <p>Welcome back. Enter your details below.</p>
      </div>
      {location.state?.notice && <div className="success-notice auth-notice" role="status">{location.state.notice}</div>}
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <FormField className="form-control" id="login-email" label="Email address" error={emailError}>
          <input className="form-control" id="login-email" name="email" type="email" value={email} onChange={(event) => { setEmail(event.target.value); setEmailError(''); }} autoComplete="email" placeholder="you@example.com" required aria-invalid={Boolean(emailError)} aria-describedby={emailError ? 'login-email-error' : undefined} />
        </FormField>
        <FormField id="login-password" label="Password" error={passwordError}>
          <PasswordInput id="login-password" value={password} onChange={(event) => { setPassword(event.target.value); setPasswordError(''); }} autoComplete="current-password" invalid={passwordError} describedBy={passwordError ? 'login-password-error' : undefined} />
        </FormField>
        <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? <><span className="button-spinner" aria-hidden="true" /> Signing in…</> : <>Sign in <span aria-hidden="true">→</span></>}
        </button>
      </form>
      <p className="auth-switch">New to TaskHub? <Link to="/register">Create an account</Link></p>
      <p className="auth-security-note"><span aria-hidden="true">⌑</span> Your account details are kept private and secure.</p>
    </AuthFrame>
  );
}
