import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { Button } from '../components/common/Button';
import { EDITORIAL_IMAGES, EditorialImage } from '../components/common/EditorialImage';
import { Input } from '../components/common/Input';
import { Loader } from '../components/common/Loader';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import {
  getAuthErrorMessage,
  loginAsDemo,
  loginWithEmail,
  resetPassword,
} from '../services/authService';

export default function Login() {
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);

  if (loading) {
    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-16">
        <Loader label="Checking your session..." />
      </div>
    );
  }

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleDemoLogin = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      await loginAsDemo();
      showToast('Welcome back to SkillBridge.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailLogin = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      showToast('Logged in successfully.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg('');
    if (!email.trim()) {
      setErrorMsg('Please enter your email address first so we can send a reset link.');
      return;
    }

    setResetting(true);
    try {
      await resetPassword(email);
      showToast('Password reset link sent. Please check your email.');
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err));
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-10 lg:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-xl overflow-hidden border border-line bg-surface">
            <EditorialImage
              src={EDITORIAL_IMAGES.pairCollab}
              alt="Peers collaborating over a laptop and study notebook"
              className="w-full aspect-[16/10] object-cover"
            />
          </div>

          <div className="space-y-4">
            <p className="text-xs font-medium text-accent-text">
              Member Sign In
            </p>
            <h1 className="text-4xl sm:text-5xl tracking-tight text-ink text-balance">
              Pick up right where your{' '}
              <span className="italic text-accent">learning left off.</span>
            </h1>
            <p className="text-sm text-muted leading-relaxed">
              Access your saved skills, check incoming exchange proposals, open accepted session
              links, and reply to threads in DoubtSolve.
            </p>

            <div className="pt-4 border-t border-line space-y-2 text-xs text-muted">
              <p>01. Match with peers by skills you teach and learn.</p>
              <p>02. Chat and schedule sessions once requests are accepted.</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="w-full max-w-md mx-auto lg:ml-auto bg-surface border border-line border-t-2 border-t-line-strong rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-3xl text-ink">
                Sign in to SkillBridge
              </h2>
              <p className="mt-1 text-xs text-muted">
                Sign in to continue, or try the demo account.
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

            <Button
              variant="secondary"
              onClick={handleDemoLogin}
              disabled={submitting}
              className="w-full min-h-[44px]"
            >
              Continue as Demo User
            </Button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-line-soft" />
              <span className="mx-3 text-xs text-muted">or with email</span>
              <div className="flex-grow border-t border-line-soft" />
            </div>

            <form onSubmit={handleEmailLogin} noValidate className="space-y-4">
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
                placeholder="Enter your password"
                autoComplete="current-password"
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={submitting || resetting}
                  className="text-xs font-medium text-accent-text hover:underline cursor-pointer disabled:opacity-50"
                >
                  {resetting ? 'Sending reset link...' : 'Forgot password?'}
                </button>
              </div>

              <Button type="submit" disabled={submitting || resetting} className="w-full min-h-[44px]">
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <p className="text-sm text-center text-muted">
              New to SkillBridge?{' '}
              <Link
                to="/signup"
                className="font-medium text-accent-text hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
