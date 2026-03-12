import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderOpen, MessageSquareCode, History, Database,
  TrendingUp, Clock, ArrowRight, Sparkles, CheckCircle2, XCircle, LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { projectsApi, promptApi } from '../../utils/api';
import Layout from '../../components/layout/Layout';
import { Spinner } from '../../components/ui';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const chartData = [
  { day: 'Mon', queries: 4 }, { day: 'Tue', queries: 7 },
  { day: 'Wed', queries: 3 }, { day: 'Thu', queries: 12 },
  { day: 'Fri', queries: 8 }, { day: 'Sat', queries: 2 },
  { day: 'Sun', queries: 5 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div style={{
      background: '#fff', border: '1.5px solid #ebebeb', borderRadius: 8,
      padding: '8px 12px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
      fontFamily: 'Open Sans, sans-serif'
    }}>
      <p style={{ fontSize: 11, color: '#aaa', margin: 0 }}>{label}</p>
      <p style={{ fontSize: 13, fontWeight: 700, color: '#0a0a0a', margin: '2px 0 0' }}>{payload[0].value} queries</p>
    </div>
  );
  return null;
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } }
};
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } } };

const STATS = (projects, history) => [
  { label: 'Projects',     value: projects.length, icon: FolderOpen,       change: '+12%' },
  { label: 'Queries Run',  value: history.length,  icon: MessageSquareCode, change: '+8%' },
  { label: 'Success Rate', value: '94%',            icon: TrendingUp,        change: '+3%' },
  { label: 'Avg. Time',    value: '1.2s',           icon: Clock,             change: null  },
];

