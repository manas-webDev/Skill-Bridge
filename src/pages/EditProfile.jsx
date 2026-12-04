import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Loader } from '../components/common/Loader';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { updateUserProfileDetails } from '../services/userService';

export default function EditProfile() {
  const { user, profile, loading, profileError } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [nameError, setNameError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile && !isDirty) {
      setDisplayName(profile.displayName || '');
      setCity(profile.city || '');
      setBio(profile.bio || '');
    }
  }, [profile, isDirty]);

  if (loading) {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-5 py-10">
        <Loader label="Loading profile editor..." />
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-5 py-10">
        <div className="bg-surface border border-danger rounded-xl p-6 text-sm text-danger">
          {profileError || 'Could not load your profile. Please refresh and try again.'}
        </div>
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) return;

    if (displayName.trim().length < 2) {
      setNameError('Display name must be at least 2 characters.');
      return;
    }

    setNameError('');
    setSaving(true);
    try {
      await updateUserProfileDetails(user.uid, { displayName, city, bio });
      showToast('Profile saved.');
      navigate('/profile');
    } catch {
      showToast('Could not save profile. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-5 py-8 lg:py-10 space-y-8">
      <div className="border-b border-line pb-5">
        <h1 className="text-3xl text-ink">
          Edit Profile
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-surface border border-line rounded-xl p-6 sm:p-8 space-y-6"
      >
        <Input
          label="Full Name"
          maxLength={80}
          value={displayName}
          onChange={(e) => {
            setDisplayName(e.target.value);
            if (!isDirty) setIsDirty(true);
            if (nameError) setNameError('');
          }}
          error={nameError}
          placeholder="Your full name"
        />

        <Input
          label="City"
          maxLength={80}
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            if (!isDirty) setIsDirty(true);
          }}
          placeholder="Your city"
          hint="Helps learners see your time zone or city."
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="profile-bio"
              className="block text-sm font-medium text-ink"
            >
              Short Bio
            </label>
            <span className="text-xs tabular-nums text-muted">
              {bio.length} / 400
            </span>
          </div>
          <textarea
            id="profile-bio"
            rows={4}
            maxLength={400}
            value={bio}
            onChange={(e) => {
              setBio(e.target.value);
              if (!isDirty) setIsDirty(true);
            }}
            placeholder="Share what you are learning right now and how you prefer to study with peers."
            className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg bg-input text-ink border border-line placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-accent"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-line-soft">
          <Link
            to="/profile"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-surface text-ink border border-line hover:bg-subtle hover:border-line-strong transition-colors duration-150 whitespace-nowrap"
          >
            Cancel
          </Link>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
