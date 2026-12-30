import React, { useState } from 'react';
import {
  Bell,
  CalendarDays,
  CheckSquare,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ onAuthSuccess }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setPassword('');
    setConfirmPassword('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      if (!identifier.trim() || !password) {
        setError('Please enter your email/username and password.');
        return;
      }
      setSubmitting(true);
      try {
        const user = await login({ identifier: identifier.trim(), password });
        if (onAuthSuccess) onAuthSuccess(`Welcome back, ${user.username}!`);
      } catch (err) {
        setError(err.message || 'Login failed. Please check your credentials.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Registration validation
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();
    if (trimmedUsername.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (!trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        username: trimmedUsername,
        email: trimmedEmail,
        password,
      });
      if (onAuthSuccess) {
        onAuthSuccess(`Account created! Welcome, ${user.username}.`);
      }
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <aside className="auth-hero">
          <div className="auth-brand">
            <div className="brand-icon" aria-hidden="true">
              <CheckSquare size={22} />
            </div>
            <div>
              <h1>My Daily Progress</h1>
              <span>Personal Daily Habit &amp; Reminder Tracker</span>
            </div>
          </div>

          <h2 className="auth-hero-title">
            Your own private space for every email account.
          </h2>
          <p className="auth-hero-desc">
            Keep each person&rsquo;s daily tasks, completion history, streaks, and reminders
            completely separate and safely stored in MySQL.
          </p>

          <ul className="auth-feature-list">
            <li>
              <ShieldCheck size={18} />
              <span>Separate login per email ID &amp; username with BCrypt-protected passwords</span>
            </li>
            <li>
              <CalendarDays size={18} />
              <span>Private daily progress history &amp; interactive calendar</span>
            </li>
            <li>
              <Bell size={18} />
              <span>Personal reminder times &amp; notification settings</span>
            </li>
          </ul>
        </aside>

        <section className="auth-form-panel">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Create Account
            </button>
          </div>

          <h2 className="auth-heading">
            {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
          </h2>
          <p className="auth-subheading">
            {mode === 'login'
              ? 'Use your email address or username and password to access your private progress.'
              : 'Sign up with your email ID, username, and password to start tracking privately.'}
          </p>

          {error && (
            <div className="alert-banner error" role="alert" style={{ marginBottom: 16 }}>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'login' ? (
              <div className="form-group">
                <label className="form-label" htmlFor="login-identifier">
                  Email ID or Username
                </label>
                <div className="input-with-icon">
                  <Mail size={16} className="input-icon" />
                  <input
                    id="login-identifier"
                    type="text"
                    className="form-input with-left-icon"
                    placeholder="you@example.com or username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-username">
                    Username
                  </label>
                  <div className="input-with-icon">
                    <User size={16} className="input-icon" />
                    <input
                      id="reg-username"
                      type="text"
                      className="form-input with-left-icon"
                      placeholder="e.g., arul_dev"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      minLength={3}
                      maxLength={60}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-email">
                    Email Address
                  </label>
                  <div className="input-with-icon">
                    <Mail size={16} className="input-icon" />
                    <input
                      id="reg-email"
                      type="email"
                      className="form-input with-left-icon"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      maxLength={160}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="auth-password">
                Password
              </label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input with-left-icon with-right-icon"
                  placeholder={mode === 'login' ? 'Enter your password' : 'At least 6 characters'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm-password">
                  Confirm Password
                </label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="reg-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input with-left-icon"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 18px', marginTop: 6 }}
              disabled={submitting}
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                ? 'Login'
                : 'Create Account'}
            </button>
          </form>

          {mode === 'register' && (
            <p className="auth-privacy-note">
              Your data is kept separate from other users. Passwords are encrypted and never
              visible to anyone. The app administrator can view progress statistics for app
              management.
            </p>
          )}

          <p className="auth-switch-hint">
            {mode === 'login' ? (
              <>
                New here?{' '}
                <button type="button" onClick={() => switchMode('register')}>
                  Create a new account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button type="button" onClick={() => switchMode('login')}>
                  Login with your email
                </button>
              </>
            )}
          </p>
        </section>
      </div>
    </div>
  );
}
