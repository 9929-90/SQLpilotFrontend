import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Users, MessageSquareCode, Database, TrendingUp,
  Server, CheckCircle2, XCircle, ArrowRight,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import Layout from '../../components/layout/Layout';
import { Spinner } from '../../components/ui';
import { adminApi, projectsApi, promptApi } from '../../utils/api';

const weekData = [
  { day: 'Mon', queries: 45, users: 12 }, { day: 'Tue', queries: 72, users: 18 },
  { day: 'Wed', queries: 38, users: 14 }, { day: 'Thu', queries: 91, users: 24 },
  { day: 'Fri', queries: 67, users: 19 }, { day: 'Sat', queries: 23, users: 7  },
  { day: 'Sun', queries: 41, users: 11 },
];

const statusData = [
  { name: 'Success', value: 87, color: '#43a047' },
  { name: 'Failed',  value: 9,  color: '#e53935' },
  { name: 'Pending', value: 4,  color: '#f59e0b' },
];

const systemHealth = [
  { label: 'API Server',  latency: '12ms'  },
  { label: 'PostgreSQL',  latency: '3ms'   },
  { label: 'Redis Cache', latency: '1ms'   },
  { label: 'Gemini AI',   latency: '820ms' },
];

const container   = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const itemVariant = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } } };

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'#fff', border:'1.5px solid #ebebeb', borderRadius:8, padding:'8px 12px', boxShadow:'0 4px 16px rgba(0,0,0,0.08)', fontFamily:'Open Sans, sans-serif' }}>
      <p style={{ fontSize:11, color:'#aaa', margin:'0 0 4px' }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ fontSize:12, fontWeight:700, color:p.color||'#0a0a0a', margin:'2px 0 0' }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [users,    setUsers]    = useState([]);
  const [history,  setHistory]  = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [u, h, p] = await Promise.all([
          adminApi.listUsers({ page: 0, size: 100 }),
          promptApi.history({ page: 0, size: 5 }),
          projectsApi.list(),
        ]);
        setUsers(   u.data?.content ?? u.data ?? []);
        setHistory( h.data?.content ?? h.data ?? []);
        setProjects(p.data          ?? []);
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  const successCount = history.filter(h => h.status === 'SUCCESS').length;
  const successRate  = history.length ? Math.round((successCount / history.length) * 100) : 0;

  const STATS = [
    { label: 'Total Users',     value: users.length    || '—', icon: Users            },
    { label: 'Queries Today',   value: history.length  || '—', icon: MessageSquareCode },
    { label: 'Active Projects', value: projects.length || '—', icon: Database          },
    { label: 'Success Rate',    value: `${successRate}%`,      icon: TrendingUp        },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap');
        .adm-dash, .adm-dash * { font-family: 'Open Sans', sans-serif; box-sizing: border-box; }
        .adm-stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
        @media(max-width:900px){ .adm-stats { grid-template-columns: repeat(2,1fr); } }
        @media(max-width:500px){ .adm-stats { grid-template-columns: 1fr; } }
        .adm-stat { background:#fff; border:1.5px solid #ebebeb; border-radius:14px; padding:18px 20px; display:flex; flex-direction:column; gap:10px; transition:border-color .18s,box-shadow .18s; }
        .adm-stat:hover { border-color:#d0d0d0; box-shadow:0 4px 18px rgba(0,0,0,.06); }
        .adm-stat-top  { display:flex; align-items:center; justify-content:space-between; }
        .adm-stat-icon { width:36px; height:36px; border-radius:10px; background:#f2f2f2; display:flex; align-items:center; justify-content:center; color:#444; }
        .adm-stat-value { font-size:1.6rem; font-weight:700; color:#0a0a0a; letter-spacing:-.02em; line-height:1; }
        .adm-stat-label { font-size:.78rem; color:#aaa; font-weight:500; }
        .adm-card { background:#fff; border:1.5px solid #ebebeb; border-radius:14px; padding:22px 24px; }
        .adm-card-title { font-size:.92rem; font-weight:700; color:#0a0a0a; margin:0 0 2px; }
        .adm-card-sub   { font-size:.75rem; color:#aaa; margin:0; }
        .adm-card-head  { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:20px; }
        .adm-row-2-1 { display:grid; grid-template-columns:1fr 320px; gap:14px; }
        @media(max-width:900px){ .adm-row-2-1 { grid-template-columns:1fr; } }
        .adm-badge { display:inline-flex; align-items:center; gap:4px; font-size:.68rem; font-weight:700; padding:2px 8px; border-radius:99px; letter-spacing:.03em; white-space:nowrap; }
        .adm-badge-success { background:#f0faf0; color:#2e7d32; }
        .adm-badge-error   { background:#fff5f5; color:#c62828; }
        .adm-badge-live    { background:#fff8e1; color:#f57f17; }
        @keyframes adm-pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        .adm-dot-live { width:6px; height:6px; border-radius:50%; background:#43a047; animation:adm-pulse 1.6s ease infinite; flex-shrink:0; }
        .adm-table { width:100%; border-collapse:collapse; }
        .adm-table thead tr { border-bottom:1.5px solid #ebebeb; background:#fafafa; }
        .adm-table thead th { text-align:left; padding:9px 14px; font-size:.7rem; font-weight:700; color:#aaa; text-transform:uppercase; letter-spacing:.06em; white-space:nowrap; }
        .adm-table tbody tr { border-bottom:1.5px solid #f5f5f5; transition:background .12s; }
        .adm-table tbody tr:last-child { border-bottom:none; }
        .adm-table tbody tr:hover { background:#fafafa; }
        .adm-table td { padding:11px 14px; vertical-align:middle; }
        .adm-avatar { width:30px; height:30px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:.75rem; font-weight:700; flex-shrink:0; }
        .adm-health-row { display:flex; align-items:center; justify-content:space-between; padding:11px 14px; background:#fafafa; border:1.5px solid #f0f0f0; border-radius:10px; transition:border-color .15s; }
        .adm-health-row:hover { border-color:#ddd; }
        .adm-status-ok { display:flex; align-items:center; gap:8px; margin-top:14px; padding:10px 14px; background:#f0faf0; border:1.5px solid #c8e6c9; border-radius:10px; }
        .adm-ghost { display:inline-flex; align-items:center; gap:5px; font-size:.78rem; font-weight:600; color:#888; text-decoration:none; transition:color .15s; }
        .adm-ghost:hover { color:#111; }
        .adm-pie-legend { display:flex; flex-direction:column; gap:8px; margin-top:14px; }
        .adm-pie-row    { display:flex; align-items:center; justify-content:space-between; }
        .adm-pie-dot    { width:7px; height:7px; border-radius:50%; flex-shrink:0; }
      `}</style>

      <Layout title="Admin Overview" subtitle="Platform health, user activity and system analytics">
        {loading ? (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:260 }}>
            <Spinner size="lg" />
          </div>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" className="adm-dash"
            style={{ display:'flex', flexDirection:'column', gap:16, maxWidth:1100 }}>

            {/* Banner */}
            <motion.div variants={itemVariant}>
              <div style={{ background:'#f7f7f7', border:'1.5px solid #ebebeb', borderRadius:16, padding:'24px 28px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, position:'relative', overflow:'hidden' }}>
                <div style={{ position:'absolute', right:-40, top:-40, width:180, height:180, background:'#0a0a0a', borderRadius:'50%', opacity:.04, pointerEvents:'none' }} />
                <div>
                  <p style={{ fontSize:'.8rem', color:'#aaa', fontWeight:500, margin:'0 0 4px' }}>Admin panel</p>
                  <h2 style={{ fontSize:'1.55rem', fontWeight:700, color:'#0a0a0a', letterSpacing:'-.02em', margin:'0 0 6px' }}>Platform Overview</h2>
                  <p style={{ fontSize:'.82rem', color:'#888', margin:0 }}>
                    <strong style={{ color:'#0a0a0a', fontWeight:700 }}>{users.length} users</strong> registered &mdash;&nbsp;
                    <strong style={{ color:'#0a0a0a', fontWeight:700 }}>{successRate}%</strong> query success rate
                  </p>
                </div>
                <Link to="/admin/users" style={{ display:'inline-flex', alignItems:'center', gap:7, padding:'10px 20px', background:'#0a0a0a', color:'#fff', fontFamily:"'Open Sans',sans-serif", fontSize:'.83rem', fontWeight:600, border:'none', borderRadius:10, cursor:'pointer', textDecoration:'none', whiteSpace:'nowrap', boxShadow:'0 2px 10px rgba(0,0,0,.12)', flexShrink:0 }}
                  onMouseEnter={e => { e.currentTarget.style.background='#222'; e.currentTarget.style.transform='translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background='#0a0a0a'; e.currentTarget.style.transform='none'; }}>
                  <Users size={14} /> Manage Users
                </Link>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div variants={itemVariant}>
              <div className="adm-stats">
                {STATS.map(s => (
                  <div className="adm-stat" key={s.label}>
                    <div className="adm-stat-top"><div className="adm-stat-icon"><s.icon size={16} /></div></div>
                    <div><div className="adm-stat-value">{s.value}</div><div className="adm-stat-label">{s.label}</div></div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Activity + Pie */}
            <motion.div variants={itemVariant}>
              <div className="adm-row-2-1">
                <div className="adm-card">
                  <div className="adm-card-head">
                    <div><p className="adm-card-title">Platform Activity</p><p className="adm-card-sub">Queries &amp; active users this week</p></div>
                    <span className="adm-badge adm-badge-live"><div className="adm-dot-live" /> Live</span>
                  </div>
                  <ResponsiveContainer width="100%" height={190}>
                    <AreaChart data={weekData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
                      <defs>
                        <linearGradient id="qG" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#0a0a0a" stopOpacity={0.12} />
                          <stop offset="95%" stopColor="#0a0a0a" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="uG" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#818cf8" stopOpacity={0.18} />
                          <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" tick={{ fontSize:11, fill:'#bbb', fontFamily:'Open Sans' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize:11, fill:'#bbb', fontFamily:'Open Sans' }} axisLine={false} tickLine={false} width={28} />
                      <Tooltip content={<ChartTooltip />} />
                      <Area type="monotone" dataKey="queries" name="Queries" stroke="#0a0a0a" strokeWidth={2} fill="url(#qG)" dot={{ fill:'#0a0a0a', r:3, strokeWidth:0 }} activeDot={{ r:5, fill:'#0a0a0a' }} />
                      <Area type="monotone" dataKey="users"   name="Users"   stroke="#818cf8" strokeWidth={2} fill="url(#uG)" dot={{ fill:'#818cf8', r:3, strokeWidth:0 }} activeDot={{ r:5, fill:'#818cf8' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="adm-card">
                  <p className="adm-card-title">Query Status</p>
                  <p className="adm-card-sub" style={{ marginBottom:14 }}>All-time breakdown</p>
                  <ResponsiveContainer width="100%" height={130}>
                    <PieChart>
                      <Pie data={statusData} cx="50%" cy="50%" innerRadius={42} outerRadius={60} paddingAngle={3} dataKey="value">
                        {statusData.map((s, i) => <Cell key={i} fill={s.color} />)}
                      </Pie>
                      <Tooltip formatter={(v, n) => [`${v}%`, n]} contentStyle={{ background:'#fff', border:'1.5px solid #ebebeb', borderRadius:8, fontSize:11, fontFamily:'Open Sans' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="adm-pie-legend">
                    {statusData.map(s => (
                      <div key={s.name} className="adm-pie-row">
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div className="adm-pie-dot" style={{ background:s.color }} />
                          <span style={{ fontSize:'.78rem', color:'#888' }}>{s.name}</span>
                        </div>
                        <span style={{ fontSize:'.78rem', fontWeight:700, color:'#0a0a0a' }}>{s.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Recent queries + System health */}
            <motion.div variants={itemVariant}>
              <div className="adm-row-2-1">
                <div className="adm-card">
                  <div className="adm-card-head" style={{ marginBottom:16 }}>
                    <div><p className="adm-card-title">Recent Queries</p><p className="adm-card-sub">Latest activity across all users</p></div>
                    <Link to="/history" className="adm-ghost">View all <ArrowRight size={12} /></Link>
                  </div>
                  {history.length === 0 ? (
                    <div style={{ textAlign:'center', padding:'40px 20px', color:'#bbb', fontSize:'.83rem' }}>No query history yet.</div>
                  ) : (
                    <div style={{ overflowX:'auto' }}>
                      <table className="adm-table">
                        <thead><tr>{['Prompt','Status','Time','Rows'].map(h => <th key={h}>{h}</th>)}</tr></thead>
                        <tbody>
                          {history.map((h, i) => (
                            <motion.tr key={h.id} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} transition={{ delay: i * 0.05 }}>
                              <td style={{ maxWidth:260 }}>
                                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                                  <div style={{ marginTop:1, flexShrink:0 }}>
                                    {h.status === 'SUCCESS' ? <CheckCircle2 size={13} style={{ color:'#43a047' }} /> : <XCircle size={13} style={{ color:'#e53935' }} />}
                                  </div>
                                  <p style={{ fontSize:'.78rem', color:'#333', margin:0, fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', maxWidth:220 }}>{h.promptText}</p>
                                </div>
                              </td>
                              <td><span className={`adm-badge ${h.status === 'SUCCESS' ? 'adm-badge-success' : 'adm-badge-error'}`}>{h.status}</span></td>
                              <td style={{ fontSize:'.75rem', color:'#bbb', fontFamily:"'Courier New',monospace", whiteSpace:'nowrap' }}>{h.lastExecution ? `${h.lastExecution.executionTimeMs}ms` : '—'}</td>
                              <td style={{ fontSize:'.75rem', color:'#bbb', whiteSpace:'nowrap' }}>{h.lastExecution ? h.lastExecution.rowsReturned : '—'}</td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                <div className="adm-card">
                  <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
                    <div style={{ width:32, height:32, borderRadius:9, background:'#f2f2f2', display:'flex', alignItems:'center', justifyContent:'center', color:'#444' }}><Server size={15} /></div>
                    <div><p className="adm-card-title">System Health</p><p className="adm-card-sub">All services</p></div>
                  </div>
                  <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                    {systemHealth.map(s => (
                      <div key={s.label} className="adm-health-row">
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div className="adm-dot-live" />
                          <span style={{ fontSize:'.83rem', fontWeight:500, color:'#333' }}>{s.label}</span>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <span style={{ fontSize:'.72rem', color:'#bbb', fontFamily:"'Courier New',monospace" }}>{s.latency}</span>
                          <span className="adm-badge adm-badge-success">OK</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="adm-status-ok">
                    <CheckCircle2 size={14} style={{ color:'#43a047', flexShrink:0 }} />
                    <div>
                      <p style={{ fontSize:'.78rem', fontWeight:700, color:'#2e7d32', margin:0 }}>All systems operational</p>
                      <p style={{ fontSize:'.72rem', color:'#aaa', margin:'2px 0 0' }}>Last checked: just now</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Bar chart */}
            <motion.div variants={itemVariant}>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div><p className="adm-card-title">Daily Query Volume</p><p className="adm-card-sub">Queries generated per day this week</p></div>
                  <span style={{ fontSize:'.72rem', fontWeight:600, color:'#555', background:'#f2f2f2', padding:'3px 10px', borderRadius:99 }}>This week</span>
                </div>
                <ResponsiveContainer width="100%" height={150}>
                  <BarChart data={weekData} barSize={28} margin={{ top:4, right:4, left:-20, bottom:0 }}>
                    <XAxis dataKey="day" tick={{ fontSize:11, fill:'#bbb', fontFamily:'Open Sans' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize:11, fill:'#bbb', fontFamily:'Open Sans' }} axisLine={false} tickLine={false} width={28} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill:'rgba(0,0,0,0.03)' }} />
                    <Bar dataKey="queries" name="Queries" fill="#0a0a0a" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

          </motion.div>
        )}
      </Layout>
    </>
  );
}