import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Avatar } from '../components/common/Avatar';
import { PageBanner } from '../components/common/EditorialImage';
import { useAuth } from '../hooks/useAuth';
import { getProfileCompletion } from '../utils/skillUtils';
import { subscribeToUserRequests } from '../services/requestService';
import { subscribeToUserSessions } from '../services/sessionService';
import { subscribeToMyOpenDoubts } from '../services/doubtService';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);
  const [openDoubtsCount, setOpenDoubtsCount] = useState(0);

  const currentUid = user?.uid || null;

  useEffect(() => {
    if (!currentUid) return;

    const unsubReq = subscribeToUserRequests(currentUid, (_sent, received) => {
      const pending = received.filter((r) => r.status === 'pending').length;
      setPendingCount(pending);
    });

    const unsubSess = subscribeToUserSessions(currentUid, (sessions) => {
      setSessionCount(sessions.length);
    });

    const unsubDoubts = subscribeToMyOpenDoubts(currentUid, (count) => {
      setOpenDoubtsCount(count);
    });

    return () => {
      unsubReq();
      unsubSess();
      unsubDoubts();
    };
  }, [currentUid]);

  const teachCount = profile?.teachSkills?.length || 0;
  const learnCount = profile?.learnSkills?.length || 0;
  const completionPct = getProfileCompletion(profile);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-[1380px] mx-auto px-4 sm:px-5 py-6 lg:py-8 space-y-8"
    >
      <PageBanner>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Avatar
              name={profile?.displayName || 'Learner'}
              size="lg"
              highlight
            />
            <div>
              {profile?.city && (
                <p className="text-xs uppercase tracking-wider text-muted">
                  {profile.city} · Member Workspace
                </p>
              )}
              <h1 className="text-3xl sm:text-4xl text-ink mt-0.5">
                Welcome back,{' '}
                <span className="italic text-accent">
                  {profile?.displayName || 'Learner'}
                </span>
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap"
            >
              <span>Explore Learners</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/doubts/ask"
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium bg-surface border border-line text-ink rounded-lg hover:bg-subtle transition-colors whitespace-nowrap"
            >
              <span>Ask a Doubt</span>
            </Link>
          </div>
        </div>
      </PageBanner>

      {user && user.emailVerified === false && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl border border-line bg-panel text-xs text-ink"
        >
          Please verify your email — check your inbox for the verification link.
        </div>
      )}

      <div className="bg-surface border border-line rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line overflow-hidden">
        <Link
          to="/my-skills"
          className="p-6 border-t-2 border-t-transparent hover:border-t-accent hover:bg-subtle/60 transition-colors"
        >
          <p className="text-xs text-muted">Skills Listed</p>
          <p className="text-4xl font-display tabular-nums mt-2 text-ink">
            {teachCount + learnCount}
          </p>
          <p className="text-xs text-muted mt-2">
            {teachCount} teach · {learnCount} learn
          </p>
        </Link>

        <Link
          to="/requests"
          className="p-6 border-t-2 border-t-transparent hover:border-t-accent hover:bg-subtle/60 transition-colors"
        >
          <p className="text-xs text-muted">Pending Requests</p>
          <p className="text-4xl font-display tabular-nums mt-2 text-accent-text">
            {pendingCount}
          </p>
          <p className="text-xs text-muted mt-2">
            Incoming pending
          </p>
        </Link>

        <Link
          to="/sessions"
          className="p-6 border-t-2 border-t-transparent hover:border-t-accent hover:bg-subtle/60 transition-colors"
        >
          <p className="text-xs text-muted">Active Sessions</p>
          <p className="text-4xl font-display tabular-nums mt-2 text-ink">
            {sessionCount}
          </p>
          <p className="text-xs text-muted mt-2">
            Accepted exchanges
          </p>
        </Link>

        <Link
          to="/doubts?mine=true"
          className="p-6 border-t-2 border-t-transparent hover:border-t-accent hover:bg-subtle/60 transition-colors"
        >
          <p className="text-xs text-muted">Open Doubts</p>
          <p className="text-4xl font-display tabular-nums mt-2 text-ink">
            {openDoubtsCount}
          </p>
          <p className="text-xs text-muted mt-2">
            Your unsolved questions
          </p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-surface border border-line border-t-2 border-t-line-strong rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl text-ink">
                  Profile Completion
                </h2>
                <p className="text-xs text-muted mt-1">
                  Complete profiles receive faster exchange responses on Explore.
                </p>
              </div>
              <span className="text-3xl font-display tabular-nums text-accent-text">
                {completionPct}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={completionPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Profile completion"
              className="w-full h-1.5 bg-subtle rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>

            <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-line-soft text-sm">
              <div>
                <p className="text-xs text-muted mb-2">Teaching</p>
                {profile?.teachSkills?.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {profile.teachSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 text-xs bg-subtle border border-line rounded-full text-ink"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted">None added yet</p>
                )}
              </div>
              <div>
                <p className="text-xs text-muted mb-2">Learning</p>
                {profile?.learnSkills?.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {profile.learnSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 text-xs bg-accent-soft border border-accent-border rounded-full text-accent-text"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted">None added yet</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-line-soft">
            <Link
              to="/profile/edit"
              className="px-4 py-2 min-h-[40px] inline-flex items-center text-sm font-medium rounded-lg border border-line hover:bg-subtle transition-colors whitespace-nowrap"
            >
              Edit Profile Details
            </Link>
            <Link
              to="/my-skills"
              className="px-4 py-2 min-h-[40px] inline-flex items-center text-sm font-medium rounded-lg border border-line hover:bg-subtle transition-colors whitespace-nowrap"
            >
              Manage Teach &amp; Learn Skills
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 bg-surface border border-line border-t-2 border-t-line-strong rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted">Quick Actions</p>
            <h2 className="text-2xl text-ink mt-1">Jump back in</h2>
          </div>

          <div className="divide-y divide-line text-sm">
            <Link
              to="/explore"
              className="py-3 flex items-center justify-between gap-3 hover:text-accent-text transition-colors"
            >
              <span>Browse mutual skill matches</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/requests"
              className="py-3 flex items-center justify-between gap-3 hover:text-accent-text transition-colors"
            >
              <span>Review incoming &amp; sent requests</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/sessions"
              className="py-3 flex items-center justify-between gap-3 hover:text-accent-text transition-colors"
            >
              <span>Open active sessions &amp; chat</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/doubts"
              className="py-3 flex items-center justify-between gap-3 hover:text-accent-text transition-colors"
            >
              <span>Read or answer DoubtSolve threads</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
