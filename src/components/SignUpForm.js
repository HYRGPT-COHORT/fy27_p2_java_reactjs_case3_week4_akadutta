
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/userService';

function SignUpForm() {
  const navigate = useNavigate();

  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    profile: '',
    role: '',
  });

  
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    role: false,
  });

  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;

  const errors = {
    name: !formData.name.trim() ? 'Name is required.' : '',
    email: !formData.email
      ? 'Email is required.'
      : !emailRegex.test(formData.email)
      ? 'Enter a valid email address.'
      : '',
    password: !formData.password
      ? 'Password is required.'
      : !passwordRegex.test(formData.password)
      ? 'Min 6 chars with at least one letter and one number.'
      : '',
    role: !formData.role ? 'Please select a role.' : '',
  };

  const isFormValid =
    !errors.name && !errors.email && !errors.password && !errors.role;

  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setServerError('');
    setSuccessMessage('');
  };

  const handleBlur = (e) => {
    if (e.target.name in touched) {
      setTouched({ ...touched, [e.target.name]: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, role: true });
    if (!isFormValid) return;

    setLoading(true);
    try {
      const result = await registerUser({
        name: formData.name.trim(),
        email: formData.email,
        password: formData.password,
        profile: formData.profile.trim(),
        role: parseInt(formData.role),
      });

      setSuccessMessage(result.message);
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      setServerError('Something went wrong. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  
  const inputStyle = {
    padding: '10px 14px',
    border: '1.5px solid #90caf9',
    borderRadius: '7px',
    fontSize: '0.95rem',
    color: '#263238',
    background: '#f0f7ff',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#1565c0',
  };

  const groupStyle = {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '16px',
    gap: '5px',
  };

  
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0d47a1, #1976d2, #42a5f5)',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    }}>

      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        padding: '40px 36px',
        width: '100%',
        maxWidth: '440px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
      }}>

        <h2 style={{
          textAlign: 'center',
          color: '#0d47a1',
          marginBottom: '28px',
          fontSize: '1.6rem',
          fontWeight: 700,
        }}>
          Issue Tracker - Sign Up
        </h2>

        <form onSubmit={handleSubmit} noValidate>

          
          <div style={groupStyle}>
            <label style={labelStyle}>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your full name"
              style={inputStyle}
            />
            {touched.name && errors.name && (
              <span style={{ color: 'red', fontSize: '0.8rem' }}>{errors.name}</span>
            )}
          </div>

          
          <div style={groupStyle}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your email"
              style={inputStyle}
            />
            {touched.email && errors.email && (
              <span style={{ color: 'red', fontSize: '0.8rem' }}>{errors.email}</span>
            )}
          </div>

          
          <div style={groupStyle}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Min 6 chars, at least one letter & number"
              style={inputStyle}
            />
            {touched.password && errors.password && (
              <span style={{ color: 'red', fontSize: '0.8rem' }}>{errors.password}</span>
            )}
          </div>

          
          <div style={groupStyle}>
            <label style={labelStyle}>Profile</label>
            <input
              type="text"
              name="profile"
              value={formData.profile}
              onChange={handleChange}
              placeholder="e.g. Software Developer, Backend Dev, QA Engineer"
              style={inputStyle}
            />
            
          </div>

          
          <div style={groupStyle}>
            <label style={labelStyle}>Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              onBlur={handleBlur}
              style={inputStyle}
            >
              <option value="">-- Select Role --</option>
              <option value="0">Project Owner</option>
              <option value="1">Assignee</option>
            </select>
            {touched.role && errors.role && (
              <span style={{ color: 'red', fontSize: '0.8rem' }}>{errors.role}</span>
            )}
          </div>

          
          {serverError && (
            <p style={{ color: 'red', fontSize: '0.85rem', marginBottom: '10px' }}>{serverError}</p>
          )}

          
          {successMessage && (
            <p style={{ color: 'green', fontSize: '0.85rem', marginBottom: '10px' }}>
              {successMessage} Redirecting to login...
            </p>
          )}

          
          <button
            type="submit"
            disabled={!isFormValid || loading}
            style={{
              width: '100%',
              padding: '12px',
              marginTop: '8px',
              backgroundColor: !isFormValid || loading ? '#90caf9' : '#1976d2',
              color: '#ffffff',
              fontSize: '1rem',
              fontWeight: 600,
              border: 'none',
              borderRadius: '7px',
              cursor: !isFormValid || loading ? 'not-allowed' : 'pointer',
              letterSpacing: '0.3px',
            }}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>

        </form>

        
        <p style={{ marginTop: '22px', textAlign: 'center', fontSize: '0.875rem', color: '#607d8b' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#1976d2', fontWeight: 600, textDecoration: 'none' }}>
            Login
          </Link>
        </p>

      </div>
    </div>
  );
}

export default SignUpForm;


