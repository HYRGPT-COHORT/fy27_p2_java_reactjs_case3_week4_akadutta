
 
import React, { useState, useEffect, useMemo, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getIssuesByAssignee } from '../services/issueService';
 

export const STATUSES = [
  { key: 'OPEN',        label: '📋 TO-DO',      color: '#1976d2', light: '#e3f2fd' },
  { key: 'IN_PROGRESS', label: '⚙️ Development', color: '#f57c00', light: '#fff3e0' },
  { key: 'RESOLVED',    label: '🧪 Testing',     color: '#7b1fa2', light: '#f3e5f5' },
  { key: 'CLOSED',      label: '✅ Completed',   color: '#388e3c', light: '#e8f5e9' },
];
 
export const STATUS_DISPLAY = {
  OPEN:        'TO-DO',
  IN_PROGRESS: 'Development',
  RESOLVED:    'Testing',
  CLOSED:      'Completed',
};
 
export default function AssigneeDashboard() {
  const { user, ctxLogout } = useContext(AuthContext);
  const navigate            = useNavigate();
  const [issues,  setIssues]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [search,  setSearch]  = useState('');
 
  useEffect(() => {
    if (!user?.userId) { navigate('/login'); return; }
    fetchIssues();
  }, []);
 
  const fetchIssues = async () => {
    setLoading(true);
    const res = await getIssuesByAssignee(user.userId);
    if (!res.success) setError('Failed to load issues. Please refresh.');
    else setIssues(res.data);
    setLoading(false);
  };
 
  const handleLogout = () => { ctxLogout(); navigate('/login'); };
 
  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    try {
      const regex = new RegExp(search, 'i');
      return issues.filter(i => regex.test(i.summary) || regex.test(i.description || ''));
    } catch { return []; }
  }, [search, issues]);
 
  const grouped = useMemo(() =>
    STATUSES.reduce((acc, st) => {
      acc[st.key] = issues.filter(i => i.status === st.key);
      return acc;
    }, {}),
  [issues]);
 
  return (
    <div style={s.page}>
      <header style={s.header}>
        <input
          style={s.searchBar}
          type="text"
          placeholder="🔍 Search issues (RegEx supported)..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <h2 style={s.appName}>Issue Tracking System</h2>
      </header>
 
      <div style={s.body}>
        <aside style={s.sidebar}>
          <div style={s.userCard}>
            <div style={s.avatar}>{user?.name?.charAt(0).toUpperCase()}</div>
            <p style={s.userName}>{user?.name}</p>
            <p style={s.userEmail}>{user?.email}</p>
            <hr style={{ borderColor: '#455a64', margin: '12px 0' }} />
            <div style={s.statBox}>
              <p style={s.statNum}>{issues.length}</p>
              <p style={s.statLabel}>Issues Assigned</p>
            </div>
            <hr style={{ borderColor: '#455a64', margin: '12px 0' }} />
            {STATUSES.map(st => (
              <p key={st.key} style={s.stat}>
                <span style={{ ...s.dot, background: st.color }} />
                {STATUS_DISPLAY[st.key]}: <strong>{grouped[st.key]?.length || 0}</strong>
              </p>
            ))}
          </div>
          <button style={s.logoutBtn} onClick={handleLogout}>🚪 Logout</button>
        </aside>
 
        <main style={s.main}>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          {loading
            ? <p style={{ color: '#888' }}>Loading issues...</p>
            : search.trim()
              ? <SearchView results={searchResults} search={search} navigate={navigate} />
              : <KanbanView grouped={grouped} navigate={navigate} />}
        </main>
      </div>
    </div>
  );
}
 
function KanbanView({ grouped, navigate }) {
  return (
    <>
      <h3 style={{ marginTop: 0 }}>My Assigned Issues</h3>
      <div style={s.kanban}>
        {STATUSES.map(st => (
          <div key={st.key} style={s.column}>
            <div style={{ ...s.colHeader, background: st.color }}>
              {st.label}
              <span style={s.colCount}>{grouped[st.key].length}</span>
            </div>
            {grouped[st.key].length === 0
              ? <p style={s.empty}>No issues</p>
              : grouped[st.key].map(issue => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    statusColor={st.color}
                    statusLight={st.light}
                    onClick={() => navigate(`/dashboard/assignee/issues/${issue.id}`, { state: { issue } })}
                  />
                ))}
          </div>
        ))}
      </div>
    </>
  );
}
 
