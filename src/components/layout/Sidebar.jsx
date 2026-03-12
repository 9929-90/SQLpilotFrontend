import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FolderOpen, Database, MessageSquareCode,
  History, Settings, ChevronLeft, ChevronRight,
  Users, BarChart3, Shield, Terminal, LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

/* ─────────────────────────────────────────────
   Single nav link
───────────────────────────────────────────── */
const NavItem = ({ to, icon: Icon, label, collapsed }) => {
  const { pathname } = useLocation();
  const active = pathname === to || pathname.startsWith(to + '/');

  return (
    <Link to={to} style={{ textDecoration: 'none', display: 'block' }}>
      <div
        className={`nav-item ${active ? 'nav-item--active' : ''}`}
        title={collapsed ? label : undefined}
      >
        <Icon size={16} className="nav-icon" />
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.18 }}
              className="nav-label"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
        {/* Collapsed tooltip */}
        {collapsed && <span className="nav-tooltip">{label}</span>}
        {/* Active dot */}
        {active && (
          <motion.span
            layoutId="active-dot"
            className="nav-dot"
          />
        )}
      </div>
    </Link>
  );
};

/* ─────────────────────────────────────────────
   Section heading
───────────────────────────────────────────── */
const NavSection = ({ label, collapsed, children }) => (
  <div className="nav-section">
    <AnimatePresence initial={false}>
      {!collapsed && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="nav-section-label"
        >
          {label}
        </motion.p>
      )}
    </AnimatePresence>
    <div className="nav-section-items">{children}</div>
  </div>
);

