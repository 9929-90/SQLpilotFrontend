import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FolderOpen, Plus, Database, Calendar, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { projectsApi } from '../../utils/api';
import Layout from '../../components/layout/Layout';
import { Spinner } from '../../components/ui';

const S = `
@import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap');
.pj * { font-family: 'Open Sans', sans-serif; box-sizing: border-box; }

.pj-toolbar { display:flex; align-items:center; gap:12px; margin-bottom:16px; }
.pj-search-wrap { position:relative; flex:1; max-width:320px; }
.pj-search-icon { position:absolute; left:11px; top:50%; transform:translateY(-50%); color:#bbb; pointer-events:none; }
.pj-search { width:100%; padding:9px 12px 9px 34px; font-family:'Open Sans',sans-serif; font-size:0.83rem; color:#111; background:#f7f7f7; border:1.5px solid #ebebeb; border-radius:10px; outline:none; transition:border-color .18s,box-shadow .18s; }
.pj-search::placeholder { color:#bbb; }
.pj-search:focus { border-color:#111; background:#fff; box-shadow:0 0 0 3px rgba(10,10,10,.06); }

.pj-btn { display:inline-flex; align-items:center; gap:6px; padding:9px 18px; background:#0a0a0a; color:#fff; font-family:'Open Sans',sans-serif; font-size:0.83rem; font-weight:600; border:none; border-radius:10px; cursor:pointer; transition:background .18s,transform .12s,box-shadow .18s; box-shadow:0 2px 10px rgba(0,0,0,.12); white-space:nowrap; text-decoration:none; }
.pj-btn:hover { background:#222; transform:translateY(-1px); box-shadow:0 4px 16px rgba(0,0,0,.18); }
.pj-btn-ghost { background:transparent; color:#888; box-shadow:none; border:1.5px solid #ebebeb; }
.pj-btn-ghost:hover { background:#f7f7f7; color:#111; transform:none; box-shadow:none; }

.pj-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
@media(max-width:900px){.pj-grid{grid-template-columns:repeat(2,1fr);}}
@media(max-width:560px){.pj-grid{grid-template-columns:1fr;}}

.pj-card { background:#fff; border:1.5px solid #ebebeb; border-radius:14px; padding:20px; cursor:pointer; transition:border-color .18s,box-shadow .18s,transform .18s; text-decoration:none; display:block; }
.pj-card:hover { border-color:#bbb; box-shadow:0 6px 22px rgba(0,0,0,.08); transform:translateY(-2px); }

.pj-card-top { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:14px; }
.pj-card-icon { width:38px; height:38px; border-radius:10px; background:#f2f2f2; display:flex; align-items:center; justify-content:center; color:#444; }
.schema-badge { font-size:0.68rem; font-weight:700; padding:2px 8px; border-radius:99px; }
.schema-yes { background:#f0faf0; color:#2e7d32; }
.schema-no { background:#fff8e1; color:#f57f17; }
.pj-card-name { font-size:0.9rem; font-weight:700; color:#111; margin:0 0 5px; }
.pj-card-desc { font-size:0.78rem; color:#aaa; margin:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.pj-card-foot { display:flex; align-items:center; gap:14px; margin-top:14px; padding-top:12px; border-top:1px solid #f0f0f0; }
.pj-card-meta { display:flex; align-items:center; gap:5px; font-size:0.72rem; color:#bbb; }

.pj-empty { text-align:center; padding:60px 20px; color:#bbb; }
.pj-empty p { font-size:0.85rem; margin:10px 0 18px; color:#ccc; }
.pj-empty-title { font-size:1rem; font-weight:600; color:#888; margin:12px 0 6px; }

/* Modal */
.pj-overlay { position:fixed; inset:0; background:rgba(0,0,0,.25); z-index:50; display:flex; align-items:center; justify-content:center; padding:20px; }
.pj-modal { background:#fff; border-radius:18px; padding:28px; width:100%; max-width:440px; box-shadow:0 20px 60px rgba(0,0,0,.15); position:relative; }
.pj-modal-title { font-size:1.1rem; font-weight:700; color:#0a0a0a; margin:0 0 20px; }
.pj-close { position:absolute; top:20px; right:20px; background:none; border:none; cursor:pointer; color:#bbb; padding:4px; border-radius:6px; transition:color .15s; }
.pj-close:hover { color:#333; }

.pj-label { display:block; font-size:0.75rem; font-weight:600; color:#333; margin-bottom:6px; letter-spacing:.03em; text-transform:uppercase; }
.pj-input { width:100%; padding:10px 13px; font-family:'Open Sans',sans-serif; font-size:0.85rem; color:#111; background:#f7f7f7; border:1.5px solid #ebebeb; border-radius:10px; outline:none; transition:border-color .18s,box-shadow .18s; }
.pj-input::placeholder { color:#bbb; }
.pj-input:focus { border-color:#111; background:#fff; box-shadow:0 0 0 3px rgba(10,10,10,.06); }
.pj-textarea { resize:none; }

.pj-modal-btns { display:flex; gap:10px; margin-top:20px; }
.pj-btn-cancel { background:#f7f7f7; color:#555; border:1.5px solid #ebebeb; box-shadow:none; }
.pj-btn-cancel:hover { background:#efefef; color:#111; transform:none; box-shadow:none; }

.pj-spinner { display:flex; justify-content:center; padding:60px 0; }
.pj-spinner-ring { width:28px; height:28px; border:2.5px solid #ebebeb; border-top-color:#0a0a0a; border-radius:50%; animation:spin .7s linear infinite; }
@keyframes spin { to{transform:rotate(360deg);} }
`;

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const r = await projectsApi.list();
      setProjects(r.data || []);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) return toast.error('Project name is required');
    setCreating(true);
    try {
      await projectsApi.create(form);
      toast.success('Project created!');
      setModalOpen(false);
      setForm({ name: '', description: '' });
      load();
    } catch (err) {
      toast.error(err?.message || 'Failed to create project');
    } finally { setCreating(false); }
  };

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <style>{S}</style>
      <Layout title="Projects" subtitle="Organise your database schemas and queries">
        <div className="pj" style={{ maxWidth: 1100 }}>

          <div className="pj-toolbar">
            <div className="pj-search-wrap">
              <Search size={14} className="pj-search-icon" />
              <input className="pj-search" placeholder="Search projects..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <button className="pj-btn" onClick={() => setModalOpen(true)}>
              <Plus size={14} /> New Project
            </button>
          </div>

          {loading ? (
            <div className="pj-spinner"><div className="pj-spinner-ring" /></div>
          ) : filtered.length === 0 ? (
            <div className="pj-empty">
              <FolderOpen size={36} style={{ color: '#ddd', margin: '0 auto' }} />
              <p className="pj-empty-title">{search ? 'No results found' : 'No projects yet'}</p>
              <p>{search ? 'Try a different search term' : 'Create your first project to start generating SQL queries with AI.'}</p>
              {!search && <button className="pj-btn" onClick={() => setModalOpen(true)}><Plus size={14} /> Create Project</button>}
            </div>
          ) : (
            <motion.div
              className="pj-grid"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
            >
              {filtered.map((p) => (
                <motion.a
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="pj-card"
                  variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } }}
                >
                  <div className="pj-card-top">
                    <div className="pj-card-icon"><FolderOpen size={17} /></div>
                    <span className={`schema-badge ${p.hasSchema ? 'schema-yes' : 'schema-no'}`}>
                      {p.hasSchema ? 'Schema Ready' : 'No Schema'}
                    </span>
                  </div>
                  <p className="pj-card-name">{p.name}</p>
                  {p.description && <p className="pj-card-desc">{p.description}</p>}
                  <div className="pj-card-foot">
                    <span className="pj-card-meta"><Calendar size={11} />{new Date(p.createdAt).toLocaleDateString()}</span>
                    <span className="pj-card-meta"><Database size={11} />{p.hasSchema ? 'Schema uploaded' : 'Awaiting schema'}</span>
                  </div>
                </motion.a>
              ))}
            </motion.div>
          )}
        </div>

        <AnimatePresence>
          {modalOpen && (
            <motion.div className="pj-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}>
              <motion.div className="pj-modal pj" initial={{ opacity: 0, y: 20, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }}>
                <button className="pj-close" onClick={() => setModalOpen(false)}><X size={16} /></button>
                <p className="pj-modal-title">Create New Project</p>
                <div style={{ marginBottom: 14 }}>
                  <label className="pj-label">Project Name</label>
                  <input className="pj-input" placeholder="e.g. E-Commerce Analytics" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="pj-label">Description <span style={{ color: '#ccc', textTransform: 'none', fontWeight: 400 }}>(optional)</span></label>
                  <textarea className="pj-input pj-textarea" rows={3} placeholder="What is this project about?" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="pj-modal-btns">
                  <button className="pj-btn pj-btn-cancel" style={{ flex: 1 }} onClick={() => setModalOpen(false)}>Cancel</button>
                  <button className="pj-btn" style={{ flex: 1 }} onClick={handleCreate} disabled={creating}>
                    {creating ? 'Creating…' : <><Plus size={14} /> Create</>}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </Layout>
    </>
  );
}