const ACTIONS = [
  { to: '/query',    icon: MessageSquareCode, label: 'Generate SQL',  desc: 'Natural language → SQL' },
  { to: '/projects', icon: FolderOpen,        label: 'New Project',   desc: 'Organise your queries'  },
  { to: '/schemas',  icon: Database,          label: 'Upload Schema', desc: 'Add your DB schema'     },
  { to: '/history',  icon: History,           label: 'View History',  desc: 'Past queries & results' },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects]     = useState([]);
  const [history, setHistory]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [p, h] = await Promise.all([
          projectsApi.list(),
          promptApi.history({ page: 0, size: 5 }),
        ]);
        setProjects(p.data?.data || p.data || []);
        setHistory(h.data?.data?.content || h.data?.content || []);
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch {
      // AuthContext swallows errors and always clears state, so this path
      // is only reached if navigate itself fails — safe to ignore.
    }
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap');

        .dash-root, .dash-root * {
          font-family: 'Open Sans', sans-serif;
          box-sizing: border-box;
        }

        /* ── Welcome banner ── */
        .dash-banner {
          background: #f7f7f7;
          border: 1.5px solid #ebebeb;
          border-radius: 16px;
          padding: 24px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          position: relative;
          overflow: hidden;
        }
        .dash-banner::before {
          content: '';
          position: absolute;
          right: -40px; top: -40px;
          width: 180px; height: 180px;
          background: #0a0a0a;
          border-radius: 50%;
          opacity: 0.04;
        }

        .banner-greeting { font-size: 0.8rem; color: #aaa; font-weight: 500; margin: 0 0 4px; }
        .banner-name     { font-size: 1.55rem; font-weight: 700; color: #0a0a0a; letter-spacing: -0.02em; margin: 0 0 6px; }
        .banner-sub      { font-size: 0.82rem; color: #888; margin: 0; }
        .banner-sub strong { color: #0a0a0a; font-weight: 700; }

        /* Primary CTA */
        .banner-btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 10px 20px;
          background: #0a0a0a; color: #fff;
          font-family: 'Open Sans', sans-serif; font-size: 0.83rem; font-weight: 600;
          border: none; border-radius: 10px; cursor: pointer; text-decoration: none;
          white-space: nowrap;
          transition: background 0.18s, transform 0.12s, box-shadow 0.18s;
          box-shadow: 0 2px 10px rgba(0,0,0,0.12);
          flex-shrink: 0;
        }
        .banner-btn:hover { background: #222; transform: translateY(-1px); box-shadow: 0 4px 18px rgba(0,0,0,0.18); }

        /* Logout button — sits next to the CTA, matches outline-btn style */
        .logout-btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 10px 18px;
          background: #fff; color: #555;
          font-family: 'Open Sans', sans-serif; font-size: 0.83rem; font-weight: 600;
          border: 1.5px solid #e0e0e0; border-radius: 10px; cursor: pointer;
          white-space: nowrap;
          transition: border-color 0.18s, color 0.18s, background 0.18s, transform 0.12s;
          flex-shrink: 0;
        }
        .logout-btn:hover:not(:disabled) {
          border-color: #e53935; color: #e53935; background: #fff5f5;
          transform: translateY(-1px);
        }
        .logout-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        /* ── Stat cards ── */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
        }
        @media (max-width: 900px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 500px) { .stats-grid { grid-template-columns: 1fr; } }

        .stat-card {
          background: #fff; border: 1.5px solid #ebebeb; border-radius: 14px;
          padding: 18px 20px; display: flex; flex-direction: column; gap: 10px;
          transition: border-color 0.18s, box-shadow 0.18s;
        }
        .stat-card:hover { border-color: #d0d0d0; box-shadow: 0 4px 18px rgba(0,0,0,0.06); }

        .stat-top   { display: flex; align-items: center; justify-content: space-between; }
        .stat-icon  { width: 36px; height: 36px; border-radius: 10px; background: #f2f2f2; display: flex; align-items: center; justify-content: center; color: #444; }
        .stat-change { font-size: 0.72rem; font-weight: 600; color: #43a047; background: #f1f8f1; padding: 2px 7px; border-radius: 99px; }
        .stat-value { font-size: 1.6rem; font-weight: 700; color: #0a0a0a; letter-spacing: -0.02em; line-height: 1; }
        .stat-label { font-size: 0.78rem; color: #aaa; font-weight: 500; }

        /* ── Mid row ── */
        .mid-row { display: grid; grid-template-columns: 1fr 320px; gap: 14px; }
        @media (max-width: 900px) { .mid-row { grid-template-columns: 1fr; } }

        /* ── Cards ── */
        .dash-card { background: #fff; border: 1.5px solid #ebebeb; border-radius: 14px; padding: 22px 24px; }
        .card-title { font-size: 0.92rem; font-weight: 700; color: #0a0a0a; margin: 0 0 2px; }
        .card-sub   { font-size: 0.75rem; color: #aaa; margin: 0; }
        .card-head  { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; }
        .week-badge { font-size: 0.72rem; font-weight: 600; color: #555; background: #f2f2f2; padding: 3px 10px; border-radius: 99px; }

        /* ── Quick actions ── */
        .action-item {
          display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 10px;
          border: 1.5px solid transparent; text-decoration: none;
          transition: background 0.15s, border-color 0.15s; cursor: pointer;
        }
        .action-item:hover { background: #f7f7f7; border-color: #ebebeb; }
        .action-icon  { width: 34px; height: 34px; border-radius: 9px; background: #f2f2f2; display: flex; align-items: center; justify-content: center; color: #444; flex-shrink: 0; }
        .action-label { font-size: 0.83rem; font-weight: 600; color: #111; margin: 0 0 1px; }
        .action-desc  { font-size: 0.74rem; color: #bbb; margin: 0; }
        .action-arrow { margin-left: auto; color: #ccc; flex-shrink: 0; transition: color 0.15s, transform 0.15s; }
        .action-item:hover .action-arrow { color: #888; transform: translateX(2px); }

        /* ── Recent queries ── */
        .query-item {
          display: flex; align-items: flex-start; gap: 12px; padding: 12px 14px; border-radius: 10px;
          background: #fafafa; border: 1.5px solid #f0f0f0; transition: border-color 0.15s; margin-bottom: 8px;
        }
        .query-item:last-child { margin-bottom: 0; }
        .query-item:hover { border-color: #ddd; }
        .query-text { font-size: 0.83rem; color: #222; margin: 0 0 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .query-sql  { font-size: 0.72rem; color: #bbb; font-family: 'Courier New', monospace; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .status-badge   { font-size: 0.68rem; font-weight: 700; padding: 2px 8px; border-radius: 99px; flex-shrink: 0; letter-spacing: 0.03em; }
        .status-success { background: #f0faf0; color: #2e7d32; }
        .status-error   { background: #fff5f5; color: #c62828; }

        .empty-state   { text-align: center; padding: 40px 20px; color: #bbb; }
        .empty-state p { font-size: 0.83rem; margin: 10px 0 16px; }
        .ghost-link  { display: inline-flex; align-items: center; gap: 5px; font-size: 0.78rem; font-weight: 600; color: #888; text-decoration: none; transition: color 0.15s; }
        .ghost-link:hover { color: #111; }
        .outline-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border: 1.5px solid #ddd; border-radius: 8px; font-family: 'Open Sans', sans-serif; font-size: 0.78rem; font-weight: 600; color: #444; background: #fff; text-decoration: none; cursor: pointer; transition: border-color 0.15s, color 0.15s; }
        .outline-btn:hover { border-color: #111; color: #111; }

        /* ── Projects grid ── */
        .projects-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
        @media (max-width: 900px) { .projects-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 500px) { .projects-grid { grid-template-columns: 1fr; } }

        .project-card { background: #fff; border: 1.5px solid #ebebeb; border-radius: 14px; padding: 18px; text-decoration: none; transition: border-color 0.18s, box-shadow 0.18s, transform 0.18s; display: block; }
        .project-card:hover { border-color: #bbb; box-shadow: 0 6px 20px rgba(0,0,0,0.07); transform: translateY(-2px); }
        .project-icon { width: 36px; height: 36px; border-radius: 10px; background: #f2f2f2; display: flex; align-items: center; justify-content: center; color: #444; margin-bottom: 12px; }
        .project-top  { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; }
        .project-name { font-size: 0.87rem; font-weight: 700; color: #111; margin: 0 0 4px; }
        .project-desc { font-size: 0.75rem; color: #bbb; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .schema-badge { font-size: 0.68rem; font-weight: 700; padding: 2px 8px; border-radius: 99px; flex-shrink: 0; }
        .schema-yes   { background: #f0faf0; color: #2e7d32; }
        .schema-no    { background: #fff8e1; color: #f57f17; }

        .section-head  { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
        .section-title { font-size: 0.92rem; font-weight: 700; color: #0a0a0a; margin: 0; }

        /* Spinner inside logout button */
        @keyframes spin { to { transform: rotate(360deg); } }
        .btn-spinner {
          width: 12px; height: 12px; border: 2px solid #ddd;
          border-top-color: #aaa; border-radius: 50%;
          animation: spin 0.7s linear infinite; flex-shrink: 0;
        }
      `}</style>

      <Layout title="Dashboard" subtitle="Your AI query workspace">
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 260 }}>
            <Spinner size="lg" />
          </div>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" className="dash-root" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1100 }}>

            {/* Welcome banner */}
            <motion.div variants={item}>
              <div className="dash-banner">
                <div>
                  <p className="banner-greeting">{greeting},</p>
                  <h2 className="banner-name">{user?.username}</h2>
                  <p className="banner-sub">
                    You have <strong>{projects.length} projects</strong> and <strong>{history.length}</strong> recent queries
                  </p>
                </div>

                {/* Button group — New Query + Logout side by side */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <Link to="/query" className="banner-btn">
                    <Sparkles size={14} /> New Query
                  </Link>
                  <button
                    className="logout-btn"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    title="Sign out"
                  >
                    {loggingOut
                      ? <><div className="btn-spinner" /> Signing out…</>
                      : <><LogOut size={14} /> Sign out</>
                    }
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div variants={item}>
              <div className="stats-grid">
                {STATS(projects, history).map((s) => (
                  <div className="stat-card" key={s.label}>
                    <div className="stat-top">
                      <div className="stat-icon"><s.icon size={16} /></div>
                      {s.change && <span className="stat-change">{s.change}</span>}
                    </div>
                    <div>
                      <div className="stat-value">{s.value}</div>
                      <div className="stat-label">{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Chart + Quick actions */}
            <motion.div variants={item}>
              <div className="mid-row">
                <div className="dash-card">
                  <div className="card-head">
                    <div>
                      <p className="card-title">Query Activity</p>
                      <p className="card-sub">Last 7 days</p>
                    </div>
                    <span className="week-badge">This week</span>
                  </div>
                  <ResponsiveContainer width="100%" height={170}>
                    <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="qGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#0a0a0a" stopOpacity={0.12} />
                          <stop offset="95%" stopColor="#0a0a0a" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#bbb', fontFamily: 'Open Sans' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#bbb', fontFamily: 'Open Sans' }} axisLine={false} tickLine={false} width={28} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="queries" stroke="#0a0a0a" strokeWidth={2} fill="url(#qGrad)"
                        dot={{ fill: '#0a0a0a', r: 3, strokeWidth: 0 }} activeDot={{ r: 5, fill: '#0a0a0a' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="dash-card">
                  <p className="card-title" style={{ marginBottom: 14 }}>Quick Actions</p>
                  <div>
                    {ACTIONS.map((a) => (
                      <Link key={a.to} to={a.to} className="action-item">
                        <div className="action-icon"><a.icon size={15} /></div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p className="action-label">{a.label}</p>
                          <p className="action-desc">{a.desc}</p>
                        </div>
                        <ArrowRight size={13} className="action-arrow" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Recent queries */}
            <motion.div variants={item}>
              <div className="dash-card">
                <div className="card-head" style={{ marginBottom: 16 }}>
                  <p className="card-title">Recent Queries</p>
                  <Link to="/history" className="ghost-link">View all <ArrowRight size={12} /></Link>
                </div>
                {history.length === 0 ? (
                  <div className="empty-state">
                    <MessageSquareCode size={30} style={{ color: '#ddd', margin: '0 auto' }} />
                    <p>No queries yet — generate your first SQL!</p>
                    <Link to="/query" className="outline-btn">Get started</Link>
                  </div>
                ) : (
                  <div>
                    {history.map((h, i) => (
                      <motion.div
                        key={h.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="query-item"
                      >
                        <div style={{ marginTop: 2, flexShrink: 0 }}>
                          {h.status === 'SUCCESS'
                            ? <CheckCircle2 size={14} style={{ color: '#43a047' }} />
                            : <XCircle     size={14} style={{ color: '#e53935' }} />}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p className="query-text">{h.promptText}</p>
                          {h.generatedSql && (
                            <p className="query-sql">{h.generatedSql.slice(0, 70)}...</p>
                          )}
                        </div>
                        <span className={`status-badge ${h.status === 'SUCCESS' ? 'status-success' : 'status-error'}`}>
                          {h.status}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Projects grid */}
            {projects.length > 0 && (
              <motion.div variants={item}>
                <div className="section-head">
                  <h3 className="section-title">Your Projects</h3>
                  <Link to="/projects" className="ghost-link">View all <ArrowRight size={12} /></Link>
                </div>
                <div className="projects-grid">
                  {projects.slice(0, 3).map((p, i) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                    >
                      <Link to={`/projects/${p.id}`} className="project-card">
                        <div className="project-top">
                          <div className="project-icon"><FolderOpen size={16} /></div>
                          <span className={`schema-badge ${p.hasSchema ? 'schema-yes' : 'schema-no'}`}>
                            {p.hasSchema ? 'Schema ✓' : 'No schema'}
                          </span>
                        </div>
                        <p className="project-name">{p.name}</p>
                        {p.description && <p className="project-desc">{p.description}</p>}
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

          </motion.div>
        )}
      </Layout>
    </>
  );
}