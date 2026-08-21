

import React, { useState, useEffect, useMemo, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getProjectsByOwner } from '../services/projectService';
import { getIssuesByOwner, updateIssue } from '../services/issueService'; // ✅ updateIssue added

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES   = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const TYPES      = ['BUG', 'TASK', 'STORY', 'EPIC'];

export default function ProjectOwnerDashboard() {
  const { user, ctxLogout }       = useContext(AuthContext);
  const navigate                  = useNavigate();
  const [projects,  setProjects]  = useState([]);
  const [issues,    setIssues]    = useState([]);
  const [activeNav, setActiveNav] = useState('dashboard');
  const [search,    setSearch]    = useState('');
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [editIssue, setEditIssue] = useState(null); 

  useEffect(() => {
    if (!user?.userId) { navigate('/login'); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [pRes, iRes] = await Promise.all([
      getProjectsByOwner(user.userId),
      getIssuesByOwner(user.userId)
    ]);
    if (!pRes.success || !iRes.success) setError('Failed to load data. Please refresh.');
    setProjects(pRes.data);
    setIssues(iRes.data);
    setLoading(false);
  };

  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    try {
      const regex = new RegExp(search, 'i');
      return issues.filter(i => regex.test(i.summary) || regex.test(i.description || ''));
    } catch { return []; }
  }, [search, issues]);

  const handleLogout = () => { ctxLogout(); navigate('/login'); };

  const handleNav = (key) => {
    setSearch('');
    if (key === 'create-issue')   { navigate('/dashboard/owner/create-issue');   return; }
    if (key === 'create-project') { navigate('/dashboard/owner/create-project'); return; }
    setActiveNav(key);
  };

  
  const handleIssueUpdate = async (updatedIssue) => {
    try {
      const res = await updateIssue(updatedIssue.id, updatedIssue);
      if (res.success) {
        setIssues(prev => prev.map(i => i.id === updatedIssue.id ? res.data : i));
        setEditIssue(null);
      }
    } catch {
      alert('Failed to update issue. Please try again.');
    }
  };

  const navLinks = [
    { key: 'dashboard',  label: '📊 Project Dashboard' },
    { key: 'my-issues',  label: '🐛 My Issues'          }, 
    { key: 'create-issue',   label: '➕ Create Issue'   },
    { key: 'create-project', label: '📂 Create Project' },
  ];

  return (
    <div style={s.page}>

      
      <header style={s.header}>
        <input style={s.searchBar} type="text"
          placeholder="🔍 Search issues (RegEx supported)..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <h2 style={{ margin: 0, whiteSpace: 'nowrap' }}>Issue Tracking System</h2>
      </header>

      <div style={s.body}>

        
        <aside style={s.sidebar}>
          <div style={s.userCard}>
            <p style={s.userName}>{user?.name}</p>
            <p style={s.userEmail}>{user?.email}</p>
            <hr style={{ borderColor: '#455a64', margin: '10px 0' }} />
            <p style={s.stat}>📁 Projects Created: <strong>{projects.length}</strong></p>
            <p style={s.stat}>🐛 Issues Created: <strong>{issues.length}</strong></p>
          </div>
          <nav>
            <ul style={s.navList}>
              {navLinks.map(({ key, label }) => (
                <li key={key}
                  style={{ ...s.navItem, ...(activeNav === key ? s.navActive : {}) }}
                  onClick={() => handleNav(key)}>
                  {label}
                </li>
              ))}
              <li style={s.logoutBtn} onClick={handleLogout}>🚪 Logout</li>
            </ul>
          </nav>
        </aside>

        
        <main style={s.main}>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          {loading
            ? <p>Loading...</p>
            : search.trim()
              ? <SearchResults results={searchResults} search={search} projects={projects} />
              : activeNav === 'my-issues'
                ? <IssuesDashboard             
                    issues={issues}
                    projects={projects}
                    onEdit={setEditIssue}
                  />
                : <ProjectDashboard projects={projects} />}
        </main>
      </div>

      
      {editIssue && (
        <EditIssueModal
          issue={editIssue}
          projects={projects}
          onSave={handleIssueUpdate}
          onClose={() => setEditIssue(null)}
        />
      )}
    </div>
  );
}


function ProjectDashboard({ projects }) {
  if (projects.length === 0) return (
    <div style={{ textAlign: 'center', marginTop: 60 }}>
      <p style={{ fontSize: '1.1rem', color: '#555' }}>No Projects Available.</p>
      <Link to="/dashboard/owner/create-project" style={s.createLink}>+ Create Project</Link>
    </div>
  );
  return (
    <>
      <h3>Your Projects</h3>
      <div style={s.grid}>
        {projects.map(p => (
          <div key={p.id} style={s.card}>
            <h4 style={{ margin: '0 0 8px', color: '#1976d2' }}>{p.projectName}</h4>
            <p style={s.cardRow}>🗓 Start: {p.startDate || '—'}</p>
            <p style={s.cardRow}>🏁 End: {p.endDate || '—'}</p>
          </div>
        ))}
      </div>
    </>
  );
}


