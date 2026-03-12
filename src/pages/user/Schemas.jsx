import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Database, Upload, Eye, ChevronDown, ChevronRight, Table,
  Play, Trash2, RefreshCw, AlertCircle, Sheet, CheckCheck,
  Loader2, Code2, RotateCcw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import sql from 'react-syntax-highlighter/dist/esm/languages/hljs/sql';
import { githubGist } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { projectsApi, schemaApi, dataApi } from '../../utils/api';
import Layout from '../../components/layout/Layout';
import { Spinner } from '../../components/ui';

SyntaxHighlighter.registerLanguage('sql', sql);

const EXAMPLE_SCHEMA = `{
  "tables": [
    {
      "name": "users",
      "columns": ["id", "name", "email", "created_at"]
    },
    {
      "name": "orders",
      "columns": ["id", "user_id", "total_price", "status", "created_at"]
    },
    {
      "name": "products",
      "columns": ["id", "name", "price", "category", "stock"]
    }
  ]
}`;

const SAMPLE_SQL = `-- Insert sample users
INSERT INTO users (id, name, email, created_at) VALUES
('1', 'Alice Johnson', 'alice@example.com', '2024-01-15 10:00:00');

-- Insert sample products
INSERT INTO products (id, name, price, category, stock) VALUES
('1', 'Wireless Headphones', '79.99', 'Electronics', '150');

-- Insert sample orders
INSERT INTO orders (id, user_id, total_price, status, created_at) VALUES
('1', '1', '119.98', 'completed', '2024-06-01 10:00:00');`;

