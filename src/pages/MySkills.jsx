import { useEffect, useState } from 'react';
import { Button } from '../components/common/Button';
import { PageBanner } from '../components/common/EditorialImage';
import { Loader } from '../components/common/Loader';
import { Modal } from '../components/common/Modal';
import { TagInput } from '../components/common/TagInput';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { updateUserSkills } from '../services/userService';

function areSkillListsEqual(a = [], b = []) {
  if (a.length !== b.length) return false;
  return a.every((item, index) => item === b[index]);
}

export default function MySkills() {
  const { user, profile, loading, profileError } = useAuth();
  const { showToast } = useToast();

  const [teachSkills, setTeachSkills] = useState([]);
  const [learnSkills, setLearnSkills] = useState([]);
  const [hasEdited, setHasEdited] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    if (!profile || hasEdited) return;
    setTeachSkills(profile.teachSkills || []);
    setLearnSkills(profile.learnSkills || []);
  }, [profile, hasEdited]);

  if (loading) {
    return (
      <div className="max-w-[760px] mx-auto px-6 py-10">
        <Loader label="Loading your skills..." />
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className="max-w-[760px] mx-auto px-6 py-10">
        <div className="bg-surface border border-danger rounded-xl p-6 text-sm text-danger">
          {profileError || 'Could not load your skills. Please refresh and try again.'}
        </div>
      </div>
    );
  }

  const savedTeach = profile.teachSkills || [];
  const savedLearn = profile.learnSkills || [];
  const hasUnsavedChanges =
    !areSkillListsEqual(teachSkills, savedTeach) ||
    !areSkillListsEqual(learnSkills, savedLearn);

  const handleTeachChange = (nextTags) => {
    setTeachSkills(nextTags);
    setHasEdited(true);
  };

  const handleLearnChange = (nextTags) => {
    setLearnSkills(nextTags);
    setHasEdited(true);
  };

  const handleSaveSkills = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateUserSkills(user.uid, teachSkills, learnSkills);
      setHasEdited(false);
      showToast('Skills updated.');
    } catch {
      showToast('Could not save skills. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmRemoveSkill = () => {
    if (!pendingDelete) return;
    if (pendingDelete.listType === 'teach') {
      setTeachSkills((prev) => prev.filter((s) => s !== pendingDelete.skill));
    } else {
      setLearnSkills((prev) => prev.filter((s) => s !== pendingDelete.skill));
    }
    setHasEdited(true);
    setPendingDelete(null);
  };

  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-5 py-6 lg:py-8 space-y-8">
      <PageBanner>
        <div>
          <h1 className="text-3xl text-ink">
            My Skills
          </h1>
          <p className="text-sm text-muted mt-1">
            Add skills you can teach and skills you want to learn.
          </p>
        </div>
      </PageBanner>

      <div className="bg-surface border border-line rounded-xl divide-y divide-line">
        <div className="p-6 sm:p-8">
          <TagInput
            label="Skills I Can Teach"
            placeholder="Type a skill (e.g. guitar, photoshop, excel, spanish) and press Enter"
            tags={teachSkills}
            disabled={saving}
            onChange={handleTeachChange}
            onRequestRemove={(skill) => {
              if (!saving) setPendingDelete({ listType: 'teach', skill });
            }}
          />
        </div>

        <div className="p-6 sm:p-8">
          <TagInput
            label="Skills I Want to Learn"
            placeholder="Type a skill (e.g. ui design, cooking, marketing, python) and press Enter"
            tags={learnSkills}
            disabled={saving}
            onChange={handleLearnChange}
            onRequestRemove={(skill) => {
              if (!saving) setPendingDelete({ listType: 'learn', skill });
            }}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {hasUnsavedChanges && (
          <span className="text-xs font-medium text-warning">
            Unsaved changes
          </span>
        )}
        <Button onClick={handleSaveSkills} disabled={saving || !hasUnsavedChanges}>
          {saving ? 'Saving...' : 'Save Skills'}
        </Button>
      </div>

      <Modal
        isOpen={Boolean(pendingDelete)}
        title="Remove skill?"
        description={
          pendingDelete
            ? `Are you sure you want to remove "${pendingDelete.skill}" from your ${pendingDelete.listType} list?`
            : ''
        }
        confirmLabel="Remove"
        onConfirm={confirmRemoveSkill}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