function IssuesDashboard({ issues, projects, onEdit }) {
  const statusColor   = { OPEN:'#1976d2', IN_PROGRESS:'#f57c00', RESOLVED:'#388e3c', CLOSED:'#757575' };
  const priorityColor = { LOW:'#43a047', MEDIUM:'#f9a825', HIGH:'#e64a19', CRITICAL:'#b71c1c' };
  const badge = (label, color) => (
    <span style={{ background: color, color: '#fff', padding: '2px 8px', borderRadius: 12, fontSize: '0.78rem' }}>
      {label}
    </span>
  );
  const getProjectName = (projectId) =>
    projects.find(p => p.id === projectId)?.projectName || '—';

  if (issues.length === 0) return (
    <p style={{ color: '#888', marginTop: 40, textAlign: 'center' }}>No issues created yet.</p>
  );

  return (
    <>
      <h3>My Issues ({issues.length})</h3>
      <table style={s.table}>
        <thead>
          <tr style={{ background: '#1976d2', color: '#fff' }}>
            {['Project', 'Summary', 'Status', 'Priority', 'Type', 'Sprint', 'Action'].map(h =>
              <th key={h} style={s.th}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {issues.map(issue => (
            <tr key={issue.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
              <td style={s.td}>{getProjectName(issue.project)}</td>
              <td style={s.td}>{issue.summary}</td>
              <td style={s.td}>{badge(issue.status,   statusColor[issue.status]    || '#999')}</td>
              <td style={s.td}>{badge(issue.priority, priorityColor[issue.priority] || '#999')}</td>
              <td style={s.td}>{issue.type}</td>
              <td style={s.td}>{issue.sprint || '—'}</td>
              <td style={s.td}>
                <button onClick={() => onEdit(issue)} style={s.editBtn}>✏️ Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}


function EditIssueModal({ issue, projects, onSave, onClose }) {
  const [form, setForm] = useState({ ...issue });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave({
      ...form,
      project:    parseInt(form.project),
      assignee:   form.assignee ? parseInt(form.assignee) : null,
      storyPoint: form.storyPoint ? parseInt(form.storyPoint) : null,
    });
    setSaving(false);
  };

  return (
    <div style={s.overlay}>
      <div style={s.modal}>
        <h3 style={s.modalTitle}>✏️ Edit Issue #{issue.id}</h3>
        <form onSubmit={handleSubmit} style={s.modalForm}>

          <div style={s.mField}>
            <label style={s.label}>Summary *</label>
            <input name="summary" value={form.summary} onChange={handleChange}
              required style={s.input} />
          </div>

          <div style={s.mField}>
            <label style={s.label}>Description</label>
            <textarea name="description" value={form.description || ''} onChange={handleChange}
              rows={2} style={s.textarea} />
          </div>

          <div style={s.mRow}>
            <div style={s.mField}>
              <label style={s.label}>Project *</label>
              <select name="project" value={form.project} onChange={handleChange} style={s.input}>
                {projects.map(p => <option key={p.id} value={p.id}>{p.projectName}</option>)}
              </select>
            </div>
            <div style={s.mField}>
              <label style={s.label}>Assignee ID</label>
              <input name="assignee" type="number" value={form.assignee || ''}
                onChange={handleChange} style={s.input} />
            </div>
          </div>

          <div style={s.mRow}>
            {[['priority', PRIORITIES], ['status', STATUSES], ['type', TYPES]].map(([name, opts]) => (
              <div key={name} style={s.mField}>
                <label style={s.label}>{name.charAt(0).toUpperCase() + name.slice(1)} *</label>
                <select name={name} value={form[name]} onChange={handleChange} style={s.input}>
                  {opts.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>

          <div style={s.mRow}>
            <div style={s.mField}>
              <label style={s.label}>Sprint</label>
              <input name="sprint" value={form.sprint || ''} onChange={handleChange} style={s.input} />
            </div>
            <div style={s.mField}>
              <label style={s.label}>Story Points</label>
              <input name="storyPoint" type="number" value={form.storyPoint || ''}
                onChange={handleChange} style={s.input} min={0} />
            </div>
            <div style={s.mField}>
              <label style={s.label}>Tags</label>
              <input name="tags" value={form.tags || ''} onChange={handleChange} style={s.input} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button type="submit" disabled={saving} style={s.saveBtn}>
              {saving ? 'Saving...' : '💾 Save Changes'}
            </button>
            <button type="button" onClick={onClose} style={s.cancelBtn}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}


function SearchResults({ results, search, projects }) {
  const statusColor   = { OPEN:'#1976d2', IN_PROGRESS:'#f57c00', RESOLVED:'#388e3c', CLOSED:'#757575' };
  const priorityColor = { LOW:'#43a047', MEDIUM:'#f9a825', HIGH:'#e64a19', CRITICAL:'#b71c1c' };
  const badge = (label, color) => (
    <span style={{ background: color, color: '#fff', padding: '2px 8px', borderRadius: 12, fontSize: '0.78rem' }}>
      {label}
    </span>
  );
  const getProjectName = (projectId) =>
    projects.find(p => p.id === projectId)?.projectName || '—';

  return (
    <>
      <h3>Results for: <em>"{search}"</em> ({results.length} found)</h3>
      {results.length === 0
        ? <p style={{ color: '#888' }}>No issues match your search.</p>
        : <table style={s.table}>
            <thead>
              <tr style={{ background: '#1976d2', color: '#fff' }}>
                {['Project','Summary','Description','Status','Priority','Type','Sprint'].map(h =>
                  <th key={h} style={s.th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {results.map(issue => (
                <tr key={issue.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={s.td}>{getProjectName(issue.project)}</td>
                  <td style={s.td}>{issue.summary}</td>
                  <td style={s.td}>{issue.description || '—'}</td>
                  <td style={s.td}>{badge(issue.status,   statusColor[issue.status]   || '#999')}</td>
                  <td style={s.td}>{badge(issue.priority, priorityColor[issue.priority] || '#999')}</td>
                  <td style={s.td}>{issue.type}</td>
                  <td style={s.td}>{issue.sprint || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>}
    </>
  );
}


const s = {
  page:      { display:'flex', flexDirection:'column', height:'100vh', fontFamily:'sans-serif' },
  header:    { display:'flex', alignItems:'center', justifyContent:'space-between',
               background:'#1976d2', color:'#fff', padding:'10px 24px' },
  searchBar: { flex:1, maxWidth:460, padding:'8px 12px', borderRadius:6,
               border:'none', fontSize:'0.9rem', marginRight:24 },
  body:      { display:'flex', flex:1, overflow:'hidden' },
  sidebar:   { width:240, background:'#263238', color:'#eceff1', padding:16,
               display:'flex', flexDirection:'column', overflowY:'auto' },
  userCard:  { marginBottom:20, lineHeight:1.8, fontSize:'0.88rem' },
  userName:  { fontWeight:700, fontSize:'1rem', margin:0 },
  userEmail: { color:'#90a4ae', margin:'2px 0 0', fontSize:'0.82rem' },
  stat:      { margin:'2px 0', fontSize:'0.85rem' },
  navList:   { listStyle:'none', padding:0, margin:0 },
  navItem:   { padding:'10px 12px', borderRadius:6, cursor:'pointer',
               marginBottom:4, fontSize:'0.9rem', transition:'background 0.15s' },
  navActive: { background:'#1976d2' },
  logoutBtn: { padding:'10px 12px', borderRadius:6, cursor:'pointer',
               color:'#ef9a9a', marginTop:16, fontSize:'0.9rem' },
  main:      { flex:1, padding:24, overflowY:'auto', background:'#f5f5f5' },
  grid:      { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px,1fr))', gap:16 },
  card:      { background:'#fff', borderRadius:8, padding:16, boxShadow:'0 1px 4px rgba(0,0,0,0.1)' },
  cardRow:   { margin:'4px 0', fontSize:'0.85rem', color:'#555' },
  createLink:{ display:'inline-block', marginTop:12, padding:'8px 20px',
               background:'#1976d2', color:'#fff', borderRadius:6, textDecoration:'none' },
  table:     { width:'100%', borderCollapse:'collapse', background:'#fff',
               borderRadius:8, overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.08)' },
  th:        { padding:'10px 14px', textAlign:'left', fontSize:'0.85rem' },
  td:        { padding:'10px 14px', fontSize:'0.85rem', color:'#333' },
  editBtn:   { padding:'4px 12px', background:'#1976d2', color:'#fff', border:'none',
               borderRadius:4, cursor:'pointer', fontSize:'0.82rem' },
  // Modal styles
  overlay:   { position:'fixed', inset:0, background:'rgba(0,0,0,0.45)',
               display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 },
  modal:     { background:'#fff', borderRadius:8, padding:28, width:'100%',
               maxWidth:680, maxHeight:'90vh', overflowY:'auto',
               boxShadow:'0 4px 24px rgba(0,0,0,0.18)' },
  modalTitle:{ margin:'0 0 20px', fontSize:18, fontWeight:700,
               borderLeft:'4px solid #1976d2', paddingLeft:10 },
  modalForm: { display:'flex', flexDirection:'column', gap:14 },
  mRow:      { display:'flex', gap:12, flexWrap:'wrap' },
  mField:    { display:'flex', flexDirection:'column', gap:5, flex:1, minWidth:160 },
  label:     { fontSize:13, fontWeight:600, color:'#282728' },
  input:     { padding:'7px 10px', border:'1px solid #ddd', borderRadius:4, fontSize:14 },
  textarea:  { padding:'7px 10px', border:'1px solid #ddd', borderRadius:4,
               fontSize:14, resize:'vertical', fontFamily:'inherit' },
  saveBtn:   { padding:'9px 22px', background:'#1976d2', color:'#fff', border:'none',
               borderRadius:4, fontSize:14, fontWeight:700, cursor:'pointer' },
  cancelBtn: { padding:'9px 22px', background:'#fff', color:'#333',
               border:'1px solid #ddd', borderRadius:4, fontSize:14, cursor:'pointer' },
};
