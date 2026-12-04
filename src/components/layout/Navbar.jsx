import { useEffect, useState } from 'react';

import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

import {
  BookOpen,
  Calendar,
  Compass,
  Inbox,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { logoutUser } from '../../services/authService';
import { subscribeToUserRequests } from '../../services/requestService';

import { Avatar } from '../common/Avatar';
import { useToast } from '../../context/ToastContext';
import { useUnread } from '../../context/UnreadContext';

const LOGGED_IN_GROUPS = [
  {
    heading: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
      { to: '/explore', label: 'Explore', icon: Compass },
      { to: '/my-skills', label: 'My Skills', icon: BookOpen },
    ],
  },
  {
    heading: 'Collaboration',
    items: [
      { to: '/requests', label: 'Requests', icon: Inbox },
      { to: '/sessions', label: 'Sessions', icon: Calendar },
      { to: '/chat', label: 'Chat', icon: MessageCircle },
    ],
  },
  {
    heading: 'Community & Account',
    items: [
      { to: '/doubts', label: 'DoubtSolve', icon: MessageSquare },
      { to: '/profile', label: 'Profile', icon: User },
    ],
  },
];

const MOBILE_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/my-skills', label: 'My Skills', icon: BookOpen },
  { to: '/requests', label: 'Requests', icon: Inbox },
  { to: '/sessions', label: 'Sessions', icon: Calendar },
  { to: '/chat', label: 'Chat', icon: MessageCircle },
  { to: '/doubts', label: 'DoubtSolve', icon: MessageSquare },
  { to: '/profile', label: 'Profile', icon: User },
];

function getSectionLabel(pathname) {
  if (pathname.startsWith('/dashboard')) return 'Dashboard';
  if (pathname.startsWith('/explore') || pathname.startsWith('/users/')) return 'Explore Learners';
  if (pathname.startsWith('/my-skills')) return 'My Skills';
  if (pathname.startsWith('/requests')) return 'Exchange Requests';
  if (pathname.startsWith('/sessions')) return 'Learning Sessions';
  if (pathname.startsWith('/chat')) return 'Session Chat';
  if (pathname.startsWith('/doubts/ask')) return 'Ask a Doubt';
  if (pathname.startsWith('/doubts')) return 'DoubtSolve Q&A';
  if (pathname.startsWith('/profile/edit')) return 'Edit Profile';
  if (pathname.startsWith('/profile')) return 'Profile';
  return 'Workspace';
}