/* ─────────────────────────────────────────────
   Main sidebar
───────────────────────────────────────────── */
export default function Sidebar() {
  const [collapsed, setCollapsed]   = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, logout, isAdmin }   = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch { /* AuthContext always clears state */ }
  };

  const userNav = [
    { to: '/dashboard', icon: LayoutDashboard,    label: 'Dashboard'       },
    { to: '/projects',  icon: FolderOpen,          label: 'Projects'        },
    { to: '/schemas',   icon: Database,             label: 'Schemas'         },
    { to: '/query',     icon: MessageSquareCode,    label: 'Query Generator' },
    { to: '/history',   icon: History,              label: 'History'         },
  ];

  const adminNav = [
    { to: '/admin',          icon: Shield,    label: 'Admin Overview' },
    { to: '/admin/users',    icon: Users,     label: 'Users'          },
    { to: '/admin/analytics',icon: BarChart3, label: 'Analytics'      },
  ];

  const avatarInitial = user?.username?.charAt(0).toUpperCase() ?? '?';

  return (
    <>
      {/* ── Scoped styles ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700&display=swap');

        /* Sidebar shell */
        .sidebar {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #0d0f14;
          border-right: 1px solid rgba(255,255,255,0.07);
          flex-shrink: 0;
          overflow: hidden;
          position: relative;
          font-family: 'Open Sans', sans-serif;
        }

        /* ── Logo bar ── */
        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 16px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          flex-shrink: 0;
        }
        .logo-icon {
          width: 32px; height: 32px; border-radius: 9px;
          background: rgba(99,102,241,0.15);
          border: 1px solid rgba(99,102,241,0.3);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; color: #818cf8;
        }
        .logo-name {
          font-size: 1rem; font-weight: 700; color: #fff;
          letter-spacing: -0.02em; line-height: 1; white-space: nowrap;
        }
        .logo-sub {
          font-size: 0.68rem; color: rgba(255,255,255,0.25);
          margin-top: 3px; white-space: nowrap;
        }

        /* ── Nav ── */
        nav.sidebar-nav {
          flex: 1;
          padding: 14px 10px;
          display: flex;
          flex-direction: column;
          gap: 22px;
          overflow-y: auto;
          overflow-x: hidden;
          scrollbar-width: none;
        }
        nav.sidebar-nav::-webkit-scrollbar { display: none; }

        .nav-section { display: flex; flex-direction: column; gap: 2px; }
        .nav-section-label {
          font-size: 0.62rem; font-weight: 700; letter-spacing: 0.1em;
          text-transform: uppercase; color: rgba(255,255,255,0.2);
          padding: 0 10px; margin-bottom: 4px; white-space: nowrap;
        }
        .nav-section-items { display: flex; flex-direction: column; gap: 1px; }

        /* Nav item */
        .nav-item {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 10px; border-radius: 9px;
          border: 1px solid transparent;
          cursor: pointer; position: relative;
          transition: background 0.15s, border-color 0.15s, color 0.15s;
          color: rgba(255,255,255,0.4);
          min-height: 38px;
        }
        .nav-item:hover {
          background: rgba(255,255,255,0.05);
          color: rgba(255,255,255,0.8);
          border-color: rgba(255,255,255,0.06);
        }
        .nav-item--active {
          background: rgba(99,102,241,0.12);
          border-color: rgba(99,102,241,0.25);
          color: #a5b4fc;
        }
        .nav-item--active .nav-icon { color: #a5b4fc; }
        .nav-item:hover .nav-icon   { color: rgba(255,255,255,0.8); }
        .nav-icon { flex-shrink: 0; color: inherit; transition: color 0.15s; }

        .nav-label {
          font-size: 0.83rem; font-weight: 500; white-space: nowrap;
          overflow: hidden; color: inherit;
        }

        .nav-dot {
          position: absolute; right: 10px;
          width: 5px; height: 5px; border-radius: 50%;
          background: #818cf8; flex-shrink: 0;
        }

        /* Tooltip shown when collapsed */
        .nav-tooltip {
          position: absolute; left: calc(100% + 10px); top: 50%;
          transform: translateY(-50%);
          background: #1e2130; border: 1px solid rgba(255,255,255,0.1);
          color: #e2e8f0; font-size: 0.75rem; font-weight: 500;
          padding: 5px 10px; border-radius: 7px; white-space: nowrap;
          pointer-events: none; opacity: 0; transition: opacity 0.15s;
          z-index: 50; box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        }
        .nav-item:hover .nav-tooltip { opacity: 1; }

        /* ── User footer ── */
        .sidebar-footer {
          padding: 10px;
          border-top: 1px solid rgba(255,255,255,0.06);
          flex-shrink: 0;
        }

        .user-row {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 10px; border-radius: 9px;
          border: 1px solid transparent;
          transition: background 0.15s, border-color 0.15s;
          min-height: 50px;
        }
        .user-row:hover {
          background: rgba(255,255,255,0.04);
          border-color: rgba(255,255,255,0.06);
        }

        .user-avatar {
          width: 28px; height: 28px; border-radius: 8px;
          background: rgba(99,102,241,0.2);
          border: 1px solid rgba(99,102,241,0.3);
          display: flex; align-items: center; justify-content: center;
          color: #a5b4fc; font-size: 0.75rem; font-weight: 700;
          flex-shrink: 0;
        }

        .user-name  { font-size: 0.8rem; font-weight: 600; color: rgba(255,255,255,0.85); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .user-role  { font-size: 0.68rem; color: rgba(255,255,255,0.25); white-space: nowrap; }

        /* Logout button */
        .logout-btn {
          display: flex; align-items: center; justify-content: center;
          width: 28px; height: 28px; border-radius: 7px; border: none;
          background: transparent; cursor: pointer; flex-shrink: 0; margin-left: auto;
          color: rgba(255,255,255,0.25);
          transition: background 0.15s, color 0.15s;
        }
        .logout-btn:hover:not(:disabled) {
          background: rgba(239,68,68,0.15);
          color: #f87171;
        }
        .logout-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        /* Collapsed logout (full-width icon button) */
        .logout-btn--collapsed {
          width: 100%; margin-left: 0;
          border-radius: 9px; padding: 9px 0;
          height: auto;
          position: relative;
        }
        .logout-btn--collapsed:hover .nav-tooltip { opacity: 1; }

        /* Collapse toggle */
        .collapse-toggle {
          position: absolute; right: -11px; top: 72px;
          width: 22px; height: 22px; border-radius: 50%;
          background: #1a1d27; border: 1px solid rgba(255,255,255,0.1);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; z-index: 10; color: rgba(255,255,255,0.3);
          transition: border-color 0.15s, color 0.15s, background 0.15s;
          box-shadow: 0 2px 8px rgba(0,0,0,0.4);
        }
        .collapse-toggle:hover { border-color: rgba(99,102,241,0.5); color: #818cf8; background: #1e2130; }

        /* Spinner */
        @keyframes spin { to { transform: rotate(360deg); } }
        .btn-spinner {
          width: 12px; height: 12px; border: 2px solid rgba(255,255,255,0.15);
          border-top-color: #f87171; border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
      `}</style>

      <motion.aside
        className="sidebar"
        animate={{ width: collapsed ? 56 : 228 }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      >
        {/* ── Logo ── */}
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Terminal size={15} />
          </div>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18 }}
              >
                <p className="logo-name">SQLPilot</p>
                <p className="logo-sub">AI Query Engine</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Nav ── */}
        <nav className="sidebar-nav">
          <NavSection label="Workspace" collapsed={collapsed}>
            {userNav.map(n => <NavItem key={n.to} {...n} collapsed={collapsed} />)}
          </NavSection>

          {isAdmin && (
            <NavSection label="Admin" collapsed={collapsed}>
              {adminNav.map(n => <NavItem key={n.to} {...n} collapsed={collapsed} />)}
            </NavSection>
          )}

          <NavSection label="Account" collapsed={collapsed}>
            <NavItem to="/settings" icon={Settings} label="Settings" collapsed={collapsed} />
          </NavSection>
        </nav>

        {/* ── User footer ── */}
        <div className="sidebar-footer">
          {collapsed ? (
            /* Collapsed: just a centred logout icon button with tooltip */
            <button
              className="logout-btn logout-btn--collapsed"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Sign out"
            >
              {loggingOut
                ? <div className="btn-spinner" />
                : <LogOut size={15} />}
              <span className="nav-tooltip">Sign out</span>
            </button>
          ) : (
            /* Expanded: avatar + name/role + logout icon */
            <div className="user-row">
              <div className="user-avatar">{avatarInitial}</div>
              <AnimatePresence initial={false}>
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.18 }}
                  style={{ overflow: 'hidden', flex: 1, minWidth: 0 }}
                >
                  <p className="user-name">{user?.username}</p>
                  <p className="user-role">{user?.role}</p>
                </motion.div>
              </AnimatePresence>
              <button
                className="logout-btn"
                onClick={handleLogout}
                disabled={loggingOut}
                title="Sign out"
              >
                {loggingOut
                  ? <div className="btn-spinner" />
                  : <LogOut size={14} />}
              </button>
            </div>
          )}
        </div>

        {/* ── Collapse toggle ── */}
        <button
          className="collapse-toggle"
          onClick={() => setCollapsed(c => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={11} /> : <ChevronLeft size={11} />}
        </button>
      </motion.aside>
    </>
  );
}