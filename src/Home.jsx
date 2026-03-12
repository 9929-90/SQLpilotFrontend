import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { useAuth } from './context/AuthContext';
import {
  Database, Sparkles, ArrowRight, Zap, Shield, BarChart3,
  ChevronRight, Code2, MessageSquare, Play, Check, Menu, X
} from 'lucide-react';

/* ─── Animation helpers ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};
const stagger = (delay = 0) => ({
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut', delay } },
});

function InView({ children, className, style }) {
  const ref  = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      variants={fadeUp}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

/* ─── Data ─── */
const STEPS = [
  {
    num: '01',
    icon: Database,
    title: 'Connect your schema',
    desc: 'Upload or paste your database schema. SQLPilot parses your tables, columns, and relationships automatically.',
  },
  {
    num: '02',
    icon: MessageSquare,
    title: 'Ask in plain English',
    desc: 'Type exactly what you need — "show me all orders above $500 from last month" — no SQL knowledge required.',
  },
  {
    num: '03',
    icon: Code2,
    title: 'Get production SQL',
    desc: 'Receive clean, optimised SQL instantly. Review, edit, and copy it in seconds.',
  },
  {
    num: '04',
    icon: Play,
    title: 'Execute & explore',
    desc: 'Run queries directly against your database and visualise results in a beautiful, exportable table.',
  },
];

const FEATURES = [
  { icon: Zap,       title: 'Instant generation',   desc: 'Gemini AI converts natural language to accurate SQL in under a second.' },
  { icon: Shield,    title: 'Schema-aware',          desc: 'Every query is validated against your actual schema — no hallucinated columns.' },
  { icon: BarChart3, title: 'Query history',         desc: 'Every query is saved. Search, re-run, or fork any previous result.' },
  { icon: Sparkles,  title: 'Multi-dialect',         desc: 'PostgreSQL, MySQL, SQLite and more. Switch dialects with one click.' },
];

const STATS = [
  { value: '10×', label: 'faster than writing SQL manually' },
  { value: '98%',  label: 'query accuracy on tested schemas' },
  { value: '<1s',  label: 'average generation time'         },
];

