import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.username || form.username.length < 3) e.username = 'Username must be 3+ characters';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.password || form.password.length < 8) e.password = 'Password must be 8+ characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await authApi.register({
        username: form.username,
        email: form.email,
        password: form.password,
      });
      // Interceptor already unwraps { success, message, data } → res.data IS the payload
      const payload = res.data;
      const accessToken = payload?.accessToken;

      if (!accessToken) {
        toast.error('Registration failed — no token received');
        return;
      }

      login(payload, accessToken);
      toast.success('Account created! Welcome to SQLPilot 🚀');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const strength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();

  const strengthColor = ['#e53935', '#fb8c00', '#fdd835', '#43a047'][strength - 1] || '#e5e5e5';
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap');

        .reg-root * {
          font-family: 'Open Sans', sans-serif;
          box-sizing: border-box;
        }

        .reg-root {
          min-height: 100vh;
          height: 100vh;
          overflow: hidden;
          background: #ffffff;
          display: flex;
          align-items: stretch;
        }

        /* Left panel */
        .reg-panel-left {
          width: 42%;
          background: #0a0a0a;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 48px;
        }

        .reg-panel-left::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(255,255,255,0.03) 39px, rgba(255,255,255,0.03) 40px),
            repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(255,255,255,0.03) 39px, rgba(255,255,255,0.03) 40px);
        }

        .left-brand { position: relative; z-index: 2; text-align: left; width: 100%; }

        .left-brand-name {
          font-size: 2.6rem;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: -0.03em;
          line-height: 1.1;
          margin: 0 0 12px 0;
        }
        .left-brand-name span { color: #e2e2e2; font-weight: 300; }

        .left-divider { width: 40px; height: 2px; background: rgba(255,255,255,0.15); margin: 20px 0; }

        .left-tagline {
          font-size: 0.88rem;
          color: rgba(255,255,255,0.4);
          font-weight: 400;
          letter-spacing: 0.01em;
          line-height: 1.6;
          max-width: 260px;
        }

        .left-features { margin-top: 48px; display: flex; flex-direction: column; gap: 16px; }

        .left-feature-item {
          display: flex; align-items: center; gap: 10px;
          font-size: 0.82rem; color: rgba(255,255,255,0.35); font-weight: 400;
        }

        .left-feature-dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: rgba(255,255,255,0.2); flex-shrink: 0;
        }

        /* Right panel */
        .reg-panel-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 48px;
          background: #ffffff;
          overflow: hidden;
        }

        .reg-form-container { width: 100%; max-width: 380px; }

        .form-header { margin-bottom: 26px; }

        .form-title {
          font-size: 1.65rem; font-weight: 700; color: #0a0a0a;
          letter-spacing: -0.02em; margin: 0 0 6px 0;
        }

        .form-subtitle { font-size: 0.85rem; color: #888; font-weight: 400; margin: 0; }

        .form-group { margin-bottom: 14px; }

        .form-label {
          display: block; font-size: 0.78rem; font-weight: 600;
          color: #333; margin-bottom: 7px; letter-spacing: 0.03em; text-transform: uppercase;
        }

        .input-wrapper { position: relative; }

        .input-icon {
          position: absolute; left: 13px; top: 50%; transform: translateY(-50%);
          color: #aaa; display: flex; align-items: center; pointer-events: none;
        }

        .form-input {
          width: 100%;
          padding: 11px 14px 11px 38px;
          font-size: 0.88rem; font-family: 'Open Sans', sans-serif; font-weight: 400;
          color: #111; background: #f7f7f7; border: 1.5px solid #ebebeb;
          border-radius: 10px; outline: none;
          transition: border-color 0.18s, background 0.18s, box-shadow 0.18s;
        }
        .form-input::placeholder { color: #bbb; }
        .form-input:focus {
          border-color: #111; background: #fff;
          box-shadow: 0 0 0 3px rgba(10,10,10,0.06);
        }
        .form-input.error { border-color: #e53935; background: #fff8f8; }

        .error-msg { font-size: 0.75rem; color: #e53935; margin-top: 5px; font-weight: 500; }

        /* Password strength */
        .strength-row {
          display: flex; align-items: center; gap: 8px; margin-top: 8px;
        }
        .strength-bars { display: flex; gap: 4px; flex: 1; }
        .strength-bar {
          height: 3px; flex: 1; border-radius: 99px;
          background: #ebebeb; transition: background 0.25s;
        }
        .strength-label { font-size: 0.72rem; color: #aaa; font-weight: 600; min-width: 36px; text-align: right; }

        .submit-btn {
          width: 100%; padding: 12px 20px;
          background: #0a0a0a; color: #fff;
          font-family: 'Open Sans', sans-serif; font-size: 0.88rem; font-weight: 600;
          letter-spacing: 0.01em; border: none; border-radius: 10px; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: background 0.18s, transform 0.12s, box-shadow 0.18s;
          box-shadow: 0 2px 12px rgba(0,0,0,0.12);
          margin-top: 6px;
        }
        .submit-btn:hover:not(:disabled) {
          background: #222; box-shadow: 0 4px 20px rgba(0,0,0,0.18); transform: translateY(-1px);
        }
        .submit-btn:active:not(:disabled) { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .spinner {
          width: 15px; height: 15px;
          border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff;
          border-radius: 50%; animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .divider-row { display: flex; align-items: center; gap: 12px; margin: 20px 0; }
        .divider-line { flex: 1; height: 1px; background: #ebebeb; }
        .divider-text { font-size: 0.75rem; color: #ccc; font-weight: 500; }

        .login-row { text-align: center; font-size: 0.83rem; color: #999; }
        .login-link { color: #0a0a0a; font-weight: 700; text-decoration: none; transition: opacity 0.15s; }
        .login-link:hover { opacity: 0.65; }

        @media (max-width: 700px) {
          .reg-panel-left { display: none; }
          .reg-panel-right { padding: 28px 20px; }
        }
      `}</style>

      <div className="reg-root">
        {/* Left panel */}
        <motion.div
          className="reg-panel-left"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <div className="left-brand">
            <h1 className="left-brand-name">SQL<span>Pilot</span></h1>
            <div className="left-divider" />
            <p className="left-tagline">AI-powered SQL query engine for modern data teams.</p>
            <div className="left-features">
              {['Natural language to SQL', 'Schema-aware completions', 'Multi-database support', 'Query history & audit'].map((f) => (
                <div className="left-feature-item" key={f}>
                  <span className="left-feature-dot" />
                  {f}
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right panel */}
        <div className="reg-panel-right">
          <motion.div
            className="reg-form-container"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
          >
            <div className="form-header">
              <h2 className="form-title">Create account</h2>
              <p className="form-subtitle">Start generating SQL queries with AI</p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              {/* Username */}
              <div className="form-group">
                <label className="form-label">Username</label>
                <div className="input-wrapper">
                  <span className="input-icon"><User size={15} /></span>
                  <input
                    type="text"
                    placeholder="johndoe"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className={`form-input${errors.username ? ' error' : ''}`}
                  />
                </div>
                {errors.username && <p className="error-msg">{errors.username}</p>}
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label">Email</label>
                <div className="input-wrapper">
                  <span className="input-icon"><Mail size={15} /></span>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={`form-input${errors.email ? ' error' : ''}`}
                  />
                </div>
                {errors.email && <p className="error-msg">{errors.email}</p>}
              </div>

              {/* Password */}
              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="input-wrapper">
                  <span className="input-icon"><Lock size={15} /></span>
                  <input
                    type="password"
                    placeholder="Min. 8 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className={`form-input${errors.password ? ' error' : ''}`}
                  />
                </div>
                {errors.password && <p className="error-msg">{errors.password}</p>}
                {form.password && (
                  <div className="strength-row">
                    <div className="strength-bars">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="strength-bar"
                          style={{ background: i <= strength ? strengthColor : '#ebebeb' }}
                        />
                      ))}
                    </div>
                    <span className="strength-label">{strengthLabel}</span>
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <div className="input-wrapper">
                  <span className="input-icon"><Lock size={15} /></span>
                  <input
                    type="password"
                    placeholder="Re-enter password"
                    value={form.confirm}
                    onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                    className={`form-input${errors.confirm ? ' error' : ''}`}
                  />
                </div>
                {errors.confirm && <p className="error-msg">{errors.confirm}</p>}
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? (
                  <><span className="spinner" /> Creating account…</>
                ) : (
                  <>Create Account <ArrowRight size={15} /></>
                )}
              </button>
            </form>

            <div className="divider-row">
              <div className="divider-line" />
              <span className="divider-text">or</span>
              <div className="divider-line" />
            </div>

            <p className="login-row">
              Already have an account?{' '}
              <Link to="/login" className="login-link">Sign in</Link>
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
}