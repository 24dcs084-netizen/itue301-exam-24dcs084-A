import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={user.role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      login(data);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-layout">
      <div className="intro-panel">
        <p className="eyebrow">Care, without the waiting room</p>
        <h1>Your health deserves a better time slot.</h1>
        <p>Book trusted specialists and keep every visit in one simple place.</p>
      </div>
      <form className="panel form-panel" onSubmit={handleSubmit}>
        <p className="eyebrow">Welcome back</p>
        <h2>Sign in to MediSlot</h2>
        <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="button button-primary" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        <p className="muted">New patient? Create an account with the registration API.</p>
      </form>
    </section>
  );
}
