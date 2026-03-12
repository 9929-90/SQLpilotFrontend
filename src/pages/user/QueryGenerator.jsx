import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Sparkles, Copy, Play, CheckCheck, ChevronDown,
  Loader2, Database, Lightbulb, Code2, Table, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import sql from 'react-syntax-highlighter/dist/esm/languages/hljs/sql';
import { githubGist } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { projectsApi, promptApi, queryApi } from '../../utils/api';
import Layout from '../../components/layout/Layout';

SyntaxHighlighter.registerLanguage('sql', sql);

const EXAMPLE_PROMPTS = [
  'Show top 10 customers by total revenue',
  'Count orders per month in the last year',
  'Find users who have not placed any orders',
  'Get average order value per product category',
];

const S = `
@import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap');
.qg * { font-family:'Open Sans',sans-serif; box-sizing:border-box; }

/* project row */
.qg-project-row { display:flex; align-items:center; gap:10px; margin-bottom:14px; flex-wrap:wrap; }
.qg-label { font-size:0.75rem; font-weight:600; color:#aaa; text-transform:uppercase; letter-spacing:.04em; white-space:nowrap; }

.qg-proj-btn { display:flex; align-items:center; gap:8px; padding:8px 14px; background:#f7f7f7; border:1.5px solid #ebebeb; border-radius:10px; font-family:'Open Sans',sans-serif; font-size:0.83rem; color:#111; cursor:pointer; transition:border-color .18s; min-width:200px; }
.qg-proj-btn:hover { border-color:#bbb; }

.qg-dropdown { position:absolute; top:calc(100% + 4px); left:0; width:260px; background:#fff; border:1.5px solid #ebebeb; border-radius:12px; box-shadow:0 8px 32px rgba(0,0,0,.1); z-index:30; overflow:hidden; }
.qg-dropdown-item { display:flex; align-items:center; gap:8px; padding:10px 14px; font-size:0.83rem; color:#333; cursor:pointer; border:none; background:none; width:100%; text-align:left; transition:background .12s; font-family:'Open Sans',sans-serif; }
.qg-dropdown-item:hover { background:#f7f7f7; }
.qg-dropdown-item.selected { color:#0a0a0a; font-weight:700; background:#f2f2f2; }
.qg-dropdown-empty { font-size:0.8rem; color:#bbb; padding:14px; text-align:center; }
.qg-no-schema { font-size:0.7rem; font-weight:700; padding:2px 7px; border-radius:99px; background:#fff8e1; color:#f57f17; }

.qg-warn { display:flex; align-items:center; gap:6px; font-size:0.78rem; color:#f57f17; }

/* prompt card */
.qg-prompt-card { background:#fff; border:1.5px solid #ebebeb; border-radius:14px; overflow:hidden; transition:border-color .18s; margin-bottom:14px; }
.qg-prompt-card:focus-within { border-color:#bbb; box-shadow:0 0 0 3px rgba(10,10,10,.05); }

.qg-chips { display:flex; align-items:center; gap:8px; padding:12px 16px 6px; overflow-x:auto; }
.qg-chip-label { font-size:0.72rem; color:#bbb; white-space:nowrap; display:flex; align-items:center; gap:4px; }
.qg-chip { white-space:nowrap; font-size:0.75rem; padding:4px 10px; background:#f7f7f7; border:1px solid #ebebeb; border-radius:7px; color:#666; cursor:pointer; font-family:'Open Sans',sans-serif; transition:all .15s; }
.qg-chip:hover { border-color:#111; color:#111; background:#fff; }

.qg-textarea { width:100%; padding:12px 16px; font-family:'Open Sans',sans-serif; font-size:0.87rem; color:#111; background:transparent; border:none; outline:none; resize:none; line-height:1.6; }
.qg-textarea::placeholder { color:#ccc; }

.qg-prompt-foot { display:flex; align-items:center; justify-content:space-between; padding:10px 16px; border-top:1px solid #f0f0f0; background:#fafafa; }
.qg-kbd { background:#f0f0f0; border:1px solid #e0e0e0; border-radius:5px; padding:2px 6px; font-size:0.7rem; font-family:'Courier New',monospace; color:#777; }
.qg-hint { display:flex; align-items:center; gap:6px; font-size:0.73rem; color:#bbb; }

.qg-btn { display:inline-flex; align-items:center; gap:6px; padding:9px 18px; font-family:'Open Sans',sans-serif; font-size:0.82rem; font-weight:600; border-radius:10px; cursor:pointer; border:1.5px solid transparent; transition:all .18s; }
.qg-btn-primary { background:#0a0a0a; color:#fff; box-shadow:0 2px 8px rgba(0,0,0,.12); }
.qg-btn-primary:hover:not(:disabled) { background:#222; transform:translateY(-1px); box-shadow:0 4px 16px rgba(0,0,0,.18); }
.qg-btn-ghost { background:transparent; color:#777; border-color:#ebebeb; }
.qg-btn-ghost:hover { background:#f7f7f7; color:#111; }
.qg-btn-outline { background:#fff; color:#333; border-color:#ddd; }
.qg-btn-outline:hover { border-color:#111; color:#111; }
.qg-btn-sm { padding:6px 12px; font-size:0.76rem; }
.qg-btn:disabled { opacity:.5; cursor:not-allowed; }

/* generating state */
.qg-generating { background:#fff; border:1.5px solid #ebebeb; border-radius:14px; padding:40px; display:flex; flex-direction:column; align-items:center; gap:14px; }
.qg-spin-ring { width:42px; height:42px; border:2.5px solid #ebebeb; border-top-color:#0a0a0a; border-radius:50%; animation:spin .8s linear infinite; }
@keyframes spin{to{transform:rotate(360deg);}}
.qg-gen-title { font-size:0.87rem; font-weight:600; color:#333; margin:0 0 4px; }
.qg-gen-sub { font-size:0.78rem; color:#bbb; margin:0; }

/* result cards */
.qg-result-card { background:#fff; border:1.5px solid #ebebeb; border-radius:14px; overflow:hidden; margin-bottom:14px; }
.qg-result-head { display:flex; align-items:center; justify-content:space-between; padding:12px 18px; border-bottom:1px solid #f0f0f0; background:#fafafa; }
.qg-result-title { display:flex; align-items:center; gap:8px; font-size:0.85rem; font-weight:700; color:#111; }
.qg-ready-badge { font-size:0.68rem; font-weight:700; padding:2px 8px; border-radius:99px; background:#f0faf0; color:#2e7d32; display:flex; align-items:center; gap:4px; }
.qg-result-body { padding:16px 18px; }
.qg-result-actions { display:flex; align-items:center; gap:8px; }

/* explanation */
.qg-explanation { display:flex; align-items:flex-start; gap:8px; padding:10px 18px; border-top:1px solid #f0f0f0; background:#fafafa; font-size:0.78rem; color:#888; line-height:1.6; }

/* exec result */
.qg-exec-wait { display:flex; align-items:center; gap:10px; padding:14px 18px; background:#fff; border:1.5px solid #ebebeb; border-radius:12px; font-size:0.82rem; color:#888; }
.qg-table-wrap { overflow-x:auto; }
.qg-table { width:100%; border-collapse:collapse; font-size:0.78rem; }
.qg-table th { padding:8px 14px; text-align:left; font-weight:700; color:#aaa; text-transform:uppercase; letter-spacing:.04em; border-bottom:1px solid #f0f0f0; background:#fafafa; white-space:nowrap; }
.qg-table td { padding:8px 14px; color:#333; font-family:'Courier New',monospace; border-bottom:1px solid #fafafa; white-space:nowrap; }
.qg-table tr:last-child td { border-bottom:none; }
.qg-table tr:hover td { background:#fafafa; }
.qg-null { color:#ccc; font-style:italic; }
.qg-no-rows { padding:20px; text-align:center; font-size:0.82rem; color:#bbb; }

.qg-exec-meta { display:flex; align-items:center; gap:12px; font-size:0.75rem; }
.qg-rows-badge { color:#2e7d32; font-weight:700; }
.qg-time { color:#aaa; }
.qg-success-badge { font-size:0.68rem; font-weight:700; padding:2px 8px; border-radius:99px; background:#f0faf0; color:#2e7d32; }
`;

