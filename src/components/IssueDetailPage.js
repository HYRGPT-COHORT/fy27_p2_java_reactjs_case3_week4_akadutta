
 
import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { getIssueById, updateIssueStatus } from '../services/issueService';
import { STATUSES, STATUS_DISPLAY } from './AssigneeDashboard';
 
export default function IssueDetailPage() {
  const { id }     = useParams();
  const { state }  = useLocation();
  const navigate   = useNavigate();
 
  const [issue,    setIssue]    = useState(state?.issue || null);
  const [selected, setSelected] = useState('');
  const [saving,   setSaving]   = useState(false);
  const [saveMsg,  setSaveMsg]  = useState('');
 
  useEffect(() => {
    if (!issue) {
      // Direct URL access — fall back to API call
      getIssueById(id).then(res => {
        if (res.success) { setIssue(res.data); setSelected(res.data.status); }
      });
    } else {
      setSelected(issue.status);
    }
  }, [id]);
 
  const handleStatusSave = async () => {
    if (!selected || selected === issue.status) return;
    setSaving(true);
    setSaveMsg('');
    const res = await updateIssueStatus(issue.id, selected);
    if (res.success) {
      setIssue(res.data);
      setSelected(res.data.status);
      setSaveMsg(`✅ Moved to "${STATUS_DISPLAY[res.data.status]}" successfully!`);
    } else {
      setSaveMsg('❌ Failed to update status. Please try again.');
    }
    setSaving(false);
  };
 
  if (!issue) return <p style={d.loading}>Loading issue...</p>;
 
  const currentSt  = STATUSES.find(s => s.key === issue.status) || STATUSES[0];
  const selectedSt = STATUSES.find(s => s.key === selected)     || STATUSES[0];
  const hasChanged = selected !== issue.status;
 
  return (
    <div style={d.page}>
      {/* Header */}
      <div style={{ ...d.header, background: currentSt.color }}>
        <button style={d.backBtn} onClick={() => navigate('/dashboard/assignee')}>← Back</button>
        <h2 style={d.headerTitle}>Issue #{issue.id}</h2>
        <span style={d.headerBadge}>{STATUS_DISPLAY[issue.status]}</span>
      </div>
 
      <div style={d.body}>
        {/* Issue Details */}
        <div style={d.card}>
          <h3 style={d.summary}>{issue.summary}</h3>
          {issue.description && <p style={d.desc}>{issue.description}</p>}
          <div style={d.metaGrid}>
            <MetaItem label="Priority"     value={issue.priority} />
            <MetaItem label="Type"         value={issue.type} />
            <MetaItem label="Status"       value={STATUS_DISPLAY[issue.status] || issue.status} />
            {issue.sprint      && <MetaItem label="Sprint"       value={issue.sprint} />}
            {issue.storyPoint  && <MetaItem label="Story Points" value={issue.storyPoint} />}
            {issue.tags        && <MetaItem label="Tags"         value={issue.tags} />}
            {issue.createdOn   && <MetaItem label="Created On"   value={issue.createdOn} />}
            {issue.lastUpdated && <MetaItem label="Last Updated" value={issue.lastUpdated} />}
          </div>
        </div>
 
        {/* Status Changer */}
        <div style={d.card}>
          <h4 style={d.sectionTitle}>Move Issue To</h4>
          <p style={d.hint}>Select a stage and click Save — the card shifts to that column on the board.</p>
 
          <div style={d.statusGrid}>
            {STATUSES.map(st => (
              <button
                key={st.key}
                style={{
                  ...d.statusBtn,
                  background: selected === st.key ? st.color : '#f9f9f9',
                  color:      selected === st.key ? '#fff'   : '#333',
                  border:     `2px solid ${st.color}`,
                  transform:  selected === st.key ? 'scale(1.03)' : 'scale(1)',
                }}
                onClick={() => { setSelected(st.key); setSaveMsg(''); }}
              >
                {st.label}
                {issue.status === st.key && <span style={d.currentTag}>● current</span>}
              </button>
            ))}
          </div>
 
          {saveMsg && (
            <p style={{
              ...d.saveMsg,
              color:      saveMsg.startsWith('✅') ? '#2e7d32' : '#c62828',
              background: saveMsg.startsWith('✅') ? '#f1f8e9' : '#ffebee',
            }}>
              {saveMsg}
            </p>
          )}
 
          <div style={d.actions}>
            <button
              style={{
                ...d.saveBtn,
                background: hasChanged ? selectedSt.color : '#bdbdbd',
                cursor: (hasChanged && !saving) ? 'pointer' : 'not-allowed',
              }}
              onClick={handleStatusSave}
              disabled={!hasChanged || saving}
            >
              {saving ? '⏳ Saving…' : hasChanged
                ? `Move to "${STATUS_DISPLAY[selected]}"`
                : 'No changes to save'}
            </button>
            <button style={d.cancelBtn} onClick={() => navigate('/dashboard/assignee')}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
 
function MetaItem({ label, value }) {
  return (
    <div style={d.metaItem}>
      <span style={d.metaLabel}>{label}</span>
      <span style={d.metaValue}>{value ?? '—'}</span>
    </div>
  );
}
 
const d = {
  page:        { minHeight:'100vh', background:'#f5f5f5', fontFamily:'sans-serif' },
  loading:     { padding:32, color:'#888', textAlign:'center', fontSize:'1rem' },
  header:      { display:'flex', alignItems:'center', gap:16, padding:'14px 24px', color:'#fff' },
  headerTitle: { margin:0, fontWeight:700, flex:1, fontSize:'1.1rem' },
  headerBadge: { background:'rgba(255,255,255,0.25)', borderRadius:12,
                 padding:'3px 12px', fontSize:'0.85rem', fontWeight:600 },
  backBtn:     { background:'rgba(255,255,255,0.2)', border:'none', color:'#fff',
                 borderRadius:6, padding:'6px 14px', cursor:'pointer', fontSize:'0.9rem' },
  body:        { maxWidth:800, margin:'32px auto', padding:'0 16px',
                 display:'flex', flexDirection:'column', gap:20 },
  card:        { background:'#fff', borderRadius:10, padding:24,
                 boxShadow:'0 1px 4px rgba(0,0,0,0.08)' },
  summary:     { margin:'0 0 12px', fontSize:'1.15rem', color:'#1a1a1a', fontWeight:700 },
  desc:        { color:'#555', lineHeight:1.6, margin:'0 0 16px', fontSize:'0.9rem' },
  metaGrid:    { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px,1fr))', gap:12 },
  metaItem:    { background:'#f5f5f5', borderRadius:6, padding:'10px 14px' },
  metaLabel:   { display:'block', fontSize:'0.7rem', color:'#888',
                 marginBottom:4, textTransform:'uppercase', letterSpacing:'0.5px' },
  metaValue:   { fontWeight:700, fontSize:'0.88rem', color:'#263238' },
  sectionTitle:{ margin:'0 0 4px', color:'#1a1a1a', fontWeight:700, fontSize:'1rem' },
  hint:        { margin:'0 0 16px', color:'#888', fontSize:'0.82rem' },
  statusGrid:  { display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12, marginBottom:20 },
  statusBtn:   { padding:'14px 10px', borderRadius:8, fontWeight:700, fontSize:'0.88rem',
                 cursor:'pointer', transition:'all 0.18s ease', textAlign:'center',
                 display:'flex', flexDirection:'column', alignItems:'center', gap:4 },
  currentTag:  { fontSize:'0.68rem', fontWeight:500, opacity:0.85 },
  saveMsg:     { fontWeight:600, fontSize:'0.88rem', margin:'0 0 16px',
                 padding:'10px 14px', borderRadius:6 },
  actions:     { display:'flex', gap:12 },
  saveBtn:     { flex:1, padding:'12px', border:'none', borderRadius:8,
                 color:'#fff', fontWeight:700, fontSize:'0.95rem', transition:'background 0.15s' },
  cancelBtn:   { padding:'12px 24px', background:'#eceff1', border:'none', borderRadius:8,
                 color:'#37474f', fontWeight:700, cursor:'pointer', fontSize:'0.95rem' },
};