/* ─── Component ─── */
export default function Home() {
  const { user }                    = useAuth();
  const navigate                    = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled,   setScrolled]   = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --ink:     #0a0a0a;
          --ink2:    #333;
          --muted:   #888;
          --faint:   #aaa;
          --border:  #ebebeb;
          --surface: #fafafa;
          --white:   #ffffff;
          --accent:  #0a0a0a;
          --radius:  14px;
          --font:    'Open Sans', sans-serif;
        }

        html { scroll-behavior: smooth; }

        body { font-family: var(--font); color: var(--ink); background: var(--white); -webkit-font-smoothing: antialiased; }

        /* ── Navbar ── */
        .nav-root {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          transition: background 0.2s, border-color 0.2s, box-shadow 0.2s;
          font-family: var(--font);
        }
        .nav-root.scrolled {
          background: rgba(255,255,255,0.92);
          backdrop-filter: blur(12px);
          border-bottom: 1.5px solid var(--border);
          box-shadow: 0 2px 20px rgba(0,0,0,0.04);
        }
        .nav-inner {
          max-width: 1100px; margin: 0 auto;
          display: flex; align-items: center; justify-content: space-between;
          padding: 18px 24px;
        }
        .nav-logo {
          display: flex; align-items: center; gap: 8px;
          font-weight: 800; font-size: 1.1rem; color: var(--ink);
          text-decoration: none; letter-spacing: -0.02em;
        }
        .nav-logo-icon {
          width: 30px; height: 30px; background: var(--ink); border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }
        .nav-links {
          display: flex; align-items: center; gap: 28px;
          list-style: none;
        }
        .nav-links a {
          font-size: 0.83rem; font-weight: 600; color: var(--muted);
          text-decoration: none; transition: color 0.15s;
        }
        .nav-links a:hover { color: var(--ink); }
        .nav-actions { display: flex; align-items: center; gap: 8px; }

        .btn-ghost {
          padding: 7px 16px; background: transparent;
          border: 1.5px solid var(--border); border-radius: 10px;
          font-family: var(--font); font-size: 0.82rem; font-weight: 600;
          color: var(--ink2); cursor: pointer; text-decoration: none;
          display: inline-flex; align-items: center;
          transition: border-color 0.15s, background 0.15s;
        }
        .btn-ghost:hover { border-color: #ccc; background: var(--surface); }

        .btn-primary {
          padding: 7px 18px; background: var(--ink);
          border: 1.5px solid var(--ink); border-radius: 10px;
          font-family: var(--font); font-size: 0.82rem; font-weight: 700;
          color: #fff; cursor: pointer; text-decoration: none;
          display: inline-flex; align-items: center; gap: 6px;
          transition: background 0.15s, transform 0.12s;
        }
        .btn-primary:hover { background: #222; transform: translateY(-1px); }

        .btn-user {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 6px 14px 6px 8px; background: var(--surface);
          border: 1.5px solid var(--border); border-radius: 10px;
          font-family: var(--font); font-size: 0.82rem; font-weight: 600;
          color: var(--ink); text-decoration: none; cursor: pointer;
          transition: border-color 0.15s;
        }
        .btn-user:hover { border-color: #ccc; }
        .btn-user-avatar {
          width: 22px; height: 22px; border-radius: 6px;
          background: var(--ink); color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.72rem; font-weight: 700; flex-shrink: 0;
        }

        .nav-hamburger {
          display: none; background: none; border: none; cursor: pointer;
          color: var(--ink); padding: 4px;
        }

        /* Mobile menu */
        .nav-mobile {
          background: #fff; border-bottom: 1.5px solid var(--border);
          padding: 12px 24px 20px;
          display: flex; flex-direction: column; gap: 4px;
          font-family: var(--font);
        }
        .nav-mobile a, .nav-mobile button {
          display: block; padding: 10px 14px; border-radius: 10px;
          font-size: 0.88rem; font-weight: 600; color: var(--ink2);
          text-decoration: none; background: none; border: none;
          cursor: pointer; text-align: left; font-family: var(--font);
          transition: background 0.12s;
        }
        .nav-mobile a:hover, .nav-mobile button:hover { background: var(--surface); }
        .nav-mobile-divider { height: 1px; background: var(--border); margin: 8px 0; }

        /* ── Section scaffold ── */
        .section { padding: 96px 24px; }
        .section-inner { max-width: 1100px; margin: 0 auto; }

        .section-label {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em;
          text-transform: uppercase; color: var(--faint);
          background: var(--surface); border: 1.5px solid var(--border);
          border-radius: 99px; padding: 4px 12px; margin-bottom: 20px;
        }
        .section-label-dot { width: 5px; height: 5px; border-radius: 50%; background: #0a0a0a; }

        .section-title {
          font-size: clamp(1.8rem, 4vw, 2.8rem);
          font-weight: 800; color: var(--ink);
          letter-spacing: -0.03em; line-height: 1.15;
          margin-bottom: 16px;
        }
        .section-sub {
          font-size: 1rem; color: var(--muted); line-height: 1.7;
          max-width: 560px;
        }

        /* ── Hero ── */
        .hero {
          min-height: 100vh; display: flex; align-items: center;
          padding: 120px 24px 80px;
          position: relative; overflow: hidden;
          background: #fff;
        }
        .hero-bg-grid {
          position: absolute; inset: 0; pointer-events: none;
          background-image:
            linear-gradient(var(--border) 1px, transparent 1px),
            linear-gradient(90deg, var(--border) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 0%, #000 40%, transparent 100%);
          opacity: 0.5;
        }
        .hero-inner {
          max-width: 1100px; margin: 0 auto; width: 100%;
          display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: center;
        }
        .hero-badge {
          display: inline-flex; align-items: center; gap: 7px;
          background: var(--surface); border: 1.5px solid var(--border);
          border-radius: 99px; padding: 5px 14px 5px 8px;
          font-size: 0.75rem; font-weight: 600; color: var(--ink2);
          margin-bottom: 24px;
        }
        .hero-badge-pip {
          background: var(--ink); color: #fff; border-radius: 99px;
          padding: 2px 8px; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.04em;
        }
        .hero-title {
          font-size: clamp(2.4rem, 5.5vw, 4rem);
          font-weight: 800; color: var(--ink);
          letter-spacing: -0.04em; line-height: 1.1;
          margin-bottom: 20px;
        }
        .hero-title em { font-style: italic; color: var(--faint); }
        .hero-desc {
          font-size: 1.05rem; color: var(--muted); line-height: 1.75;
          margin-bottom: 36px; max-width: 460px;
        }
        .hero-cta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }

        .btn-hero {
          padding: 13px 26px; background: var(--ink);
          border: 1.5px solid var(--ink); border-radius: 12px;
          font-family: var(--font); font-size: 0.88rem; font-weight: 700;
          color: #fff; cursor: pointer; text-decoration: none;
          display: inline-flex; align-items: center; gap: 8px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.14);
          transition: background 0.15s, transform 0.12s, box-shadow 0.15s;
        }
        .btn-hero:hover { background: #222; transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0,0,0,0.18); }

        .btn-hero-ghost {
          padding: 13px 26px; background: transparent;
          border: 1.5px solid var(--border); border-radius: 12px;
          font-family: var(--font); font-size: 0.88rem; font-weight: 600;
          color: var(--ink2); cursor: pointer; text-decoration: none;
          display: inline-flex; align-items: center; gap: 8px;
          transition: border-color 0.15s, background 0.15s;
        }
        .btn-hero-ghost:hover { border-color: #ccc; background: var(--surface); }

        /* Hero card mock */
        .hero-card {
          background: #fff; border: 1.5px solid var(--border);
          border-radius: 18px; overflow: hidden;
          box-shadow: 0 24px 80px rgba(0,0,0,0.1);
        }
        .hero-card-bar {
          background: var(--surface); border-bottom: 1.5px solid var(--border);
          padding: 12px 16px; display: flex; align-items: center; gap: 8px;
        }
        .hero-card-dot { width: 10px; height: 10px; border-radius: 50%; }
        .hero-card-title { font-size: 0.75rem; font-weight: 600; color: var(--faint); margin-left: 4px; }
        .hero-card-body { padding: 20px; display: flex; flex-direction: column; gap: 12px; }
        .hero-card-prompt {
          background: var(--surface); border: 1.5px solid var(--border);
          border-radius: 10px; padding: 12px 14px;
          font-size: 0.82rem; color: var(--ink2); line-height: 1.5;
        }
        .hero-card-prompt strong { color: var(--ink); font-weight: 700; }
        .hero-card-sql {
          background: #0a0a0a; border-radius: 10px;
          padding: 14px 16px; font-family: 'Courier New', monospace;
          font-size: 0.78rem; line-height: 1.8;
        }
        .sql-kw  { color: #818cf8; }
        .sql-fn  { color: #f59e0b; }
        .sql-str { color: #34d399; }
        .sql-txt { color: #e2e8f0; }
        .hero-card-result {
          display: flex; align-items: center; justify-content: space-between;
          padding: 8px 12px; background: #f0faf0; border: 1.5px solid #c8e6c9;
          border-radius: 8px;
        }
        .hero-card-result span { font-size: 0.75rem; font-weight: 600; color: #2e7d32; }
        .hero-card-result small { font-size: 0.7rem; color: #aaa; font-family: 'Courier New', monospace; }

        /* ── Stats strip ── */
        .stats-strip {
          border-top: 1.5px solid var(--border);
          border-bottom: 1.5px solid var(--border);
          background: var(--surface);
          padding: 32px 24px;
        }
        .stats-inner {
          max-width: 1100px; margin: 0 auto;
          display: grid; grid-template-columns: repeat(3, 1fr);
          divide-x: 1px solid var(--border); gap: 0;
        }
        .stat-item {
          text-align: center; padding: 16px 24px;
          border-right: 1.5px solid var(--border);
        }
        .stat-item:last-child { border-right: none; }
        .stat-value { font-size: 2.2rem; font-weight: 800; color: var(--ink); letter-spacing: -0.04em; line-height: 1; }
        .stat-label { font-size: 0.78rem; color: var(--muted); margin-top: 6px; font-weight: 500; }

        /* ── About ── */
        .about-grid {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 64px; align-items: center;
        }
        .feature-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 32px;
        }
        .feature-card {
          background: var(--white); border: 1.5px solid var(--border);
          border-radius: var(--radius); padding: 18px 20px;
          transition: border-color 0.18s, box-shadow 0.18s;
        }
        .feature-card:hover { border-color: #d0d0d0; box-shadow: 0 4px 18px rgba(0,0,0,0.06); }
        .feature-icon {
          width: 34px; height: 34px; border-radius: 9px;
          background: var(--surface); border: 1.5px solid var(--border);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 12px; color: var(--ink2);
        }
        .feature-title { font-size: 0.85rem; font-weight: 700; color: var(--ink); margin-bottom: 5px; }
        .feature-desc  { font-size: 0.77rem; color: var(--muted); line-height: 1.6; }

        /* About visual */
        .about-visual {
          background: var(--surface); border: 1.5px solid var(--border);
          border-radius: 18px; padding: 28px; display: flex; flex-direction: column; gap: 10px;
        }
        .about-visual-row {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 14px; background: #fff; border: 1.5px solid var(--border);
          border-radius: 10px;
        }
        .about-visual-num {
          width: 24px; height: 24px; border-radius: 6px;
          background: var(--ink); color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.68rem; font-weight: 700; flex-shrink: 0;
        }
        .about-visual-label { font-size: 0.82rem; font-weight: 600; color: var(--ink2); }
        .about-visual-check {
          margin-left: auto; width: 20px; height: 20px; border-radius: 6px;
          background: #f0faf0; border: 1.5px solid #c8e6c9;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }

        /* ── Process ── */
        .process-steps {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 14px; margin-top: 48px;
        }
        .process-card {
          background: #fff; border: 1.5px solid var(--border);
          border-radius: var(--radius); padding: 24px 22px;
          position: relative; overflow: hidden;
          transition: border-color 0.18s, box-shadow 0.18s, transform 0.18s;
        }
        .process-card:hover { border-color: #d0d0d0; box-shadow: 0 8px 28px rgba(0,0,0,0.07); transform: translateY(-2px); }
        .process-num {
          font-size: 3rem; font-weight: 800; color: #f0f0f0;
          letter-spacing: -0.05em; line-height: 1;
          position: absolute; right: 16px; top: 12px;
          pointer-events: none; user-select: none;
        }
        .process-icon {
          width: 38px; height: 38px; border-radius: 10px;
          background: var(--surface); border: 1.5px solid var(--border);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 16px; color: var(--ink);
        }
        .process-title { font-size: 0.9rem; font-weight: 700; color: var(--ink); margin-bottom: 8px; }
        .process-desc  { font-size: 0.78rem; color: var(--muted); line-height: 1.65; }
        .process-connector {
          display: flex; align-items: center; justify-content: center;
          color: var(--border); flex-shrink: 0; align-self: center;
          margin-top: 38px;
        }

        /* ── CTA strip ── */
        .cta-strip {
          background: #0a0a0a; padding: 80px 24px;
          position: relative; overflow: hidden;
        }
        .cta-strip-bg {
          position: absolute; inset: 0; pointer-events: none;
          background-image:
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 48px 48px;
        }
        .cta-inner { max-width: 680px; margin: 0 auto; text-align: center; position: relative; }
        .cta-title { font-size: clamp(1.8rem, 4vw, 2.8rem); font-weight: 800; color: #fff; letter-spacing: -0.03em; line-height: 1.15; margin-bottom: 16px; }
        .cta-sub   { font-size: 1rem; color: rgba(255,255,255,0.45); line-height: 1.7; margin-bottom: 36px; }

        .btn-cta {
          padding: 14px 30px; background: #fff;
          border: 1.5px solid rgba(255,255,255,0.2); border-radius: 12px;
          font-family: var(--font); font-size: 0.9rem; font-weight: 700;
          color: #0a0a0a; cursor: pointer; text-decoration: none;
          display: inline-flex; align-items: center; gap: 8px;
          box-shadow: 0 4px 24px rgba(255,255,255,0.08);
          transition: transform 0.12s, box-shadow 0.15s;
        }
        .btn-cta:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(255,255,255,0.12); }

        /* ── Footer ── */
        .footer {
          border-top: 1.5px solid var(--border);
          padding: 48px 24px 32px; background: #fff; font-family: var(--font);
        }
        .footer-inner {
          max-width: 1100px; margin: 0 auto;
          display: grid; grid-template-columns: 1.8fr 1fr 1fr 1fr; gap: 40px;
        }
        .footer-brand p { font-size: 0.82rem; color: var(--muted); line-height: 1.7; margin-top: 12px; max-width: 260px; }
        .footer-col h4 { font-size: 0.78rem; font-weight: 700; color: var(--ink); text-transform: uppercase; letter-spacing: 0.07em; margin-bottom: 14px; }
        .footer-col a  { display: block; font-size: 0.82rem; color: var(--muted); text-decoration: none; margin-bottom: 9px; transition: color 0.14s; }
        .footer-col a:hover { color: var(--ink); }
        .footer-bottom {
          max-width: 1100px; margin: 32px auto 0;
          padding-top: 20px; border-top: 1.5px solid var(--border);
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 12px;
        }
        .footer-bottom p { font-size: 0.78rem; color: var(--faint); }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .hero-inner  { grid-template-columns: 1fr; gap: 40px; }
          .hero-card-wrap { display: none; }
          .about-grid  { grid-template-columns: 1fr; gap: 36px; }
          .process-steps { grid-template-columns: 1fr 1fr; }
          .stats-inner { grid-template-columns: 1fr; }
          .stat-item   { border-right: none; border-bottom: 1.5px solid var(--border); }
          .stat-item:last-child { border-bottom: none; }
          .footer-inner { grid-template-columns: 1fr 1fr; gap: 28px; }
          .nav-links, .nav-actions { display: none; }
          .nav-hamburger { display: block; }
          .feature-grid  { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          .process-steps { grid-template-columns: 1fr; }
          .footer-inner  { grid-template-columns: 1fr; }
          .hero-title    { font-size: 2.2rem; }
        }
      `}</style>

      {/* ───────────────── NAVBAR ───────────────── */}
      <div className={`nav-root ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-inner">
          <Link to="/" className="nav-logo">
            <div className="nav-logo-icon">
              <Database size={15} color="#fff" />
            </div>
            SQLPilot
          </Link>

          <ul className="nav-links">
            <li><a href="#about"   onClick={e => { e.preventDefault(); scrollTo('about');   }}>About</a></li>
            <li><a href="#process" onClick={e => { e.preventDefault(); scrollTo('process'); }}>How it works</a></li>
            <li><a href="#features" onClick={e => { e.preventDefault(); scrollTo('features'); }}>Features</a></li>
          </ul>

          <div className="nav-actions">
            {user ? (
              <>
                <Link to="/dashboard" className="btn-user">
                  <div className="btn-user-avatar">{user.username?.charAt(0).toUpperCase()}</div>
                  {user.username}
                </Link>
                <Link to="/dashboard" className="btn-primary">
                  Dashboard <ArrowRight size={13} />
                </Link>
              </>
            ) : (
              <>
                <Link to="/login"    className="btn-ghost">Log in</Link>
                <Link to="/register" className="btn-primary">Sign up free <ArrowRight size={13} /></Link>
              </>
            )}
          </div>

          <button className="nav-hamburger" onClick={() => setMobileOpen(o => !o)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <motion.div
            className="nav-mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
          >
            <a onClick={() => scrollTo('about')}>About</a>
            <a onClick={() => scrollTo('process')}>How it works</a>
            <a onClick={() => scrollTo('features')}>Features</a>
            <div className="nav-mobile-divider" />
            {user ? (
              <Link to="/dashboard" onClick={() => setMobileOpen(false)}>Go to Dashboard →</Link>
            ) : (
              <>
                <Link to="/login"    onClick={() => setMobileOpen(false)}>Log in</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>Sign up free</Link>
              </>
            )}
          </motion.div>
        )}
      </div>

      {/* ───────────────── HERO ───────────────── */}
      <section className="hero">
        <div className="hero-bg-grid" />
        <div className="hero-inner">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.1 } } }}
          >
            <motion.div variants={stagger(0)}>
              <div className="hero-badge">
                <span className="hero-badge-pip">NEW</span>
                Powered by Gemini AI
              </div>
            </motion.div>

            <motion.h1 className="hero-title" variants={stagger(0.05)}>
              Write SQL with<br /><em>plain English.</em>
            </motion.h1>

            <motion.p className="hero-desc" variants={stagger(0.1)}>
              SQLPilot turns natural language into production-ready SQL queries — instantly.
              No syntax memorisation, no Stack Overflow, just results.
            </motion.p>

            <motion.div className="hero-cta" variants={stagger(0.15)}>
              {user ? (
                <Link to="/dashboard" className="btn-hero">
                  Go to Dashboard <ArrowRight size={15} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn-hero">
                    Start for free <ArrowRight size={15} />
                  </Link>
                  <Link to="/login" className="btn-hero-ghost">
                    Log in
                  </Link>
                </>
              )}
            </motion.div>
          </motion.div>

          {/* Mock card */}
          <motion.div
            className="hero-card-wrap"
            initial={{ opacity: 0, x: 32, y: 16 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' }}
          >
            <div className="hero-card">
              <div className="hero-card-bar">
                <div className="hero-card-dot" style={{ background: '#ff5f57' }} />
                <div className="hero-card-dot" style={{ background: '#ffbd2e' }} />
                <div className="hero-card-dot" style={{ background: '#28c840' }} />
                <span className="hero-card-title">SQLPilot — Query Generator</span>
              </div>
              <div className="hero-card-body">
                <div className="hero-card-prompt">
                  <strong>Prompt:</strong> Show me all orders above $500 placed in the last 30 days, grouped by customer.
                </div>
                <div className="hero-card-sql">
                  <div><span className="sql-kw">SELECT</span><span className="sql-txt"> c.name,</span></div>
                  <div><span className="sql-fn">  COUNT</span><span className="sql-txt">(o.id) </span><span className="sql-kw">AS</span><span className="sql-txt"> total_orders,</span></div>
                  <div><span className="sql-fn">  SUM</span><span className="sql-txt">(o.amount) </span><span className="sql-kw">AS</span><span className="sql-txt"> revenue</span></div>
                  <div><span className="sql-kw">FROM</span><span className="sql-txt"> orders o</span></div>
                  <div><span className="sql-kw">JOIN</span><span className="sql-txt"> customers c </span><span className="sql-kw">ON</span><span className="sql-txt"> c.id = o.customer_id</span></div>
                  <div><span className="sql-kw">WHERE</span><span className="sql-txt"> o.amount &gt; </span><span className="sql-str">500</span></div>
                  <div><span className="sql-kw">  AND</span><span className="sql-txt"> o.created_at &gt;= </span><span className="sql-fn">NOW</span><span className="sql-txt">() - </span><span className="sql-str">'30 days'</span></div>
                  <div><span className="sql-kw">GROUP BY</span><span className="sql-txt"> c.name;</span></div>
                </div>
                <div className="hero-card-result">
                  <span>✓ Query ready — 3 rows returned</span>
                  <small>142ms</small>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ───────────────── STATS ───────────────── */}
      <div className="stats-strip">
        <div className="stats-inner">
          {STATS.map((s, i) => (
            <InView key={s.label}>
              <div className="stat-item">
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </InView>
          ))}
        </div>
      </div>

      {/* ───────────────── ABOUT ───────────────── */}
      <section className="section" id="about">
        <div className="section-inner">
          <div className="about-grid">
            <div>
              <InView>
                <div className="section-label"><div className="section-label-dot" /> About SQLPilot</div>
                <h2 className="section-title">The SQL co-pilot for modern data teams.</h2>
                <p className="section-sub">
                  SQLPilot bridges the gap between your ideas and your data. Whether you're
                  a developer, analyst, or product manager, you can now query any database
                  without writing a single line of SQL.
                </p>
              </InView>

              <div className="feature-grid" id="features">
                {FEATURES.map((f, i) => (
                  <InView key={f.title}>
                    <div className="feature-card">
                      <div className="feature-icon"><f.icon size={15} /></div>
                      <div className="feature-title">{f.title}</div>
                      <div className="feature-desc">{f.desc}</div>
                    </div>
                  </InView>
                ))}
              </div>
            </div>

            <InView>
              <div className="about-visual">
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Your workflow, simplified</p>
                {[
                  'Upload your database schema',
                  'Describe what you need',
                  'Get instant SQL output',
                  'Execute and export results',
                ].map((label, i) => (
                  <motion.div
                    key={label}
                    className="about-visual-row"
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1, duration: 0.4, ease: 'easeOut' }}
                  >
                    <div className="about-visual-num">{i + 1}</div>
                    <span className="about-visual-label">{label}</span>
                    <div className="about-visual-check">
                      <Check size={10} style={{ color: '#43a047' }} />
                    </div>
                  </motion.div>
                ))}
                <div style={{ marginTop: 8, padding: '12px 14px', background: '#0a0a0a', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={13} style={{ color: '#818cf8' }} />
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>
                    Powered by Gemini AI — no prompt engineering needed.
                  </span>
                </div>
              </div>
            </InView>
          </div>
        </div>
      </section>

      {/* ───────────────── PROCESS ───────────────── */}
      <section className="section" id="process" style={{ background: '#fafafa', borderTop: '1.5px solid #ebebeb', borderBottom: '1.5px solid #ebebeb' }}>
        <div className="section-inner">
          <InView style={{ textAlign: 'center', marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div className="section-label"><div className="section-label-dot" /> How it works</div>
            </div>
            <h2 className="section-title" style={{ textAlign: 'center' }}>From question to query<br />in four steps.</h2>
            <p className="section-sub" style={{ margin: '0 auto' }}>
              No steep learning curve. No setup headaches. Just open SQLPilot and start asking.
            </p>
          </InView>

          <div className="process-steps">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                className="process-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.1, duration: 0.45, ease: 'easeOut' }}
              >
                <span className="process-num">{step.num}</span>
                <div className="process-icon"><step.icon size={16} /></div>
                <div className="process-title">{step.title}</div>
                <div className="process-desc">{step.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────── CTA STRIP ───────────────── */}
      <section className="cta-strip">
        <div className="cta-strip-bg" />
        <InView>
          <div className="cta-inner">
            <h2 className="cta-title">Ready to stop writing SQL by hand?</h2>
            <p className="cta-sub">
              Join teams using SQLPilot to move faster with their data — no credit card required.
            </p>
            {user ? (
              <Link to="/dashboard" className="btn-cta">
                Open Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <Link to="/register" className="btn-cta">
                Get started free <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </InView>
      </section>

      {/* ───────────────── FOOTER ───────────────── */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Link to="/" className="nav-logo" style={{ display: 'inline-flex' }}>
              <div className="nav-logo-icon"><Database size={15} color="#fff" /></div>
              SQLPilot
            </Link>
            <p>Turn natural language into production SQL. Built for developers, analysts, and teams who work with data every day.</p>
          </div>

          <div className="footer-col">
            <h4>Product</h4>
            <a href="#about"   onClick={e => { e.preventDefault(); scrollTo('about');   }}>About</a>
            <a href="#process" onClick={e => { e.preventDefault(); scrollTo('process'); }}>How it works</a>
            <a href="#features" onClick={e => { e.preventDefault(); scrollTo('features'); }}>Features</a>
          </div>

          <div className="footer-col">
            <h4>Account</h4>
            {user ? (
              <>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/settings">Settings</Link>
                <Link to="/history">History</Link>
              </>
            ) : (
              <>
                <Link to="/login">Log in</Link>
                <Link to="/register">Sign up</Link>
              </>
            )}
          </div>

          <div className="footer-col">
            <h4>Legal</h4>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} SQLPilot. All rights reserved.</p>
          <p style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Built with <span style={{ color: '#e53935', fontSize: '0.9rem' }}>♥</span> for data teams.
          </p>
        </div>
      </footer>
    </>
  );
}