export function AppShell({ children }) {
  const { user, profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const { totalUnread: unreadMessagesCount } = useUnread();

  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const [livePendingRequests, setLivePendingRequests] = useState(0);
  const currentUid = user?.uid || null;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, currentUid]);

  useEffect(() => {
    if (!currentUid) {
      setLivePendingRequests(0);
      return;
    }

    const unsubRequests = subscribeToUserRequests(
      currentUid,
      (_sent, received) => {
        const pending = received.filter((r) => r.status === 'pending').length;
        setLivePendingRequests(pending);
      }
    );

    return () => {
      unsubRequests();
    };
  }, [currentUid]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      setMenuOpen(false);
      showToast('Logged out successfully.');
      navigate('/');
    } catch {
      showToast('Could not log out. Please try again.', 'error');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas text-ink">
        <header className="sticky top-0 z-40 bg-canvas border-b-[1.5px] border-line-strong">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-8">
            <Link
              to="/"
              className="text-3xl tracking-tight text-ink whitespace-nowrap shrink-0"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              SkillBridge
            </Link>

            <nav
              aria-label="Public navigation"
              className="hidden md:flex items-center gap-7 text-sm text-muted"
            >
              <Link
                to="/"
                className="hover:text-ink underline-offset-4 hover:underline whitespace-nowrap shrink-0"
              >
                Home
              </Link>
              <Link
                to="/#how-it-works"
                onClick={() => {
                  if (location.pathname === '/') {
                    document
                      .getElementById('how-it-works')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="hover:text-ink underline-offset-4 hover:underline whitespace-nowrap shrink-0"
              >
                How It Works
              </Link>
              <Link
                to="/login"
                className="hover:text-ink underline-offset-4 hover:underline whitespace-nowrap shrink-0"
              >
                Login
              </Link>
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-lg border border-line bg-surface text-ink hover:bg-subtle transition-colors cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <Link
                to="/signup"
                className="hidden sm:inline-flex items-center gap-1.5 justify-center px-4 py-2 min-h-[38px] text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap shrink-0"
              >
                <span>Get Started</span>
                <span aria-hidden="true">→</span>
              </Link>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-line text-ink cursor-pointer"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="md:hidden border-b border-line-strong bg-canvas px-6 py-4 space-y-1">
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="block py-3 text-base text-ink border-b border-line"
              >
                Home
              </Link>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block py-3 text-base text-ink border-b border-line"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="mt-3 flex items-center justify-center gap-1.5 py-3 px-4 min-h-[44px] text-sm font-medium bg-accent text-on-accent hover:bg-accent-hover transition-colors rounded-lg"
              >
                <span>Get Started</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </header>

        <main className="flex-1">{children}</main>
      </div>
    );
  }

  const pendingRequestsCount = livePendingRequests;

  const getBadgeCount = (path) => {
    if (path === '/requests') return pendingRequestsCount;
    if (path === '/chat') return unreadMessagesCount;
    return 0;
  };

  const totalAlerts = pendingRequestsCount + unreadMessagesCount;
  const currentSection = getSectionLabel(location.pathname);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas text-ink">
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-panel border-r border-line">
        <div className="h-14 px-5 flex items-center justify-between border-b-[1.5px] border-line-strong">
          <Link
            to="/dashboard"
            className="text-3xl tracking-tight text-ink whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            SkillBridge
          </Link>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {LOGGED_IN_GROUPS.map((group) => (
            <div key={group.heading} className="space-y-1">
              <p className="px-3 pb-1 text-xs uppercase tracking-wider font-medium text-muted">
                {group.heading}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const count = getBadgeCount(item.to);
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2.5 px-3 py-2 min-h-[38px] text-sm font-medium rounded-lg border-l-2 transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-accent-soft text-accent-text border-accent'
                          : 'border-transparent text-muted hover:text-ink hover:bg-surface'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {count > 0 && (
                      <span
                        aria-label={`${count} new`}
                        className="text-xs tabular-nums font-semibold px-1.5 py-0.5 rounded-full bg-accent text-on-accent"
                      >
                        {count}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-line space-y-2">
          <Link
            to="/profile"
            className="px-2 py-1.5 rounded-lg flex items-center gap-2.5 hover:bg-subtle transition-colors"
          >
            <Avatar
              name={profile?.displayName || 'Learner'}
              size="sm"
              highlight
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink truncate">
                {profile?.displayName || 'Learner'}
              </p>
              <p className="text-xs text-muted truncate">
                {profile?.city || 'Skill Exchange Member'}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 min-h-[36px] text-xs font-medium rounded-lg border border-line bg-surface text-ink hover:bg-subtle transition-colors cursor-pointer whitespace-nowrap"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[36px] text-xs font-medium rounded-lg border border-line bg-surface text-ink hover:bg-subtle transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="hidden lg:flex items-center justify-between h-14 px-5 border-b-[1.5px] border-line-strong bg-canvas sticky top-0 z-30">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span>SkillBridge</span>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-ink">{currentSection}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {location.pathname.startsWith('/doubts') ? (
              <Link
                to="/doubts/ask"
                className="inline-flex items-center px-3.5 py-1.5 min-h-[36px] text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap"
              >
                Ask a Doubt
              </Link>
            ) : (
              <Link
                to="/explore"
                className="inline-flex items-center px-3.5 py-1.5 min-h-[36px] text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap"
              >
                Find Peers
              </Link>
            )}
          </div>
        </header>

        <header className="lg:hidden sticky top-0 z-40 bg-canvas border-b-[1.5px] border-line-strong">
          <div className="px-4 h-14 flex items-center justify-between gap-4">
            <Link
              to="/dashboard"
              className="text-2xl tracking-tight text-ink whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              SkillBridge
            </Link>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-line bg-surface text-ink cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="relative inline-flex items-center justify-center w-11 h-11 rounded-lg border border-line bg-surface text-ink cursor-pointer"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                {!menuOpen && totalAlerts > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-xs tabular-nums font-semibold rounded-full bg-accent text-on-accent">
                    {totalAlerts}
                  </span>
                )}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="border-t border-line bg-canvas px-4 py-3 space-y-1">
              {MOBILE_LINKS.map((item) => {
                const Icon = item.icon;
                const count = getBadgeCount(item.to);
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2.5 py-2.5 px-3 min-h-[44px] rounded-lg text-sm font-medium ${
                        isActive
                          ? 'bg-accent-soft text-accent-text'
                          : 'text-ink'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {count > 0 && (
                      <span className="text-xs tabular-nums font-semibold px-1.5 py-0.5 rounded-full bg-accent text-on-accent">
                        {count}
                      </span>
                    )}
                  </NavLink>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 w-full py-2.5 px-4 min-h-[44px] text-sm font-medium border border-line bg-surface text-ink rounded-lg cursor-pointer"
              >
                Logout
              </button>
            </div>
          )}
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
