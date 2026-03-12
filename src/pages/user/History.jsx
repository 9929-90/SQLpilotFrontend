import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History, CheckCircle2, XCircle, ChevronDown, Code2,
  Clock, Search, ArrowRight, Filter, Sparkles, Database
} from 'lucide-react';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import sql from 'react-syntax-highlighter/dist/esm/languages/hljs/sql';
import { atomOneLight } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { promptApi } from '../../utils/api';
import Layout from '../../components/layout/Layout';
import { Spinner } from '../../components/ui';
import { Link } from 'react-router-dom';

SyntaxHighlighter.registerLanguage('sql', sql);

/* ─── Animation variants (mirrors Dashboard) ─── */
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const itemVariant = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

/* ─── Single history row ─── */
const HistoryItem = ({ item, index }) => {
  const [expanded, setExpanded] = useState(false);
  const success = item.status === 'SUCCESS';

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{
        background: '#fafafa',
        border: '1.5px solid #f0f0f0',
        borderRadius: 12,
        overflow: 'hidden',
        transition: 'border-color 0.15s',
        marginBottom: 8,
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = '#ddd'}
      onMouseLeave={e => e.currentTarget.style.borderColor = '#f0f0f0'}
    >
      {/* Header row — always visible */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          width: '100%', display: 'flex', alignItems: 'flex-start', gap: 12,
          padding: '12px 14px', background: 'transparent', border: 'none',
          cursor: 'pointer', textAlign: 'left',
        }}
      >
        {/* Status icon */}
        <div style={{ marginTop: 2, flexShrink: 0 }}>
          {success
            ? <CheckCircle2 size={14} style={{ color: '#43a047' }} />
            : <XCircle size={14} style={{ color: '#e53935' }} />}
        </div>

        {/* Text */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{
            fontSize: '0.83rem', color: '#222', margin: '0 0 3px',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            fontWeight: 600,
          }}>
            {item.promptText}
          </p>
          {item.generatedSql && (
            <p style={{
              fontSize: '0.72rem', color: '#bbb', fontFamily: "'Courier New', monospace",
              margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {item.generatedSql.slice(0, 80)}…
            </p>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
            <span style={{
              fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px',
              borderRadius: 99, letterSpacing: '0.03em',
              background: success ? '#f0faf0' : '#fff5f5',
              color: success ? '#2e7d32' : '#c62828',
            }}>
              {item.status}
            </span>
            {item.lastExecution && (
              <>
                <span style={{ fontSize: '0.72rem', color: '#bbb', display: 'flex', alignItems: 'center', gap: 3 }}>
                  <Clock size={10} />{item.lastExecution.executionTimeMs}ms
                </span>
                <span style={{ fontSize: '0.72rem', color: '#bbb' }}>
                  {item.lastExecution.rowsReturned} rows
                </span>
              </>
            )}
            <span style={{ fontSize: '0.72rem', color: '#ccc', marginLeft: 'auto' }}>
              {new Date(item.createdAt).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Chevron */}
        <ChevronDown
          size={13}
          style={{
            color: '#ccc', flexShrink: 0, marginTop: 3,
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s',
          }}
        />
      </button>

      {/* Expanded SQL panel */}
      <AnimatePresence>
        {expanded && item.generatedSql && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden', borderTop: '1.5px solid #ebebeb' }}
          >
            <div style={{ padding: '14px 14px 14px 40px' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: '0.72rem', fontWeight: 700, color: '#aaa',
                textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10,
              }}>
                <Code2 size={11} /> Generated SQL
              </div>
              <SyntaxHighlighter
                language="sql"
                style={atomOneLight}
                customStyle={{
                  background: '#f7f7f7', borderRadius: 10, padding: '10px 14px',
                  fontSize: '12px', margin: 0, border: '1.5px solid #ebebeb',
                }}
              >
                {item.generatedSql}
              </SyntaxHighlighter>
              {item.explanation && (
                <p style={{
                  fontSize: '0.78rem', color: '#888', background: '#fff',
                  border: '1.5px solid #ebebeb', borderRadius: 8,
                  padding: '8px 12px', marginTop: 10, lineHeight: 1.6,
                }}>
                  💡 {item.explanation}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ─── Main page ─── */
export default function HistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const r = await promptApi.history({ page: p, size: 15 });
      setItems(r.data?.content || []);
      setTotalPages(r.data?.totalPages || 0);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(page); }, [page]);

  const filtered = items.filter((i) => {
    const matchSearch =
      i.promptText?.toLowerCase().includes(search.toLowerCase()) ||
      i.generatedSql?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'ALL' || i.status === filter;
    return matchSearch && matchFilter;
  });

  /* Derived stats */
  const successCount = items.filter(i => i.status === 'SUCCESS').length;
  const failCount    = items.filter(i => i.status !== 'SUCCESS').length;
  const successRate  = items.length ? Math.round((successCount / items.length) * 100) : 0;
  const avgTime      = items.reduce((acc, i) => acc + (i.lastExecution?.executionTimeMs || 0), 0) /
                       (items.filter(i => i.lastExecution).length || 1);

  const STATS = [
    { label: 'Total Queries', value: items.length, change: null },
    { label: 'Successful',    value: successCount,  change: null },
    { label: 'Failed',        value: failCount,      change: null },
    { label: 'Success Rate',  value: `${successRate}%`, change: null },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap');

        .hist-root, .hist-root * {
          font-family: 'Open Sans', sans-serif;
          box-sizing: border-box;
        }

        /* ── Stats grid ── */
        .hist-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
        }
        @media (max-width: 900px) { .hist-stats-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 500px) { .hist-stats-grid { grid-template-columns: 1fr; } }

        .hist-stat-card {
          background: #fff;
          border: 1.5px solid #ebebeb;
          border-radius: 14px;
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          transition: border-color 0.18s, box-shadow 0.18s;
        }
        .hist-stat-card:hover { border-color: #d0d0d0; box-shadow: 0 4px 18px rgba(0,0,0,0.06); }

        .hist-stat-value { font-size: 1.6rem; font-weight: 700; color: #0a0a0a; letter-spacing: -0.02em; line-height: 1; }
        .hist-stat-label { font-size: 0.78rem; color: #aaa; font-weight: 500; margin-top: 2px; }

        /* ── Main card ── */
        .hist-card {
          background: #fff;
          border: 1.5px solid #ebebeb;
          border-radius: 14px;
          padding: 22px 24px;
        }

        /* ── Search input ── */
        .hist-search-wrap { position: relative; flex: 1; max-width: 340px; }
        .hist-search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: #ccc; pointer-events: none; }
        .hist-search-input {
          width: 100%; background: #fafafa; border: 1.5px solid #ebebeb;
          border-radius: 10px; padding: 8px 12px 8px 32px;
          font-family: 'Open Sans', sans-serif; font-size: 0.83rem; color: #333;
          outline: none; transition: border-color 0.15s;
        }
        .hist-search-input::placeholder { color: #ccc; }
        .hist-search-input:focus { border-color: #aaa; }

        /* ── Filter buttons ── */
        .hist-filter-group {
          display: flex; align-items: center; gap: 2px;
          background: #fafafa; border: 1.5px solid #ebebeb; border-radius: 10px; padding: 3px;
        }
        .hist-filter-btn {
          padding: 5px 14px; border-radius: 8px; border: none;
          font-family: 'Open Sans', sans-serif; font-size: 0.78rem; font-weight: 600;
          cursor: pointer; transition: all 0.15s;
        }
        .hist-filter-btn.active { background: #0a0a0a; color: #fff; }
        .hist-filter-btn:not(.active) { background: transparent; color: #aaa; }
        .hist-filter-btn:not(.active):hover { color: #333; }

        /* ── Pagination ── */
        .hist-page-btn {
          padding: 6px 14px; background: #fff; border: 1.5px solid #ebebeb;
          border-radius: 8px; font-family: 'Open Sans', sans-serif;
          font-size: 0.78rem; font-weight: 600; color: #555; cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }
        .hist-page-btn:hover:not(:disabled) { border-color: #111; color: #111; }
        .hist-page-btn:disabled { opacity: 0.35; cursor: not-allowed; }

        /* ── Empty state ── */
        .hist-empty { text-align: center; padding: 50px 20px; color: #bbb; }
        .hist-empty p { font-size: 0.83rem; margin: 10px 0 18px; }

        .ghost-link {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 0.78rem; font-weight: 600; color: #888;
          text-decoration: none; transition: color 0.15s;
        }
        .ghost-link:hover { color: #111; }

        .outline-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 7px 14px; border: 1.5px solid #ddd; border-radius: 8px;
          font-family: 'Open Sans', sans-serif; font-size: 0.78rem; font-weight: 600;
          color: #444; background: #fff; text-decoration: none; cursor: pointer;
          transition: border-color 0.15s, color 0.15s;
        }
        .outline-btn:hover { border-color: #111; color: #111; }
      `}</style>

      <Layout title="Query History" subtitle="All your past AI-generated SQL queries">
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 260 }}>
            <Spinner size="lg" />
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="hist-root"
            style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1100 }}
          >

            {/* ── Banner (mirrors Dashboard welcome banner) ── */}
            <motion.div variants={itemVariant}>
              <div style={{
                background: '#f7f7f7', border: '1.5px solid #ebebeb', borderRadius: 16,
                padding: '24px 28px', display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', gap: 16, position: 'relative', overflow: 'hidden',
              }}>
                {/* Decorative circle */}
                <div style={{
                  position: 'absolute', right: -40, top: -40, width: 180, height: 180,
                  background: '#0a0a0a', borderRadius: '50%', opacity: 0.04, pointerEvents: 'none',
                }} />
                <div>
                  <p style={{ fontSize: '0.8rem', color: '#aaa', fontWeight: 500, margin: '0 0 4px' }}>
                    Browse &amp; review
                  </p>
                  <h2 style={{ fontSize: '1.55rem', fontWeight: 700, color: '#0a0a0a', letterSpacing: '-0.02em', margin: '0 0 6px' }}>
                    Query History
                  </h2>
                  <p style={{ fontSize: '0.82rem', color: '#888', margin: 0 }}>
                    <strong style={{ color: '#0a0a0a', fontWeight: 700 }}>{items.length} queries</strong> stored &mdash;&nbsp;
                    <strong style={{ color: '#0a0a0a', fontWeight: 700 }}>{successRate}%</strong> success rate
                  </p>
                </div>
                <Link to="/query" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  padding: '10px 20px', background: '#0a0a0a', color: '#fff',
                  fontFamily: "'Open Sans', sans-serif", fontSize: '0.83rem', fontWeight: 600,
                  border: 'none', borderRadius: 10, cursor: 'pointer', textDecoration: 'none',
                  whiteSpace: 'nowrap', boxShadow: '0 2px 10px rgba(0,0,0,0.12)', flexShrink: 0,
                  transition: 'background 0.18s, transform 0.12s, box-shadow 0.18s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#222'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#0a0a0a'; e.currentTarget.style.transform = 'none'; }}
                >
                  <Sparkles size={14} /> New Query
                </Link>
              </div>
            </motion.div>

            {/* ── Stat cards (mirrors Dashboard stats grid) ── */}
            <motion.div variants={itemVariant}>
              <div className="hist-stats-grid">
                {STATS.map((s) => (
                  <div className="hist-stat-card" key={s.label}>
                    <div>
                      <div className="hist-stat-value">{s.value}</div>
                      <div className="hist-stat-label">{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* ── Filters + List ── */}
            <motion.div variants={itemVariant}>
              <div className="hist-card">

                {/* Card header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                  <div>
                    <p style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0a0a0a', margin: '0 0 2px' }}>All Queries</p>
                    <p style={{ fontSize: '0.75rem', color: '#aaa', margin: 0 }}>
                      Showing {filtered.length} of {items.length} results
                    </p>
                  </div>
                  {/* Filter row */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <div className="hist-search-wrap">
                      <Search size={13} className="hist-search-icon" />
                      <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search prompts or SQL…"
                        className="hist-search-input"
                      />
                    </div>
                    <div className="hist-filter-group">
                      {['ALL', 'SUCCESS', 'FAILED'].map(f => (
                        <button
                          key={f}
                          onClick={() => setFilter(f)}
                          className={`hist-filter-btn ${filter === f ? 'active' : ''}`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* List */}
                {filtered.length === 0 ? (
                  <div className="hist-empty">
                    <History size={30} style={{ color: '#ddd', margin: '0 auto' }} />
                    <p>
                      {search || filter !== 'ALL'
                        ? 'No queries match your filters — try adjusting them.'
                        : 'No queries yet — generate your first SQL!'}
                    </p>
                    {!search && filter === 'ALL' && (
                      <Link to="/query" className="outline-btn">Get started</Link>
                    )}
                  </div>
                ) : (
                  <div>
                    {filtered.map((item, i) => (
                      <HistoryItem key={item.id} item={item} index={i} />
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 20 }}>
                    <button
                      className="hist-page-btn"
                      onClick={() => setPage(p => Math.max(0, p - 1))}
                      disabled={page === 0}
                    >
                      Previous
                    </button>
                    <span style={{ fontSize: '0.83rem', color: '#aaa', fontWeight: 600 }}>
                      {page + 1} / {totalPages}
                    </span>
                    <button
                      className="hist-page-btn"
                      onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                      disabled={page === totalPages - 1}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </motion.div>

          </motion.div>
        )}
      </Layout>
    </>
  );
}