const S = `
@import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap');
.sc * { font-family:'Open Sans',sans-serif; box-sizing:border-box; }

/* project selector */
.sc-project-row { display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:16px; }
.sc-label { font-size:0.75rem; font-weight:600; color:#aaa; text-transform:uppercase; letter-spacing:.04em; }
.sc-select { padding:9px 14px; font-family:'Open Sans',sans-serif; font-size:0.83rem; color:#111; background:#f7f7f7; border:1.5px solid #ebebeb; border-radius:10px; outline:none; min-width:200px; cursor:pointer; transition:border-color .18s; }
.sc-select:focus { border-color:#111; background:#fff; }
.sc-status { font-size:0.72rem; font-weight:700; padding:3px 10px; border-radius:99px; }
.sc-status-ok { background:#f0faf0; color:#2e7d32; }
.sc-status-warn { background:#fff8e1; color:#f57f17; }

/* tabs */
.sc-tabs { display:flex; gap:4px; background:#f7f7f7; border:1.5px solid #ebebeb; border-radius:12px; padding:4px; width:fit-content; margin-bottom:16px; }
.sc-tab { display:flex; align-items:center; gap:6px; padding:8px 16px; border-radius:9px; font-size:0.8rem; font-weight:600; border:none; background:transparent; cursor:pointer; color:#aaa; transition:all .18s; }
.sc-tab.active { background:#0a0a0a; color:#fff; }
.sc-tab:disabled { opacity:.4; cursor:not-allowed; }
.sc-tab-hint { font-size:0.7rem; color:#ccc; font-weight:400; }

/* grid */
.sc-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
@media(max-width:820px){.sc-grid{grid-template-columns:1fr;}}

/* card */
.sc-card { background:#fff; border:1.5px solid #ebebeb; border-radius:14px; overflow:hidden; }
.sc-card-head { display:flex; align-items:center; justify-content:space-between; padding:14px 18px; border-bottom:1px solid #f0f0f0; background:#fafafa; }
.sc-card-title { display:flex; align-items:center; gap:8px; font-size:0.85rem; font-weight:700; color:#111; }
.sc-card-body { padding:16px 18px; }

/* inputs */
.sc-input { width:100%; padding:9px 13px; font-family:'Open Sans',sans-serif; font-size:0.83rem; color:#111; background:#f7f7f7; border:1.5px solid #ebebeb; border-radius:10px; outline:none; transition:border-color .18s,box-shadow .18s; margin-bottom:10px; }
.sc-input:focus { border-color:#111; background:#fff; box-shadow:0 0 0 3px rgba(10,10,10,.06); }
.sc-textarea { resize:none; font-family:'Courier New',monospace; font-size:0.78rem; color:#333; line-height:1.6; }
.sc-textarea.error { border-color:#e53935; }
.sc-error { font-size:0.75rem; color:#e53935; margin-top:4px; font-weight:500; }

/* card footer */
.sc-card-foot { display:flex; gap:8px; padding:12px 18px; border-top:1px solid #f0f0f0; background:#fafafa; }

/* buttons */
.sc-btn { display:inline-flex; align-items:center; gap:6px; padding:8px 16px; font-family:'Open Sans',sans-serif; font-size:0.8rem; font-weight:600; border-radius:9px; cursor:pointer; border:1.5px solid transparent; transition:all .18s; }
.sc-btn-primary { background:#0a0a0a; color:#fff; border-color:#0a0a0a; box-shadow:0 2px 8px rgba(0,0,0,.1); }
.sc-btn-primary:hover:not(:disabled) { background:#222; transform:translateY(-1px); }
.sc-btn-ghost { background:transparent; color:#777; border-color:#ebebeb; }
.sc-btn-ghost:hover { background:#f7f7f7; color:#111; }
.sc-btn-danger { background:transparent; color:#e53935; border-color:#fde8e8; }
.sc-btn-danger:hover { background:#fff5f5; }
.sc-btn:disabled { opacity:.55; cursor:not-allowed; }
.sc-btn-full { flex:1; justify-content:center; }

/* table accordion */
.sc-accordion { border:1.5px solid #ebebeb; border-radius:12px; overflow:hidden; margin-bottom:8px; }
.sc-accordion:last-child { margin-bottom:0; }
.sc-accordion-trigger { width:100%; display:flex; align-items:center; gap:10px; padding:11px 14px; background:#fafafa; border:none; cursor:pointer; text-align:left; font-family:'Open Sans',sans-serif; transition:background .15s; }
.sc-accordion-trigger:hover { background:#f2f2f2; }
.sc-accordion-name { font-size:0.83rem; font-weight:700; color:#111; flex:1; }
.sc-col-badge { font-size:0.68rem; font-weight:700; padding:2px 8px; border-radius:99px; background:#f2f2f2; color:#555; }
.sc-accordion-body { padding:12px 14px; border-top:1px solid #f0f0f0; display:flex; flex-wrap:wrap; gap:6px; }
.sc-col-pill { font-size:0.72rem; font-family:'Courier New',monospace; padding:3px 9px; background:#f7f7f7; border:1px solid #ebebeb; border-radius:6px; color:#444; }

/* row viewer table */
.sc-data-table { width:100%; border-collapse:collapse; font-size:0.75rem; }
.sc-data-table th { padding:7px 10px; text-align:left; font-weight:700; color:#aaa; text-transform:uppercase; letter-spacing:.04em; border-bottom:1px solid #f0f0f0; background:#fafafa; white-space:nowrap; }
.sc-data-table td { padding:7px 10px; color:#333; font-family:'Courier New',monospace; border-bottom:1px solid #fafafa; white-space:nowrap; }
.sc-data-table tr:last-child td { border-bottom:none; }
.sc-data-table tr:hover td { background:#fafafa; }
.sc-null { color:#ccc; font-style:italic; }

/* exec result */
.sc-result { border:1.5px solid #ebebeb; border-radius:12px; overflow:hidden; margin-top:12px; }
.sc-result-head { display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:#fafafa; border-bottom:1px solid #f0f0f0; }
.sc-result-title { font-size:0.82rem; font-weight:700; color:#111; display:flex; align-items:center; gap:6px; }
.sc-result-meta { font-size:0.72rem; color:#aaa; }

/* table chips */
.sc-table-chips { display:flex; align-items:center; gap:6px; padding:10px 18px 4px; flex-wrap:wrap; }
.sc-chip-label { font-size:0.72rem; color:#bbb; font-weight:600; }
.sc-table-chip { font-size:0.72rem; font-family:'Courier New',monospace; padding:3px 9px; background:#f7f7f7; border:1px solid #ebebeb; border-radius:6px; color:#555; cursor:pointer; transition:all .15s; }
.sc-table-chip:hover { border-color:#111; color:#111; background:#fff; }

/* kbd */
.sc-kbd { background:#f2f2f2; border:1px solid #e0e0e0; border-radius:5px; padding:2px 6px; font-size:0.7rem; font-family:'Courier New',monospace; color:#666; }

/* empty */
.sc-empty { text-align:center; padding:40px 16px; color:#ccc; }
.sc-empty p { font-size:0.8rem; margin:8px 0 0; }

/* spinner */
.sc-spin { width:18px; height:18px; border:2px solid #ebebeb; border-top-color:#0a0a0a; border-radius:50%; animation:spin .7s linear infinite; }
@keyframes spin{to{transform:rotate(360deg);}}

.sc-section-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; }
.sc-section-title { font-size:0.85rem; font-weight:700; color:#111; margin:0; }
.sc-section-sub { font-size:0.75rem; color:#bbb; }

.sc-success { background:#f0faf0; color:#2e7d32; }
.sc-warn { background:#fff8e1; color:#f57f17; }
.sc-info { background:#f2f2f2; color:#555; }
`;

