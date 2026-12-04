import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/skillUtils';
import { Avatar } from '../components/common/Avatar';
import { PageBanner } from '../components/common/EditorialImage';
import { Loader } from '../components/common/Loader';

export default function Profile() {
  const { user, profile, loading, profileError } = useAuth();

  if (loading) {
    return (
      <div className="max-w-[920px] mx-auto px-6 py-10">
        <Loader label="Loading your profile..." />
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className="max-w-[920px] mx-auto px-6 py-10">
        <div className="bg-surface border border-danger rounded-xl p-6 text-sm text-danger">
          {profileError || 'Could not load your profile. Please refresh and try again.'}
        </div>
      </div>
    );
  }

  const teachSkills = Array.isArray(profile.teachSkills) ? profile.teachSkills : [];
  const learnSkills = Array.isArray(profile.learnSkills) ? profile.learnSkills : [];

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-5 py-6 lg:py-8 space-y-8">
      <PageBanner>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              name={profile.displayName}
              size="xl"
              highlight
            />
            <div>
              <p className="text-xs text-muted">
                {profile.city || 'City not added'} · Joined {formatDate(profile.createdAt)}
              </p>
              <h1 className="text-3xl sm:text-4xl text-ink mt-1">
                {profile.displayName}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/profile/edit"
              className="px-4 py-2 min-h-[40px] inline-flex items-center text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap"
            >
              Edit Profile
            </Link>
            <Link
              to="/my-skills"
              className="px-4 py-2 min-h-[40px] inline-flex items-center text-sm font-medium bg-surface border border-line text-ink rounded-lg hover:bg-subtle transition-colors whitespace-nowrap"
            >
              Manage Skills
            </Link>
          </div>
        </div>
      </PageBanner>

      <div className="bg-surface border border-line rounded-xl p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-sm text-ink">About</p>
          <p className="mt-2 text-sm text-muted leading-relaxed">
            {profile.bio || 'No bio added yet. Tell learners about your background and learning goals.'}
          </p>
        </div>

        <div className="pt-5 border-t border-line-soft">
          <p className="text-sm text-ink">
            Private Account Email
          </p>
          <p className="mt-1 text-sm text-muted">
            {user?.email || 'Not available'} (Private)
          </p>
        </div>
      </div>

      <div className="bg-surface border border-line rounded-xl grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-line">
        <div className="p-6 sm:p-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base text-ink">
              Skills I Can Teach
            </h2>
            <span className="text-xs tabular-nums text-muted">
              {teachSkills.length}
            </span>
          </div>
          {teachSkills.length === 0 ? (
            <p className="text-sm text-muted">
              No teaching skills added yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {teachSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 text-xs bg-subtle border border-line rounded-full text-ink"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 sm:p-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base text-ink">
              Skills I Want to Learn
            </h2>
            <span className="text-xs tabular-nums text-muted">
              {learnSkills.length}
            </span>
          </div>
          {learnSkills.length === 0 ? (
            <p className="text-sm text-muted">
              No learning skills added yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {learnSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 text-xs bg-accent-soft border border-accent-border rounded-full text-accent-text"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
