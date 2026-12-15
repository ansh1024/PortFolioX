import { Link, Navigate, useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { useState } from 'react';
import LoginForm from '../components/auth/LoginForm.jsx';
import useAuth from '../hooks/useAuth.js';

export default function LoginPage() {
  const { onActivity } = useOutletContext();
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  async function handleLogin(credentials) {
    setIsSubmitting(true);
    setAuthError('');

    try {
      await login(credentials);
      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination.startsWith('/dashboard') ? destination : '/dashboard', { replace: true });
    } catch (error) {
      setAuthError(error.message || 'Sign-in failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
      <section className="auth-card" aria-labelledby="login-title">
        <span className="auth-eyebrow">YOUR INVESTMENT WORKSPACE</span>
        <h1 id="login-title">Welcome back<span>.</span></h1>
        <p className="auth-card__intro">A clearer perspective starts here.<br />Sign in to your PortFolioX workspace.</p>
        <p className="auth-required-note">All fields are required.</p>
        <LoginForm onSubmit={handleLogin} isSubmitting={isSubmitting} authError={authError} onActivity={onActivity} />
        <p className="auth-register-link">New to PortFolioX? <Link to="/register">Create an account</Link></p>
      </section>
  );
}