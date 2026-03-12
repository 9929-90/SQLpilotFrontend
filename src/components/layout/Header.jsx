import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Search, X, Command } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const QUICK_LINKS = [
  { label: 'Query Generator', to: '/query',    hint: 'Generate SQL from natural language' },
  { label: 'Projects',        to: '/projects', hint: 'Manage your projects'               },
  { label: 'History',         to: '/history',  hint: 'Browse past queries'                },
  { label: 'Schemas',         to: '/schemas',  hint: 'Upload and manage schemas'          },
  { label: 'Settings',        to: '/settings', hint: 'Account preferences'                },
];

export default function Header({ title, subtitle }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query,      setQuery]      = useState('');
  const { user } = useAuth();
  const inputRef = useRef(null);
  const navigate = useNavigate();

  /* ⌘K / Ctrl+K shortcut */
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  /* Focus input when modal opens */
  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  const results = query.trim()
    ? QUICK_LINKS.filter(l =>
        l.label.toLowerCase().includes(query.toLowerCase()) ||
        l.hint.toLowerCase().includes(query.toLowerCase())
      )
    : QUICK_LINKS;

  const handleSelect = (to) => {
    setSearchOpen(false);
    navigate(to);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700&display=swap');

        .hdr-root { font-family: 'Open Sans', sans-serif; }
        .hdr-root * { box-sizing: border-box; }

        /* ── Bar ── */
        .hdr-bar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 24px;
          background: #fff;
          border-bottom: 1.5px solid #ebebeb;
          position: sticky; top: 0; z-index: 30;
        }

        .hdr-title    { font-size: 1.05rem; font-weight: 700; color: #0a0a0a; margin: 0; letter-spacing: -0.01em; }
        .hdr-subtitle { font-size: 0.75rem; color: #aaa; margin: 3px 0 0; }

        .hdr-actions { display: flex; align-items: center; gap: 8px; }

        /* Search trigger */
        .hdr-search-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 7px 12px; background: #fafafa;
          border: 1.5px solid #ebebeb; border-radius: 10px;
          cursor: pointer; transition: border-color 0.15s, background 0.15s;
          font-family: 'Open Sans', sans-serif;
        }
        .hdr-search-btn:hover { border-color: #d0d0d0; background: #f5f5f5; }
        .hdr-search-label { font-size: 0.78rem; color: #bbb; }
        .hdr-kbd {
          font-size: 0.68rem; color: #bbb; background: #f0f0f0;
          border: 1px solid #e0e0e0; border-radius: 5px;
          padding: 1px 5px; font-family: 'Courier New', monospace;
          line-height: 1.6;
        }

        /* Bell */
        .hdr-bell-btn {
          position: relative; width: 34px; height: 34px; border-radius: 10px;
          background: #fafafa; border: 1.5px solid #ebebeb;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: #888; transition: border-color 0.15s, color 0.15s;
        }
        .hdr-bell-btn:hover { border-color: #d0d0d0; color: #333; }
        .hdr-bell-dot {
          position: absolute; top: 7px; right: 7px;
          width: 7px; height: 7px; border-radius: 50%;
          background: #e53935; border: 1.5px solid #fff;
        }

        /* Avatar */
        .hdr-avatar {
          width: 34px; height: 34px; border-radius: 10px;
          background: #0a0a0a; color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.83rem; font-weight: 700; flex-shrink: 0;
          border: 1.5px solid #e0e0e0;
          text-decoration: none;
        }

        /* ── Search overlay ── */
        .hdr-overlay {
          position: fixed; inset: 0; z-index: 50;
          display: flex; align-items: flex-start; justify-content: center;
          padding-top: 80px;
        }
        .hdr-backdrop {
          position: absolute; inset: 0;
          background: rgba(10,10,10,0.35);
          backdrop-filter: blur(4px);
        }

        .hdr-modal {
          position: relative; width: 100%; max-width: 520px; margin: 0 16px;
          background: #fff; border: 1.5px solid #ebebeb;
          border-radius: 16px; overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.14);
        }

        .hdr-modal-input-row {
          display: flex; align-items: center; gap: 10px;
          padding: 14px 16px; border-bottom: 1.5px solid #f0f0f0;
        }
        .hdr-modal-input {
          flex: 1; background: transparent; border: none; outline: none;
          font-family: 'Open Sans', sans-serif; font-size: 0.92rem;
          color: #111; caret-color: #0a0a0a;
        }
        .hdr-modal-input::placeholder { color: #ccc; }

        .hdr-close-btn {
          width: 24px; height: 24px; border-radius: 6px; border: none;
          background: #f2f2f2; cursor: pointer; display: flex;
          align-items: center; justify-content: center; color: #888;
          transition: background 0.15s, color 0.15s; flex-shrink: 0;
        }
        .hdr-close-btn:hover { background: #e8e8e8; color: #333; }

        .hdr-results { padding: 8px; max-height: 320px; overflow-y: auto; }
        .hdr-results::-webkit-scrollbar { width: 4px; }
        .hdr-results::-webkit-scrollbar-track { background: transparent; }
        .hdr-results::-webkit-scrollbar-thumb { background: #eee; border-radius: 99px; }

        .hdr-result-item {
          display: flex; align-items: center; justify-content: space-between;
          padding: 9px 12px; border-radius: 9px; cursor: pointer;
          border: 1.5px solid transparent;
          transition: background 0.12s, border-color 0.12s;
          text-decoration: none;
        }
        .hdr-result-item:hover { background: #f7f7f7; border-color: #ebebeb; }

        .hdr-result-label { font-size: 0.83rem; font-weight: 600; color: #111; margin: 0 0 2px; }
        .hdr-result-hint  { font-size: 0.72rem; color: #bbb; margin: 0; }

        .hdr-result-enter {
          font-size: 0.68rem; color: #ccc; background: #f5f5f5;
          border: 1px solid #eee; border-radius: 5px;
          padding: 2px 6px; font-family: 'Courier New', monospace;
          opacity: 0; transition: opacity 0.12s; flex-shrink: 0;
        }
        .hdr-result-item:hover .hdr-result-enter { opacity: 1; }

        .hdr-empty { text-align: center; padding: 32px 16px; color: #ccc; font-size: 0.83rem; }

        .hdr-footer {
          display: flex; align-items: center; justify-content: flex-end; gap: 12px;
          padding: 8px 16px; border-top: 1.5px solid #f5f5f5;
          background: #fafafa;
        }
        .hdr-footer-hint { display: flex; align-items: center; gap: 5px; font-size: 0.7rem; color: #ccc; }
      `}</style>

      <div className="hdr-root">
        {/* ── Top bar ── */}
        <header className="hdr-bar">
          <div>
            <h1 className="hdr-title">{title}</h1>
            {subtitle && <p className="hdr-subtitle">{subtitle}</p>}
          </div>

          <div className="hdr-actions">
            {/* Search trigger */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              className="hdr-search-btn"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={13} style={{ color: '#bbb' }} />
              <span className="hdr-search-label">Search…</span>
              <span className="hdr-kbd">⌘K</span>
            </motion.button>

            {/* Bell */}
            <motion.button whileTap={{ scale: 0.95 }} className="hdr-bell-btn">
              <Bell size={14} />
              <span className="hdr-bell-dot" />
            </motion.button>

            {/* Avatar → settings */}
            <Link to="/settings" className="hdr-avatar" title="Settings">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </Link>
          </div>
        </header>

        {/* ── Search modal ── */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              className="hdr-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {/* Backdrop */}
              <div className="hdr-backdrop" onClick={() => setSearchOpen(false)} />

              {/* Modal */}
              <motion.div
                className="hdr-modal"
                initial={{ scale: 0.96, y: -8, opacity: 0 }}
                animate={{ scale: 1,    y: 0,  opacity: 1 }}
                exit={{    scale: 0.96, y: -8, opacity: 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                onClick={e => e.stopPropagation()}
              >
                {/* Input row */}
                <div className="hdr-modal-input-row">
                  <Search size={15} style={{ color: '#ccc', flexShrink: 0 }} />
                  <input
                    ref={inputRef}
                    className="hdr-modal-input"
                    placeholder="Search pages, projects, history…"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && results.length > 0) handleSelect(results[0].to);
                    }}
                  />
                  <button className="hdr-close-btn" onClick={() => setSearchOpen(false)}>
                    <X size={12} />
                  </button>
                </div>

                {/* Results */}
                <div className="hdr-results">
                  {results.length === 0 ? (
                    <div className="hdr-empty">No results for "{query}"</div>
                  ) : results.map((r, i) => (
                    <motion.div
                      key={r.to}
                      className="hdr-result-item"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      onClick={() => handleSelect(r.to)}
                    >
                      <div>
                        <p className="hdr-result-label">{r.label}</p>
                        <p className="hdr-result-hint">{r.hint}</p>
                      </div>
                      <span className="hdr-result-enter">↵ open</span>
                    </motion.div>
                  ))}
                </div>

                {/* Footer hints */}
                <div className="hdr-footer">
                  <span className="hdr-footer-hint"><span className="hdr-kbd">↵</span> to open</span>
                  <span className="hdr-footer-hint"><span className="hdr-kbd">esc</span> to close</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}