export default function QueryGenerator() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [promptText, setPromptText] = useState('');
  const [generating, setGenerating] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [result, setResult] = useState(null);
  const [execResult, setExecResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    projectsApi.list().then((r) => {
      const list = r.data || [];
      setProjects(list);
      if (list.length > 0) setSelectedProject(list[0].id);
    }).catch(() => {});
  }, []);

  const selectedProjectData = projects.find((p) => p.id === selectedProject);

  const handleGenerate = async () => {
    if (!promptText.trim()) return toast.error('Enter a prompt first');
    if (!selectedProject) return toast.error('Select a project first');
    setGenerating(true); setResult(null); setExecResult(null);
    try {
      const res = await promptApi.generate({ projectId: selectedProject, promptText });
      setResult(res.data);
      toast.success('SQL generated successfully!');
    } catch (err) { toast.error(err?.message || 'Generation failed'); }
    finally { setGenerating(false); }
  };

  const handleExecute = async () => {
    if (!result) return;
    setExecuting(true);
    try {
      const res = await queryApi.execute({ promptId: result.id });
      setExecResult(res.data);
      toast.success(`Query returned ${res.data.rowsReturned} row(s) in ${res.data.executionTimeMs}ms`);
    } catch (err) { toast.error(err?.message || 'Execution failed'); }
    finally { setExecuting(false); }
  };

  const handleCopy = () => {
    if (!result?.generatedSql) return;
    navigator.clipboard.writeText(result.generatedSql);
    setCopied(true); toast.success('SQL copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <style>{S}</style>
      <Layout title="Query Generator" subtitle="Describe your data need — AI writes the SQL">
        <div className="qg" style={{ maxWidth: 860, margin: '0 auto' }}>

          {/* Project selector */}
          <div className="qg-project-row">
            <span className="qg-label">Project</span>
            <div style={{ position: 'relative' }}>
              <button className="qg-proj-btn" onClick={() => setProjectOpen(!projectOpen)}>
                <Database size={13} style={{ color: '#aaa' }} />
                <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedProjectData?.name || 'Select project...'}
                </span>
                <ChevronDown size={13} style={{ color: '#bbb', transform: projectOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
              </button>
              <AnimatePresence>
                {projectOpen && (
                  <motion.div className="qg-dropdown" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}>
                    {projects.length === 0 ? (
                      <p className="qg-dropdown-empty">No projects — create one first</p>
                    ) : projects.map((p) => (
                      <button key={p.id} className={`qg-dropdown-item${p.id === selectedProject ? ' selected' : ''}`}
                        onClick={() => { setSelectedProject(p.id); setProjectOpen(false); }}>
                        <Database size={12} style={{ color: '#bbb' }} />
                        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</span>
                        {!p.hasSchema && <span className="qg-no-schema">No schema</span>}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {selectedProjectData && !selectedProjectData.hasSchema && (
              <div className="qg-warn"><AlertCircle size={13} /> Upload a schema to enable AI generation</div>
            )}
          </div>

          {/* Prompt input */}
          <motion.div className="qg-prompt-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="qg-chips">
              <span className="qg-chip-label"><Lightbulb size={11} /> Try:</span>
              {EXAMPLE_PROMPTS.map((ex) => (
                <button key={ex} className="qg-chip" onClick={() => { setPromptText(ex); textareaRef.current?.focus(); }}>{ex}</button>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              rows={4}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleGenerate(); }}
              placeholder="Describe what data you need... e.g. 'Show me the top 5 products by sales in Q4'"
              className="qg-textarea"
            />
            <div className="qg-prompt-foot">
              <div className="qg-hint">
                <span className="qg-kbd">Ctrl+Enter</span> / <span className="qg-kbd">⌘ Enter</span> to generate
              </div>
              <button className="qg-btn qg-btn-primary" onClick={handleGenerate}
                disabled={generating || !promptText.trim() || !selectedProject}>
                <Sparkles size={13} /> Generate SQL
              </button>
            </div>
          </motion.div>

          {/* Generating */}
          <AnimatePresence>
            {generating && (
              <motion.div className="qg-generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div style={{ position: 'relative' }}>
                  <div className="qg-spin-ring" />
                  <Sparkles size={14} style={{ color: '#888', position: 'absolute', inset: 0, margin: 'auto' }} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p className="qg-gen-title">Analyzing your request...</p>
                  <p className="qg-gen-sub">Gemini AI is crafting your SQL query</p>
                </div>
              </motion.div>
            )}

            {result && !generating && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                {/* SQL result */}
                <div className="qg-result-card">
                  <div className="qg-result-head">
                    <span className="qg-result-title">
                      <Code2 size={14} style={{ color: '#555' }} />
                      Generated SQL
                      <span className="qg-ready-badge"><CheckCheck size={10} /> Ready</span>
                    </span>
                    <div className="qg-result-actions">
                      <button className="qg-btn qg-btn-ghost qg-btn-sm" onClick={handleCopy}>
                        {copied ? <CheckCheck size={12} /> : <Copy size={12} />} {copied ? 'Copied!' : 'Copy'}
                      </button>
                      <button className="qg-btn qg-btn-outline qg-btn-sm" onClick={handleExecute} disabled={executing}>
                        <Play size={12} /> Run Query
                      </button>
                    </div>
                  </div>
                  <div className="qg-result-body">
                    <SyntaxHighlighter language="sql" style={githubGist}
                      customStyle={{ background: 'transparent', padding: 0, margin: 0, fontSize: '13px', lineHeight: '1.65' }} wrapLines>
                      {result.generatedSql || '-- No SQL generated'}
                    </SyntaxHighlighter>
                  </div>
                  {result.explanation && (
                    <div className="qg-explanation">
                      <Lightbulb size={13} style={{ color: '#bbb', flexShrink: 0, marginTop: 2 }} />
                      {result.explanation}
                    </div>
                  )}
                </div>

                {/* Execution result */}
                <AnimatePresence>
                  {executing && (
                    <motion.div className="qg-exec-wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <Loader2 size={16} style={{ color: '#bbb', animation: 'spin .7s linear infinite' }} />
                      Executing query against your database...
                    </motion.div>
                  )}
                  {execResult && !executing && (
                    <motion.div className="qg-result-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                      <div className="qg-result-head">
                        <span className="qg-result-title"><Table size={14} style={{ color: '#555' }} /> Query Results</span>
                        <div className="qg-exec-meta">
                          <span className="qg-rows-badge">{execResult.rowsReturned} rows</span>
                          <span className="qg-time">{execResult.executionTimeMs}ms</span>
                          <span className="qg-success-badge">Success</span>
                        </div>
                      </div>
                      {execResult.rows?.length > 0 ? (
                        <div className="qg-table-wrap">
                          <table className="qg-table">
                            <thead><tr>{execResult.columns?.map((col) => <th key={col}>{col}</th>)}</tr></thead>
                            <tbody>
                              {execResult.rows.map((row, i) => (
                                <motion.tr key={i} initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                                  {execResult.columns?.map((col) => (
                                    <td key={col}>{row[col] === null ? <span className="qg-null">null</span> : String(row[col])}</td>
                                  ))}
                                </motion.tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : <div className="qg-no-rows">No rows returned</div>}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Layout>
    </>
  );
}