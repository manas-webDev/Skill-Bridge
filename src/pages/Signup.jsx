import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { Button } from '../components/common/Button';
import { EDITORIAL_IMAGES, EditorialImage } from '../components/common/EditorialImage';
import { Input } from '../components/common/Input';
import { Loader } from '../components/common/Loader';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import {
  getAuthErrorMessage,
  signupWithEmail,
} from '../services/authService';

export default function Signup() {
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-16">
        <Loader label="Checking your session..." />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleEmailSignup = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await signupWithEmail(name, email, password, city);
      showToast('Account created! Add your skills next.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-10 lg:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-xl overflow-hidden border border-line bg-surface">
            <EditorialImage
              src={EDITORIAL_IMAGES.notebookDesk}
              alt="Open study notebook and laptop on a warm limestone table"
              className="w-full aspect-[16/10] object-cover"
            />
          </div>

          <div className="space-y-4">
            <p className="text-xs font-medium text-accent-text">
              Join SkillBridge
            </p>
            <h1 className="text-4xl sm:text-5xl tracking-tight text-ink text-balance">
              Share one skill you know.{' '}
              <span className="italic text-accent">Learn one next.</span>
            </h1>
            <p className="text-sm text-muted leading-relaxed">
              Whether you are practicing React, JavaScript, CSS, Python, or UI design, connect with
              peers who want to learn together.
            </p>

            <div className="pt-4 border-t border-line space-y-2 text-xs text-muted">
              <p>01. List skills you can teach and skills you want to learn.</p>
              <p>02. Connect with peers, chat after acceptance, and solve doubts.</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="w-full max-w-md mx-auto lg:ml-auto bg-surface border border-line border-t-2 border-t-line-strong rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-3xl text-ink">
                Create your account
              </h2>
              <p className="mt-1 text-xs text-muted">
                Start exchanging skills with peers in under a minute.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl border border-danger bg-danger-soft text-xs text-danger leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleEmailSignup} noValidate className="space-y-4">
              <Input
                label="Full name"
                type="text"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                autoComplete="name"
              />

              <Input
                label="City (optional)"
                type="text"
                maxLength={80}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Your city"
              />

              <Input
                label="Email address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />

              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
              />

              <Button type="submit" disabled={submitting} className="w-full min-h-[44px]">
                {submitting ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>

            <p className="text-sm text-center text-muted">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-accent-text hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
