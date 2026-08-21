

import React, { useState, useEffect } from 'react';
import { createIssue } from '../services/issueService';       
import { getProjectsByOwner } from '../services/projectService'; 
import { useNavigate } from 'react-router-dom';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES   = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const TYPES      = ['BUG', 'TASK', 'STORY', 'EPIC'];

const initialForm = {
  summary: '', description: '', project: '',
  assignee: '', priority: '', status: '', type: '',
  sprint: '', storyPoint: '', tags: '',
};

export default function CreateIssue() {
  const user = JSON.parse(localStorage.getItem('user'));
  const [form, setForm]         = useState(initialForm);
  const [projects, setProjects] = useState([]);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      const result = await getProjectsByOwner(user?.userId); 
      if (result.success) setProjects(result.data);
    };
    fetchProjects();
  }, [user?.userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!form.summary.trim()) return 'Summary is required.';
    if (!form.project)        return 'Project is required.';
    if (!form.priority)       return 'Priority is required.';
    if (!form.status)         return 'Status is required.';
    if (!form.type)           return 'Type is required.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    const payload = {
      summary:     form.summary.trim(),
      description: form.description.trim() || null,
      project:     parseInt(form.project),
      assignee:    form.assignee ? parseInt(form.assignee) : null,
      createdBy:   user?.userId,
      priority:    form.priority,
      status:      form.status,
      type:        form.type,
      sprint:      form.sprint.trim() || null,
      storyPoint:  form.storyPoint ? parseInt(form.storyPoint) : null,
      tags:        form.tags.trim() || null,
    };

    try {
      setLoading(true);
      await createIssue(payload); 
      setSuccess('Issue created successfully!');
      setForm(initialForm);
    } catch {
      setError('Failed to create issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Issue</h2>

        {error   && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>

          <div style={styles.field}>
            <label style={styles.label}>Summary <span style={styles.req}>*</span></label>
            <input name="summary" value={form.summary} onChange={handleChange}
              placeholder="Brief issue summary" style={styles.input} />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange}
              placeholder="Detailed description..." style={styles.textarea} rows={3} />
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Project <span style={styles.req}>*</span></label>
              <select name="project" value={form.project} onChange={handleChange} style={styles.input}>
                <option value="">-- Select Project --</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.projectName}</option>
                ))}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Assignee ID</label>
              <input name="assignee" type="number" value={form.assignee} onChange={handleChange}
                placeholder="User ID" style={styles.input} />
            </div>
          </div>

          <div style={styles.row}>
            {[['priority', PRIORITIES], ['status', STATUSES], ['type', TYPES]].map(([name, opts]) => (
              <div key={name} style={styles.field}>
                <label style={styles.label}>
                  {name.charAt(0).toUpperCase() + name.slice(1)} <span style={styles.req}>*</span>
                </label>
                <select name={name} value={form[name]} onChange={handleChange} style={styles.input}>
                  <option value="">-- Select --</option>
                  {opts.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Sprint</label>
              <input name="sprint" value={form.sprint} onChange={handleChange}
                placeholder="e.g. Sprint 1" style={styles.input} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Story Points</label>
              <input name="storyPoint" type="number" value={form.storyPoint} onChange={handleChange}
                placeholder="e.g. 3" style={styles.input} min={0} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Tags</label>
              <input name="tags" value={form.tags} onChange={handleChange}
                placeholder="e.g. frontend, auth" style={styles.input} />
            </div>
          </div>

          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? 'Creating...' : 'Create Issue'}
          </button>
          <button type="button" onClick={() => navigate('/dashboard/owner')} style={styles.btn}>
  ← Back to Dashboard
</button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page:     { minHeight: '100vh', background: '#F5F5F5', display: 'flex', justifyContent: 'center', padding: '32px 16px' },
  card:     { background: '#fff', borderRadius: 8, padding: 32, width: '100%', maxWidth: 800, boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #E6E6E6' },
  title:    { margin: '0 0 24px', fontSize: 22, fontWeight: 700, color: '#0A0A0A', borderLeft: '4px solid #86BC25', paddingLeft: 12 },
  form:     { display: 'flex', flexDirection: 'column', gap: 16 },
  row:      { display: 'flex', gap: 16, flexWrap: 'wrap' },
  field:    { display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 180 },
  label:    { fontSize: 13, fontWeight: 600, color: '#282728' },
  req:      { color: '#DA291C' },
  input:    { padding: '8px 12px', border: '1px solid #E6E6E6', borderRadius: 4, fontSize: 14, outline: 'none', background: '#fff' },
  textarea: { padding: '8px 12px', border: '1px solid #E6E6E6', borderRadius: 4, fontSize: 14, resize: 'vertical', fontFamily: 'inherit' },
  btn:      { marginTop: 8, padding: '10px 24px', background: '#86BC25', color: '#fff', border: 'none', borderRadius: 4, fontSize: 15, fontWeight: 700, cursor: 'pointer', alignSelf: 'flex-start' },
  error:    { background: '#fff0f0', border: '1px solid #DA291C', color: '#DA291C', padding: '10px 14px', borderRadius: 4, fontSize: 13 },
  success:  { background: '#f0fae6', border: '1px solid #86BC25', color: '#4a6e10', padding: '10px 14px', borderRadius: 4, fontSize: 13 },
};
