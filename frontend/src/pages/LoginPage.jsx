import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { token, role, initialized, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!initialized || !token) {
      return;
    }
    if (role === 'doctor') {
      navigate('/doctor', { replace: true });
    } else {
      navigate('/my-appointments', { replace: true });
    }
  }, [initialized, token, role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { ok, data } = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });

      if (!ok) {
        setError(data?.message || 'Login failed. Please check your credentials.');
        return;
      }

      login(data.user, data.token);

      if (data.user?.role === 'doctor') {
        navigate('/doctor', { replace: true });
      } else {
        navigate('/my-appointments', { replace: true });
      }
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-card auth-card">
      <h1>MediSlot Login</h1>
      <p className="subtitle">Sign in as a patient or doctor to continue.</p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-stack">
        <label className="form-field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patient@example.com"
            required
          />
        </label>

        <label className="form-field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </label>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Login'}
        </button>
      </form>
    </section>
  );
}

export default LoginPage;