export function IssueCard({ issue, statusColor, statusLight, onClick }) {
  return (
    <div
      style={{ ...s.card, borderLeft: `4px solid ${statusColor}`, background: statusLight, cursor: 'pointer' }}
      onClick={onClick}
    >
      <div style={s.cardHeader}>
        <span style={s.cardId}>#{issue.id}</span>
        <span style={{ ...s.badge, background: statusColor }}>
          {STATUS_DISPLAY[issue.status] || issue.status}
        </span>
      </div>
      <p style={s.cardTitle}>{issue.summary}</p>
      {issue.description && <p style={s.cardDesc}>{issue.description}</p>}
      <div style={s.cardFooter}>
        <span style={s.cardMeta}>📅 {issue.createdOn || '—'}</span>
        {issue.priority && <span style={s.typeTag}>{issue.priority}</span>}
      </div>
      {issue.type && (
        <div style={{ marginTop: 6 }}>
          <span style={s.typeTag}>{issue.type}</span>
          {issue.sprint && <span style={s.typeTag}>🏃 {issue.sprint}</span>}
        </div>
      )}
    </div>
  );
}
 
function SearchView({ results, search, navigate }) {
  return (
    <>
      <h3>Results for: <em>"{search}"</em> ({results.length} found)</h3>
      {results.length === 0
        ? <p style={{ color: '#888' }}>No issues match your search.</p>
        : <div style={s.searchGrid}>
            {results.map(issue => {
              const st = STATUSES.find(s => s.key === issue.status) || STATUSES[0];
              return (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  statusColor={st.color}
                  statusLight={st.light}
                  onClick={() => navigate(`/dashboard/assignee/issues/${issue.id}`, { state: { issue } })}
                />
              );
            })}
          </div>}
    </>
  );
}
 
const s = {
  page:       { display:'flex', flexDirection:'column', height:'100vh', fontFamily:'sans-serif' },
  header:     { display:'flex', alignItems:'center', justifyContent:'space-between',
                background:'#1976d2', color:'#fff', padding:'10px 24px' },
  searchBar:  { flex:1, maxWidth:460, padding:'8px 12px', borderRadius:6,
                border:'none', fontSize:'0.9rem', marginRight:24 },
  appName:    { margin:0, whiteSpace:'nowrap', fontWeight:700 },
  body:       { display:'flex', flex:1, overflow:'hidden' },
  sidebar:    { width:220, background:'#263238', color:'#eceff1', padding:16,
                display:'flex', flexDirection:'column', justifyContent:'space-between', overflowY:'auto' },
  userCard:   { lineHeight:1.8, fontSize:'0.88rem' },
  avatar:     { width:48, height:48, borderRadius:'50%', background:'#1976d2',
                color:'#fff', display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:20, fontWeight:700, marginBottom:10 },
  userName:   { fontWeight:700, fontSize:'1rem', margin:0 },
  userEmail:  { color:'#90a4ae', margin:'2px 0 0', fontSize:'0.78rem' },
  statBox:    { textAlign:'center', background:'#37474f', borderRadius:8, padding:'10px 0', margin:'8px 0' },
  statNum:    { fontSize:'1.8rem', fontWeight:800, margin:0, color:'#fff' },
  statLabel:  { fontSize:'0.78rem', color:'#90a4ae', margin:0 },
  stat:       { margin:'3px 0', fontSize:'0.83rem', display:'flex', alignItems:'center', gap:6 },
  dot:        { display:'inline-block', width:10, height:10, borderRadius:'50%', flexShrink:0 },
  logoutBtn:  { padding:'10px 12px', background:'transparent', border:'1px solid #ef9a9a',
                color:'#ef9a9a', borderRadius:6, cursor:'pointer', fontSize:'0.9rem',
                marginBottom:8, textAlign:'left' },
  main:       { flex:1, padding:24, overflowY:'auto', background:'#f5f5f5' },
  kanban:     { display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, alignItems:'start' },
  column:     { background:'#fff', borderRadius:8, overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.08)' },
  colHeader:  { color:'#fff', padding:'10px 14px', fontWeight:700, fontSize:'0.88rem',
                display:'flex', justifyContent:'space-between', alignItems:'center' },
  colCount:   { background:'rgba(255,255,255,0.25)', borderRadius:12,
                padding:'1px 8px', fontSize:'0.8rem', fontWeight:600 },
  empty:      { color:'#bbb', fontSize:'0.82rem', textAlign:'center', padding:'20px 0' },
  card:       { margin:10, borderRadius:6, padding:12, boxShadow:'0 1px 3px rgba(0,0,0,0.07)' },
  cardHeader: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 },
  cardId:     { fontSize:'0.75rem', color:'#888', fontWeight:600 },
  cardTitle:  { margin:'0 0 6px', fontSize:'0.88rem', fontWeight:700, color:'#1a1a1a', lineHeight:1.4 },
  cardDesc:   { margin:'0 0 8px', fontSize:'0.8rem', color:'#555', lineHeight:1.4,
                display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' },
  cardFooter: { display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8 },
  cardMeta:   { fontSize:'0.75rem', color:'#888' },
  badge:      { color:'#fff', padding:'2px 8px', borderRadius:12, fontSize:'0.72rem', fontWeight:600 },
  typeTag:    { display:'inline-block', background:'#eceff1', color:'#37474f', borderRadius:4,
                padding:'2px 7px', fontSize:'0.72rem', marginRight:4, fontWeight:600 },
  searchGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:16 },
};
 