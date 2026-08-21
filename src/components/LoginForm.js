
import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { login } from '../services/userService';

function LoginForm() {
  const navigate = useNavigate();
  const { ctxLogin } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: '',
  });

  const [touched, setTouched] = useState({
    email: false,
    password: false,
    role: false,
  });

  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;

  const errors = {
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

  const isFormValid = !errors.email && !errors.password && !errors.role;

  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setServerError('');
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true, role: true });
    if (!isFormValid) return;

    setLoading(true);
    try {
      const result = await login(formData.email, formData.password);

      if (result && result.success) {
        const loggedInUser = result.user;

        
        if (loggedInUser.role !== parseInt(formData.role)) {
          setServerError('Selected role does not match your account.');
          setLoading(false);
          return;
        }

        ctxLogin(loggedInUser); 

        
        if (loggedInUser.role === 0) {
          navigate('/dashboard/owner'); 
        } else {
          navigate('/dashboard/assignee'); 
        }
      } else {
        setServerError('Invalid email or password. Please try again.');
      }
    } catch (error) {
      setServerError('Something went wrong. Please try again later.');
    } finally {
      setLoading(false);
    }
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
        maxWidth: '420px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
      }}>

        <h2 style={{
          textAlign: 'center',
          color: '#0d47a1',
          marginBottom: '28px',
          fontSize: '1.6rem',
          fontWeight: 700,
        }}>
          Issue Tracker - Login
        </h2>

        <form onSubmit={handleSubmit} noValidate>

          
          <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '16px', gap: '5px' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1565c0' }}>
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your email"
              style={{
                padding: '10px 14px',
                border: '1.5px solid #90caf9',
                borderRadius: '7px',
                fontSize: '0.95rem',
                color: '#263238',
                background: '#f0f7ff',
                outline: 'none',
              }}
            />
            {touched.email && errors.email && (
              <span style={{ color: 'red', fontSize: '0.8rem' }}>{errors.email}</span>
            )}
          </div>

          
          <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '16px', gap: '5px' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1565c0' }}>
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your password"
              style={{
                padding: '10px 14px',
                border: '1.5px solid #90caf9',
                borderRadius: '7px',
                fontSize: '0.95rem',
                color: '#263238',
                background: '#f0f7ff',
                outline: 'none',
              }}
            />
            {touched.password && errors.password && (
              <span style={{ color: 'red', fontSize: '0.8rem' }}>{errors.password}</span>
            )}
          </div>

          
          <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '16px', gap: '5px' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1565c0' }}>
              Role
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              onBlur={handleBlur}
              style={{
                padding: '10px 14px',
                border: '1.5px solid #90caf9',
                borderRadius: '7px',
                fontSize: '0.95rem',
                color: '#263238',
                background: '#f0f7ff',
                outline: 'none',
              }}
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
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p style={{ marginTop: '22px', textAlign: 'center', fontSize: '0.875rem', color: '#607d8b' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: '#1976d2', fontWeight: 600, textDecoration: 'none' }}>
            Sign Up
          </Link>
        </p>

      </div>
    </div>
  );
}

export default LoginForm;

