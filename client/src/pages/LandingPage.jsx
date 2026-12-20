import { Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';

const highlights = [
  { icon: '◷', title: 'See the whole picture', text: 'Keep priorities and progress in one calm, focused space.' },
  { icon: '↗', title: 'Make steady progress', text: 'Turn your next step into meaningful momentum.' },
  { icon: '✳', title: 'Stay in your flow', text: 'Spend less time organizing and more time doing.' },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  return (
    <main className="page-shell">
      <nav className="topbar" aria-label="Main navigation">
        <Brand />
        <div className="landing-nav-actions">
          <a className="nav-link" href="#features">Why TaskHub <span aria-hidden="true">↗</span></a>
          {isAuthenticated ? <Link className="nav-login" to="/dashboard">Go to dashboard</Link> : <><Link className="nav-login" to="/login">Log in</Link><Link className="nav-create" to="/register">Get started <span aria-hidden="true">→</span></Link></>}
        </div>
      </nav>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <span className="eyebrow"><span className="status-dot" /> YOUR WORK, IN A BETTER RHYTHM</span>
          <h1 id="hero-title">Make room for<br /><span>great work.</span></h1>
          <p className="hero-description">A clearer way to organize your tasks, find your focus, and keep good ideas moving.</p>
          <div className="hero-actions">
            <Link className="button button-primary" to={isAuthenticated ? '/dashboard' : '/register'}>{isAuthenticated ? 'Open your dashboard' : 'Create your account'} <span aria-hidden="true">→</span></Link>
            <span className="quiet-note">A little more focus. Every day.</span>
          </div>
          <div className="social-proof"><div className="avatar-stack" aria-hidden="true"><span>J</span><span>M</span><span>A</span></div><p>Built for the work that matters.</p></div>
        </div>

        <div className="preview-wrap" aria-label="TaskHub dashboard preview">
          <div className="glow" />
          <div className="dashboard-card">
            <aside className="mini-sidebar" aria-hidden="true"><span className="mini-logo">c</span><span className="mini-icon active">▦</span><span className="mini-icon">☷</span><span className="mini-icon">◷</span><span className="mini-icon bottom">⚙</span></aside>
            <div className="mini-content">
              <div className="mini-top"><span>MONDAY, OCTOBER 21</span><span className="mini-avatar">J</span></div>
              <h2>Good morning, Jordan <span>✦</span></h2>
              <p className="mini-subtitle">A fresh week to make progress.</p>
              <div className="stats-row"><div><small>OPEN TASKS</small><strong>12</strong><span className="trend">↗ 3 this week</span></div><div><small>COMPLETED</small><strong>08</strong><span className="trend muted">Nice momentum</span></div></div>
              <div className="tasks-heading"><strong>Today’s focus</strong><span>View all →</span></div>
              <div className="task-row"><i className="check checked">✓</i><span>Review product brief</span><small>09:30</small></div>
              <div className="task-row"><i className="check" /><span>Prepare team update</span><small>11:00</small></div>
              <div className="task-row"><i className="check" /><span>Sketch landing page ideas</span><small>14:30</small></div>
            </div>
          </div>
          <div className="floating-chip"><span className="chip-check">✓</span><div><strong>One step at a time</strong><small>You’re making progress</small></div></div>
        </div>
      </section>

      <section className="features" id="features">
        <div className="section-heading"><span className="eyebrow">A CLEARER WAY TO WORK</span><h2>Focus on what’s next.</h2></div>
        <div className="feature-grid">{highlights.map((item) => <article className="feature-card" key={item.title}><span className="feature-icon">{item.icon}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
      </section>
      <footer><span>© 2026 Cognifyz TaskHub</span><span>Thoughtfully made for your next good idea.</span></footer>
    </main>
  );
}
