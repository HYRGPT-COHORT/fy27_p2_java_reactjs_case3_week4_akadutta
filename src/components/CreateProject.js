

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProject } from '../services/projectService';

const s = {
  wrapper: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    fontFamily: 'Open Sans, sans-serif'
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '40px',
    width: '100%',
    maxWidth: '480px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.1)'
  },
  title: {
    fontSize: '22px',
    fontWeight: 700,
    color: '#282728',
    marginBottom: '28px'
  },
  fieldWrapper: {
    marginBottom: '20px',
    display: 'flex',
    flexDirection: 'column'
  },
  label: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#282728',
    marginBottom: '6px'
  },
  input: {
    padding: '10px 12px',
    fontSize: '14px',
    border: '1px solid #E6E6E6',
    borderRadius: '6px',
    outline: 'none',
    color: '#282728',
    backgroundColor: '#fff'
  },
  inputError: {
    border: '1px solid #DA291C'
  },
  errorText: {
    fontSize: '12px',
    color: '#DA291C',
    marginTop: '4px'
  },
  serverError: {
    backgroundColor: '#fdecea',
    color: '#DA291C',
    padding: '10px 14px',
    borderRadius: '6px',
    fontSize: '13px',
    marginBottom: '20px',
    border: '1px solid #DA291C'
  },
  actions: {
    display: 'flex',
    gap: '12px',
    marginTop: '8px'
  },
  btnPrimary: {
    backgroundColor: '#86BC25',
    color: '#fff',
    border: 'none',
    padding: '10px 24px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  btnDisabled: {
    backgroundColor: '#b5d97a',
    color: '#fff',
    border: 'none',
    padding: '10px 24px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'not-allowed'
  },
  btnSecondary: {
    backgroundColor: '#fff',
    color: '#282728',
    border: '1px solid #E6E6E6',
    padding: '10px 24px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer'
  }
};

export default function CreateProject() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const [form, setForm] = useState({ projectName: '', startDate: '', endDate: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.projectName.trim())
      newErrors.projectName = 'Project name is required';
    if (form.startDate && form.endDate && form.endDate < form.startDate)
      newErrors.endDate = 'End date cannot be before start date';
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      projectName: form.projectName.trim(),
      projectOwner: user?.userId,
      startDate: form.startDate || null,
      endDate: form.endDate || null
    };

    try {
      setLoading(true);
      setServerError('');
      await createProject(payload);
      navigate('/dashboard/owner');
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Failed to create project. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.wrapper}>
      <div style={s.card}>
        <div style={s.title}>Create New Project</div>

        {serverError && <div style={s.serverError}>{serverError}</div>}

        <form onSubmit={handleSubmit}>

          {/* Project Name */}
          <div style={s.fieldWrapper}>
            <label style={s.label}>Project Name *</label>
            <input
              style={{ ...s.input, ...(errors.projectName ? s.inputError : {}) }}
              name="projectName"
              value={form.projectName}
              onChange={handleChange}
              placeholder="Enter project name"
            />
            {errors.projectName && <span style={s.errorText}>{errors.projectName}</span>}
          </div>

          {/* Start Date */}
          <div style={s.fieldWrapper}>
            <label style={s.label}>Start Date</label>
            <input
              style={s.input}
              type="date"
              name="startDate"
              value={form.startDate}
              onChange={handleChange}
            />
          </div>

          {/* End Date */}
          <div style={s.fieldWrapper}>
            <label style={s.label}>End Date</label>
            <input
              style={{ ...s.input, ...(errors.endDate ? s.inputError : {}) }}
              type="date"
              name="endDate"
              value={form.endDate}
              onChange={handleChange}
            />
            {errors.endDate && <span style={s.errorText}>{errors.endDate}</span>}
          </div>

          {/* Buttons */}
          <div style={s.actions}>
            <button
              type="submit"
              style={loading ? s.btnDisabled : s.btnPrimary}
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Project'}
            </button>
            <button
              type="button"
              style={s.btnSecondary}
              onClick={() => navigate('/dashboard/owner')}
              disabled={loading}
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