const TablePreview = ({ table }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="sc-accordion">
      <button className="sc-accordion-trigger" onClick={() => setOpen(!open)}>
        {open ? <ChevronDown size={13} style={{ color: '#aaa' }} /> : <ChevronRight size={13} style={{ color: '#aaa' }} />}
        <Table size={13} style={{ color: '#555' }} />
        <span className="sc-accordion-name">{table.name}</span>
        <span className="sc-col-badge">{table.columns?.length || 0} cols</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
            <div className="sc-accordion-body">
              {table.columns?.map((col) => <span key={col} className="sc-col-pill">{col}</span>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TableViewer = ({ table, projectId }) => {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRows = async () => {
    setLoading(true);
    try {
      const res = await dataApi.getTableData(projectId, table.name);
      setRows(res.data?.rows || []);
    } catch { setRows([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (open) fetchRows(); }, [open]);

  return (
    <div className="sc-accordion">
      <button className="sc-accordion-trigger" onClick={() => setOpen(!open)}>
        {open ? <ChevronDown size={13} style={{ color: '#aaa' }} /> : <ChevronRight size={13} style={{ color: '#aaa' }} />}
        <Sheet size={13} style={{ color: '#555' }} />
        <span className="sc-accordion-name">{table.name}</span>
        <span className={`sc-col-badge ${open && rows.length > 0 ? 'sc-success' : ''}`}>
          {open ? `${rows.length} rows` : `${table.columns?.length} cols`}
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
            <div style={{ padding: '12px 14px', borderTop: '1px solid #f0f0f0' }}>
              {loading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', padding: '12px 0', fontSize: '0.78rem', color: '#aaa' }}>
                  <div className="sc-spin" /> Loading...
                </div>
              ) : rows.length === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', padding: '12px 0', fontSize: '0.78rem', color: '#bbb' }}>
                  <AlertCircle size={12} /> No data — run INSERT queries below
                </div>
              ) : (
                <div style={{ overflowX: 'auto', borderRadius: 8, border: '1px solid #f0f0f0' }}>
                  <table className="sc-data-table">
                    <thead><tr>{table.columns?.map((col) => <th key={col}>{col}</th>)}</tr></thead>
                    <tbody>
                      {rows.slice(0, 10).map((row, i) => (
                        <tr key={i}>{table.columns?.map((col) => (
                          <td key={col}>{row[col] == null ? <span className="sc-null">null</span> : String(row[col])}</td>
                        ))}</tr>
                      ))}
                    </tbody>
                  </table>
                  {rows.length > 10 && <p style={{ fontSize: '0.72rem', color: '#bbb', padding: '6px 10px', background: '#fafafa' }}>+{rows.length - 10} more rows</p>}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="sc-btn sc-btn-ghost" onClick={fetchRows} style={{ fontSize: '0.75rem', padding: '5px 12px' }}>
                  <RefreshCw size={12} /> Refresh
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function Schemas() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [schemaJson, setSchemaJson] = useState(EXAMPLE_SCHEMA);
  const [schemaName, setSchemaName] = useState('My Database Schema');
  const [existingSchema, setExistingSchema] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null);
  const [jsonError, setJsonError] = useState('');
  const [activeTab, setActiveTab] = useState('schema');
  const [schemaTables, setSchemaTables] = useState([]);
  const [dataSql, setDataSql] = useState(SAMPLE_SQL);
  const [executing, setExecuting] = useState(false);
  const [execResult, setExecResult] = useState(null);
  const [clearing, setClearing] = useState(false);
  const editorRef = useRef(null);

  useEffect(() => {
    projectsApi.list().then((r) => {
      const list = r.data || [];
      setProjects(list);
      if (list.length) setSelectedProject(list[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    setLoading(true); setExecResult(null);
    schemaApi.get(selectedProject)
      .then((r) => {
        setExistingSchema(r.data); setSchemaJson(r.data.schemaJson); setSchemaName(r.data.name);
        try { const p = JSON.parse(r.data.schemaJson); setSchemaTables(p.tables || []); } catch { setSchemaTables([]); }
      })
      .catch(() => { setExistingSchema(null); setSchemaJson(EXAMPLE_SCHEMA); setSchemaTables([]); })
      .finally(() => setLoading(false));
  }, [selectedProject]);

  const validateAndPreview = () => {
    try { const p = JSON.parse(schemaJson); setPreview(p); setJsonError(''); return true; }
    catch (e) { setJsonError('Invalid JSON: ' + e.message); setPreview(null); return false; }
  };

  const handleSave = async () => {
    if (!validateAndPreview()) return;
    setSaving(true);
    try {
      await schemaApi.save({ projectId: selectedProject, name: schemaName, schemaJson });
      toast.success('Schema saved! Tables created in database.');
      setExistingSchema({ schemaJson, name: schemaName });
      try { const p = JSON.parse(schemaJson); setSchemaTables(p.tables || []); } catch { setSchemaTables([]); }
    } catch (err) { toast.error(err?.message || 'Failed to save schema'); }
    finally { setSaving(false); }
  };

  const handleExecuteSql = async () => {
    if (!dataSql.trim()) return toast.error('Enter a SQL statement first');
    setExecuting(true); setExecResult(null);
    try {
      const res = await dataApi.executeSql({ projectId: selectedProject, sql: dataSql });
      setExecResult(res.data);
      const r = res.data;
      toast.success(r.type === 'SELECT' ? `Returned ${r.rowsReturned} row(s) in ${r.executionTimeMs}ms` : `${r.type}: ${r.rowsAffected} row(s) affected`);
    } catch (err) { toast.error(err?.message || 'SQL execution failed'); }
    finally { setExecuting(false); }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Clear ALL data from all project tables?')) return;
    setClearing(true);
    try { await dataApi.clearAll(selectedProject); toast.success('All data cleared'); setExecResult(null); }
    catch (err) { toast.error(err?.message || 'Clear failed'); }
    finally { setClearing(false); }
  };

  const selectedProjectData = projects.find((p) => p.id === selectedProject);

  return (
    <>
      <style>{S}</style>
      <Layout title="Schema Manager" subtitle="Upload your database schema for AI-powered SQL generation">
        <div className="sc" style={{ maxWidth: 1000 }}>

          {/* Project selector */}
          <div className="sc-project-row">
            <span className="sc-label">Project</span>
            <select className="sc-select" value={selectedProject} onChange={(e) => { setSelectedProject(e.target.value); setActiveTab('schema'); }}>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {selectedProjectData && (
              <span className={`sc-status ${existingSchema ? 'sc-status-ok' : 'sc-status-warn'}`}>
                {existingSchema ? '✓ Schema exists' : 'No schema yet'}
              </span>
            )}
          </div>

          {/* Tabs */}
          <div className="sc-tabs">
            {[
              { id: 'schema', label: 'Schema Editor', icon: Database },
              { id: 'data', label: 'Sample Data', icon: Sheet, disabled: !existingSchema },
            ].map((tab) => (
              <button key={tab.id} className={`sc-tab${activeTab === tab.id ? ' active' : ''}`}
                onClick={() => !tab.disabled && setActiveTab(tab.id)} disabled={tab.disabled}>
                <tab.icon size={13} />
                {tab.label}
                {tab.disabled && <span className="sc-tab-hint">(save schema first)</span>}
              </button>
            ))}
          </div>

          {/* Schema tab */}
          {activeTab === 'schema' && (
            <div className="sc-grid">
              <div className="sc-card">
                <div className="sc-card-head">
                  <span className="sc-card-title"><Database size={13} /> Schema JSON Editor</span>
                  <button className="sc-btn sc-btn-ghost" onClick={validateAndPreview} style={{ padding: '5px 12px', fontSize: '0.75rem' }}>
                    <Eye size={12} /> Preview
                  </button>
                </div>
                <div className="sc-card-body">
                  <input className="sc-input" value={schemaName} onChange={(e) => setSchemaName(e.target.value)} placeholder="Schema name..." />
                  <textarea className={`sc-input sc-textarea${jsonError ? ' error' : ''}`} rows={17}
                    value={schemaJson} spellCheck={false}
                    onChange={(e) => { setSchemaJson(e.target.value); setJsonError(''); }} />
                  {jsonError && <p className="sc-error">{jsonError}</p>}
                </div>
                <div className="sc-card-foot">
                  <button className="sc-btn sc-btn-ghost sc-btn-full" onClick={validateAndPreview}><Eye size={12} /> Validate</button>
                  <button className="sc-btn sc-btn-primary sc-btn-full" onClick={handleSave} disabled={saving}>
                    {saving ? <><div className="sc-spin" style={{ width: 13, height: 13, borderTopColor: '#fff', borderColor: 'rgba(255,255,255,.3)' }} /> Saving…</> : <><Upload size={12} /> {existingSchema ? 'Update Schema' : 'Upload Schema'}</>}
                  </button>
                </div>
              </div>

              <div>
                {loading ? (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><div className="sc-spin" style={{ width: 24, height: 24 }} /></div>
                ) : preview ? (
                  <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="sc-section-head">
                      <p className="sc-section-title">Schema Preview</p>
                      <span className="sc-col-badge sc-success" style={{ padding: '3px 10px', borderRadius: 99 }}>{preview.tables?.length || 0} tables</span>
                    </div>
                    {preview.tables?.map((t) => <TablePreview key={t.name} table={t} />)}
                  </motion.div>
                ) : (
                  <div className="sc-empty">
                    <Database size={32} style={{ color: '#ddd', margin: '0 auto' }} />
                    <p style={{ fontWeight: 600, color: '#888', margin: '10px 0 6px' }}>Schema Preview</p>
                    <p>Click 'Preview' to visualize your schema structure.</p>
                    <button className="sc-btn sc-btn-ghost" style={{ marginTop: 14, margin: '14px auto 0' }} onClick={validateAndPreview}>
                      <Eye size={12} /> Preview Schema
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Data tab */}
          {activeTab === 'data' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <div className="sc-grid">

                {/* SQL editor */}
                <div>
                  <div className="sc-card">
                    <div className="sc-card-head">
                      <span className="sc-card-title"><Code2 size={13} /> SQL Editor</span>
                      <button className="sc-btn sc-btn-ghost" onClick={() => { setDataSql(SAMPLE_SQL); setExecResult(null); }} style={{ padding: '5px 12px', fontSize: '0.75rem' }}>
                        <RotateCcw size={11} /> Reset
                      </button>
                    </div>
                    <div className="sc-table-chips">
                      <span className="sc-chip-label">Tables:</span>
                      {schemaTables.map((t) => (
                        <span key={t.name} className="sc-table-chip"
                          onClick={() => setDataSql((s) => s + `\nSELECT * FROM ${t.name};`)}
                          title={`Columns: ${t.columns?.join(', ')}`}>{t.name}</span>
                      ))}
                    </div>
                    <textarea
                      ref={editorRef}
                      value={dataSql}
                      onChange={(e) => setDataSql(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleExecuteSql(); }}
                      rows={15}
                      spellCheck={false}
                      className="sc-input sc-textarea"
                      style={{ borderRadius: 0, border: 'none', borderTop: '1px solid #f0f0f0', borderBottom: '1px solid #f0f0f0', margin: 0, background: '#fafafa' }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', background: '#fafafa' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: '#bbb' }}>
                        <span className="sc-kbd">Ctrl+Enter</span> / <span className="sc-kbd">⌘ Enter</span> to run
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="sc-btn sc-btn-danger" onClick={handleClearAll} disabled={clearing} style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                          {clearing ? <div className="sc-spin" style={{ width: 12, height: 12, borderTopColor: '#e53935' }} /> : <Trash2 size={11} />} Clear All
                        </button>
                        <button className="sc-btn sc-btn-primary" onClick={handleExecuteSql} disabled={executing} style={{ padding: '6px 14px', fontSize: '0.75rem' }}>
                          {executing ? <div className="sc-spin" style={{ width: 12, height: 12, borderTopColor: '#fff', borderColor: 'rgba(255,255,255,.3)' }} /> : <Play size={11} />} Run SQL
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Exec result */}
                  <AnimatePresence>
                    {executing && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px', background: '#fff', border: '1.5px solid #ebebeb', borderRadius: 12, marginTop: 12 }}>
                        <Loader2 size={15} style={{ color: '#aaa', animation: 'spin .7s linear infinite' }} />
                        <span style={{ fontSize: '0.82rem', color: '#888' }}>Executing...</span>
                      </motion.div>
                    )}
                    {execResult && !executing && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="sc-result" style={{ marginTop: 12 }}>
                        <div className="sc-result-head">
                          <span className="sc-result-title">
                            <CheckCheck size={13} style={{ color: '#2e7d32' }} />
                            {execResult.type === 'SELECT' ? `${execResult.rowsReturned} row(s) returned` : `${execResult.type}: ${execResult.rowsAffected} row(s) affected`}
                          </span>
                          <span className="sc-result-meta">{execResult.executionTimeMs}ms</span>
                        </div>
                        {execResult.type === 'SELECT' && execResult.rows?.length > 0 && (
                          <div style={{ overflowX: 'auto' }}>
                            <table className="sc-data-table">
                              <thead><tr>{execResult.columns?.map((col) => <th key={col}>{col}</th>)}</tr></thead>
                              <tbody>{execResult.rows.map((row, i) => (
                                <tr key={i}>{execResult.columns?.map((col) => (
                                  <td key={col}>{row[col] == null ? <span className="sc-null">null</span> : String(row[col])}</td>
                                ))}</tr>
                              ))}</tbody>
                            </table>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Table viewer */}
                <div>
                  <div className="sc-section-head">
                    <p className="sc-section-title">Table Viewer</p>
                    <span className="sc-section-sub">Click a table to preview its data</span>
                  </div>
                  {schemaTables.length === 0 ? (
                    <div className="sc-empty"><Sheet size={28} style={{ color: '#ddd', margin: '0 auto' }} /><p>Save a schema first.</p></div>
                  ) : schemaTables.map((t) => <TableViewer key={t.name} table={t} projectId={selectedProject} />)}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </Layout>
    </>
  );
}