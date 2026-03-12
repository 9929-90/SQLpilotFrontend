import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await authApi.login(form);
      // Interceptor already unwraps { success, message, data } → res.data IS the payload
      const payload = res.data;
      const accessToken = payload?.accessToken;

      if (!accessToken) {
        toast.error('No token — check console');
        return;
      }

      login(payload, accessToken);
      toast.success(`Welcome, ${payload.username}!`);
      setTimeout(() => {
        navigate(payload.role === 'ADMIN' ? '/admin' : '/dashboard');
      }, 50);
    } catch (err) {
      toast.error(err?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap');

        .login-root * {
          font-family: 'Open Sans', sans-serif;
          box-sizing: border-box;
        }

        .login-root {
          min-height: 100vh;
          height: 100vh;
          overflow: hidden;
          background: #ffffff;
          display: flex;
          align-items: stretch;
        }

        /* Left decorative panel */
        .login-panel-left {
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

        .login-panel-left::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 39px,
              rgba(255,255,255,0.03) 39px,
              rgba(255,255,255,0.03) 40px
            ),
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 39px,
              rgba(255,255,255,0.03) 39px,
              rgba(255,255,255,0.03) 40px
            );
        }

        .left-brand {
          position: relative;
          z-index: 2;
          text-align: left;
          width: 100%;
        }

        .left-brand-name {
          font-size: 2.6rem;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: -0.03em;
          line-height: 1.1;
          margin: 0 0 12px 0;
        }

        .left-brand-name span {
          color: #e2e2e2;
          font-weight: 300;
        }

        .left-tagline {
          font-size: 0.88rem;
          color: rgba(255,255,255,0.4);
          font-weight: 400;
          letter-spacing: 0.01em;
          line-height: 1.6;
          max-width: 260px;
        }

        .left-divider {
          width: 40px;
          height: 2px;
          background: rgba(255,255,255,0.15);
          margin: 20px 0;
        }

        .left-features {
          margin-top: 48px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .left-feature-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.82rem;
          color: rgba(255,255,255,0.35);
          font-weight: 400;
        }

        .left-feature-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(255,255,255,0.2);
          flex-shrink: 0;
        }

        /* Right form panel */
        .login-panel-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 48px;
          background: #ffffff;
          overflow: hidden;
        }

        .login-form-container {
          width: 100%;
          max-width: 380px;
        }

        .form-header {
          margin-bottom: 32px;
        }

        .form-title {
          font-size: 1.65rem;
          font-weight: 700;
          color: #0a0a0a;
          letter-spacing: -0.02em;
          margin: 0 0 6px 0;
        }

        .form-subtitle {
          font-size: 0.85rem;
          color: #888;
          font-weight: 400;
          margin: 0;
        }

        .form-group {
          margin-bottom: 18px;
        }

        .form-label {
          display: block;
          font-size: 0.78rem;
          font-weight: 600;
          color: #333;
          margin-bottom: 7px;
          letter-spacing: 0.03em;
          text-transform: uppercase;
        }

        .input-wrapper {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: #aaa;
          display: flex;
          align-items: center;
          pointer-events: none;
        }

        .form-input {
          width: 100%;
          padding: 11px 14px 11px 38px;
          font-size: 0.88rem;
          font-family: 'Open Sans', sans-serif;
          font-weight: 400;
          color: #111;
          background: #f7f7f7;
          border: 1.5px solid #ebebeb;
          border-radius: 10px;
          outline: none;
          transition: border-color 0.18s, background 0.18s, box-shadow 0.18s;
        }

        .form-input::placeholder {
          color: #bbb;
        }

        .form-input:focus {
          border-color: #111;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(10,10,10,0.06);
        }

        .form-input.error {
          border-color: #e53935;
          background: #fff8f8;
        }

        .input-right-btn {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #aaa;
          padding: 2px;
          display: flex;
          align-items: center;
          transition: color 0.15s;
        }
        .input-right-btn:hover { color: #333; }

        .error-msg {
          font-size: 0.75rem;
          color: #e53935;
          margin-top: 5px;
          font-weight: 500;
        }

        .forgot-row {
          display: flex;
          justify-content: flex-end;
          margin-top: -10px;
          margin-bottom: 22px;
        }

        .forgot-link {
          font-size: 0.78rem;
          color: #888;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.15s;
        }
        .forgot-link:hover { color: #111; }

        .submit-btn {
          width: 100%;
          padding: 12px 20px;
          background: #0a0a0a;
          color: #fff;
          font-family: 'Open Sans', sans-serif;
          font-size: 0.88rem;
          font-weight: 600;
          letter-spacing: 0.01em;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background 0.18s, transform 0.12s, box-shadow 0.18s;
          box-shadow: 0 2px 12px rgba(0,0,0,0.12);
        }

        .submit-btn:hover:not(:disabled) {
          background: #222;
          box-shadow: 0 4px 20px rgba(0,0,0,0.18);
          transform: translateY(-1px);
        }

        .submit-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spinner {
          width: 15px;
          height: 15px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .divider-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 22px 0;
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: #ebebeb;
        }

        .divider-text {
          font-size: 0.75rem;
          color: #ccc;
          font-weight: 500;
        }

        .register-row {
          text-align: center;
          font-size: 0.83rem;
          color: #999;
          font-weight: 400;
        }

        .register-link {
          color: #0a0a0a;
          font-weight: 700;
          text-decoration: none;
          transition: opacity 0.15s;
        }
        .register-link:hover { opacity: 0.65; }

        .demo-hint {
          margin-top: 28px;
          padding: 10px 14px;
          background: #f7f7f7;
          border-radius: 8px;
          text-align: center;
          font-size: 0.75rem;
          color: #aaa;
        }

        .demo-hint code {
          font-family: 'Courier New', monospace;
          color: #555;
          font-size: 0.73rem;
        }

        @media (max-width: 700px) {
          .login-panel-left { display: none; }
          .login-panel-right { padding: 32px 24px; }
        }
      `}</style>

      <div className="login-root">
        {/* Left panel */}
        <motion.div
          className="login-panel-left"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <div className="left-brand">
            <h1 className="left-brand-name">
              SQL<span>Pilot</span>
            </h1>
            <div className="left-divider" />
            <p className="left-tagline">
              AI-powered SQL query engine for modern data teams.
            </p>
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
        <div className="login-panel-right">
          <motion.div
            className="login-form-container"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
          >
            <div className="form-header">
              <h2 className="form-title">Welcome back</h2>
              <p className="form-subtitle">Sign in to your SQLPilot account</p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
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
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className={`form-input${errors.password ? ' error' : ''}`}
                    style={{ paddingRight: '38px' }}
                  />
                  <button
                    type="button"
                    className="input-right-btn"
                    onClick={() => setShowPass(!showPass)}
                  >
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {errors.password && <p className="error-msg">{errors.password}</p>}
              </div>

              <div className="forgot-row">
                <a href="#" className="forgot-link">Forgot password?</a>
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? (
                  <><span className="spinner" /> Signing in…</>
                ) : (
                  <>Sign In <ArrowRight size={15} /></>
                )}
              </button>
            </form>

            <div className="divider-row">
              <div className="divider-line" />
              <span className="divider-text">or</span>
              <div className="divider-line" />
            </div>

            <p className="register-row">
              Don't have an account?{' '}
              <Link to="/register" className="register-link">Create one</Link>
            </p>

            <div className="demo-hint">
              Admin demo: <code>admin@sqlpilot.dev</code>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}