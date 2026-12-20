import { Link } from 'react-router-dom';
import Brand from '../../components/Brand.jsx';

export default function AuthFrame({ children, mode }) {
  const isRegister = mode === 'register';
  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <Brand />
        <Link className="auth-home-link" to="/">Back to home <span aria-hidden="true">↗</span></Link>
      </header>
      <div className="auth-layout">
        <section className="auth-story" aria-label="About TaskHub">
          <span className="eyebrow"><span className="status-dot" /> A CLEARER WAY TO WORK</span>
          <h1>{isRegister ? <>Good work<br /><span>starts here.</span></> : <>Welcome back<br /><span>to your flow.</span></>}</h1>
          <p>{isRegister ? 'Bring your priorities together and make space for the work that matters.' : 'Your next good idea is waiting. Pick up where you left off.'}</p>
          <div className="auth-story-note"><span aria-hidden="true">✦</span> A little more focus. Every day.</div>
          <div className="auth-orbit orbit-one" /><div className="auth-orbit orbit-two" />
        </section>
        <section className="auth-panel" aria-labelledby="auth-title">
          {children}
        </section>
      </div>
      <footer className="auth-footer"><span>© 2026 Cognifyz TaskHub</span><span>Thoughtfully made for your next good idea.</span></footer>
    </main>
  );
}
