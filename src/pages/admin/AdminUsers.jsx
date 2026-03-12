import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, Shield, UserCheck, UserX, MoreVertical } from 'lucide-react';
import Layout from '../../components/layout/Layout';
import { Spinner } from '../../components/ui';
import { adminApi } from '../../utils/api';
import toast from 'react-hot-toast';

const avatarStyle = (role) => role === 'ADMIN'
  ? { background: '#0a0a0a', color: '#fff' }
  : { background: '#f2f2f2', color: '#444' };

const container   = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const itemVariant = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } } };

const TABLE_HEADS = ['User', 'Role', 'Status', 'Joined', 'Actions'];

export default function AdminUsers() {
  const [users,         setUsers]         = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [search,        setSearch]        = useState('');
  const [roleFilter,    setRoleFilter]    = useState('ALL');
  const [statusFilter,  setStatusFilter]  = useState('ALL');
  const [togglingId,    setTogglingId]    = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminApi.listUsers({ page: 0, size: 100 });
        setUsers(res.data?.content ?? res.data ?? []);
      } catch {
        toast.error('Failed to load users');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleToggle = async (u) => {
    setTogglingId(u.id);
    try {
      await adminApi.toggleStatus(u.id);
      setUsers(prev => prev.map(x =>
        x.id === u.id ? { ...x, status: x.status === 'active' ? 'inactive' : 'active' } : x
      ));
      toast.success(`${u.username} ${u.status === 'active' ? 'deactivated' : 'activated'}`);
    } catch {
      toast.error('Failed to update user status');
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = users.filter((u) => {
    const s = search.toLowerCase();
    return (
      (u.username?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s)) &&
      (roleFilter   === 'ALL' || u.role   === roleFilter) &&
      (statusFilter === 'ALL' || u.status === statusFilter)
    );
  });

  const STATS = [
    { label: 'Total Users', value: users.length },
    { label: 'Active',      value: users.filter(u => u.status === 'active').length },
    { label: 'Inactive',    value: users.filter(u => u.status === 'inactive').length },
    { label: 'Admins',      value: users.filter(u => u.role === 'ADMIN').length },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap');
        .adm-root, .adm-root * { font-family: 'Open Sans', sans-serif; box-sizing: border-box; }

        .adm-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        @media (max-width: 900px) { .adm-stats { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 500px) { .adm-stats { grid-template-columns: 1fr; } }

        .adm-stat-card { background: #fff; border: 1.5px solid #ebebeb; border-radius: 14px; padding: 18px 20px; display: flex; flex-direction: column; gap: 10px; transition: border-color 0.18s, box-shadow 0.18s; }
        .adm-stat-card:hover { border-color: #d0d0d0; box-shadow: 0 4px 18px rgba(0,0,0,0.06); }
        .adm-stat-value { font-size: 1.6rem; font-weight: 700; color: #0a0a0a; letter-spacing: -0.02em; line-height: 1; }
        .adm-stat-label { font-size: 0.78rem; color: #aaa; font-weight: 500; margin-top: 2px; }

        .adm-card { background: #fff; border: 1.5px solid #ebebeb; border-radius: 14px; padding: 22px 24px; }

        .adm-search-wrap { position: relative; flex: 1; max-width: 300px; }
        .adm-search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: #ccc; pointer-events: none; }
        .adm-search-input { width: 100%; background: #fafafa; border: 1.5px solid #ebebeb; border-radius: 10px; padding: 8px 12px 8px 32px; font-family: 'Open Sans', sans-serif; font-size: 0.83rem; color: #333; outline: none; transition: border-color 0.15s; }
        .adm-search-input::placeholder { color: #ccc; }
        .adm-search-input:focus { border-color: #aaa; }

        .adm-filter-group { display: flex; align-items: center; gap: 2px; background: #fafafa; border: 1.5px solid #ebebeb; border-radius: 10px; padding: 3px; }
        .adm-filter-btn { padding: 5px 14px; border-radius: 8px; border: none; font-family: 'Open Sans', sans-serif; font-size: 0.78rem; font-weight: 600; cursor: pointer; transition: all 0.15s; text-transform: capitalize; }
        .adm-filter-btn.active { background: #0a0a0a; color: #fff; }
        .adm-filter-btn:not(.active) { background: transparent; color: #aaa; }
        .adm-filter-btn:not(.active):hover { color: #333; }

        .adm-table { width: 100%; border-collapse: collapse; }
        .adm-table thead tr { border-bottom: 1.5px solid #ebebeb; background: #fafafa; }
        .adm-table thead th { text-align: left; padding: 10px 16px; font-size: 0.72rem; font-weight: 700; color: #aaa; text-transform: uppercase; letter-spacing: 0.06em; white-space: nowrap; }
        .adm-table tbody tr { border-bottom: 1.5px solid #f5f5f5; transition: background 0.12s; }
        .adm-table tbody tr:last-child { border-bottom: none; }
        .adm-table tbody tr:hover { background: #fafafa; }
        .adm-table tbody tr:hover .adm-row-actions { opacity: 1; }
        .adm-table td { padding: 12px 16px; vertical-align: middle; }

        .adm-avatar { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 0.83rem; font-weight: 700; flex-shrink: 0; }

        .adm-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 0.68rem; font-weight: 700; padding: 2px 8px; border-radius: 99px; letter-spacing: 0.03em; white-space: nowrap; }
        .adm-badge-admin    { background: #0a0a0a; color: #fff; }
        .adm-badge-user     { background: #f2f2f2; color: #555; }
        .adm-badge-active   { background: #f0faf0; color: #2e7d32; }
        .adm-badge-inactive { background: #f5f5f5; color: #aaa; }

        .adm-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
        .adm-dot-active   { background: #43a047; }
        .adm-dot-inactive { background: #ccc; }

        .adm-row-actions { display: flex; align-items: center; gap: 4px; opacity: 0; transition: opacity 0.15s; }
        .adm-icon-btn { width: 28px; height: 28px; border-radius: 8px; border: none; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #bbb; transition: background 0.15s, color 0.15s; }
        .adm-icon-btn:hover { background: #f2f2f2; color: #333; }
        .adm-icon-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        .adm-empty { text-align: center; padding: 50px 20px; color: #bbb; font-size: 0.83rem; }

        @keyframes spin { to { transform: rotate(360deg); } }
        .adm-spinner { width: 11px; height: 11px; border: 2px solid #eee; border-top-color: #aaa; border-radius: 50%; animation: spin 0.6s linear infinite; }
      `}</style>

      <Layout title="User Management" subtitle="View and manage all registered users">
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 260 }}>
            <Spinner size="lg" />
          </div>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" className="adm-root"
            style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1100 }}>

            {/* Banner */}
            <motion.div variants={itemVariant}>
              <div style={{ background: '#f7f7f7', border: '1.5px solid #ebebeb', borderRadius: 16, padding: '24px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', right: -40, top: -40, width: 180, height: 180, background: '#0a0a0a', borderRadius: '50%', opacity: 0.04, pointerEvents: 'none' }} />
                <div>
                  <p style={{ fontSize: '0.8rem', color: '#aaa', fontWeight: 500, margin: '0 0 4px' }}>Admin panel</p>
                  <h2 style={{ fontSize: '1.55rem', fontWeight: 700, color: '#0a0a0a', letterSpacing: '-0.02em', margin: '0 0 6px' }}>User Management</h2>
                  <p style={{ fontSize: '0.82rem', color: '#888', margin: 0 }}>
                    <strong style={{ color: '#0a0a0a', fontWeight: 700 }}>{users.length} users</strong> registered &mdash;&nbsp;
                    <strong style={{ color: '#0a0a0a', fontWeight: 700 }}>{users.filter(u => u.status === 'active').length}</strong> currently active
                  </p>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 20px', background: '#0a0a0a', color: '#fff', fontFamily: "'Open Sans', sans-serif", fontSize: '0.83rem', fontWeight: 600, borderRadius: 10, whiteSpace: 'nowrap', boxShadow: '0 2px 10px rgba(0,0,0,0.12)', flexShrink: 0 }}>
                  <Users size={14} /> Manage Users
                </div>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div variants={itemVariant}>
              <div className="adm-stats">
                {STATS.map(s => (
                  <div className="adm-stat-card" key={s.label}>
                    <div className="adm-stat-value">{s.value}</div>
                    <div className="adm-stat-label">{s.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Table */}
            <motion.div variants={itemVariant}>
              <div className="adm-card">
                {/* Header + filters */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <p style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0a0a0a', margin: '0 0 2px' }}>All Users</p>
                    <p style={{ fontSize: '0.75rem', color: '#aaa', margin: 0 }}>Showing {filtered.length} of {users.length} users</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <div className="adm-search-wrap">
                      <Search size={13} className="adm-search-icon" />
                      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users…" className="adm-search-input" />
                    </div>
                    <div className="adm-filter-group">
                      {['ALL', 'USER', 'ADMIN'].map(r => (
                        <button key={r} onClick={() => setRoleFilter(r)} className={`adm-filter-btn ${roleFilter === r ? 'active' : ''}`}>{r}</button>
                      ))}
                    </div>
                    <div className="adm-filter-group">
                      {['ALL', 'active', 'inactive'].map(s => (
                        <button key={s} onClick={() => setStatusFilter(s)} className={`adm-filter-btn ${statusFilter === s ? 'active' : ''}`}>{s}</button>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table className="adm-table">
                    <thead>
                      <tr>{TABLE_HEADS.map(h => <th key={h}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 ? (
                        <tr><td colSpan={5}><div className="adm-empty">No users match your filters.</div></td></tr>
                      ) : filtered.map((u, i) => (
                        <motion.tr key={u.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>

                          {/* User */}
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div className="adm-avatar" style={avatarStyle(u.role)}>
                                {u.username?.[0]?.toUpperCase()}
                              </div>
                              <div>
                                <p style={{ fontSize: '0.83rem', fontWeight: 600, color: '#111', margin: '0 0 2px' }}>{u.username}</p>
                                <p style={{ fontSize: '0.72rem', color: '#bbb', margin: 0 }}>{u.email}</p>
                              </div>
                            </div>
                          </td>

                          {/* Role */}
                          <td>
                            <span className={`adm-badge ${u.role === 'ADMIN' ? 'adm-badge-admin' : 'adm-badge-user'}`}>
                              {u.role === 'ADMIN' && <Shield size={9} />}
                              {u.role}
                            </span>
                          </td>

                          {/* Status */}
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <div className={`adm-dot ${u.status === 'active' ? 'adm-dot-active' : 'adm-dot-inactive'}`} />
                              <span className={`adm-badge ${u.status === 'active' ? 'adm-badge-active' : 'adm-badge-inactive'}`}>{u.status}</span>
                            </div>
                          </td>

                          {/* Joined — backend sends joinedAt */}
                          <td style={{ fontSize: '0.78rem', color: '#bbb' }}>
                            {u.joinedAt ? new Date(u.joinedAt).toLocaleDateString() : '—'}
                          </td>

                          {/* Actions */}
                          <td>
                            <div className="adm-row-actions">
                              <button
                                className="adm-icon-btn"
                                title={u.status === 'active' ? 'Deactivate' : 'Activate'}
                                onClick={() => handleToggle(u)}
                                disabled={togglingId === u.id}
                              >
                                {togglingId === u.id
                                  ? <div className="adm-spinner" />
                                  : u.status === 'active' ? <UserX size={13} /> : <UserCheck size={13} />}
                              </button>
                            </div>
                          </td>

                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>

          </motion.div>
        )}
      </Layout>
    </>
  );
}