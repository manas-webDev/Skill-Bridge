import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { createQuestion } from '../services/doubtService';

const CATEGORIES = [
  'Design',
  'Technology',
  'Business',
  'Languages',
  'Music',
  'Health & Fitness',
  'Cooking',
  'Academics',
  'Other',
];

export default function AskDoubt() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Design');
  const [body, setBody] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user || !profile) return;

    if (title.trim().length < 4) {
      setErrorMsg('Question title must be at least 4 characters.');
      return;
    }
    if (body.trim().length < 10) {
      setErrorMsg('Please describe your doubt in at least 10 characters.');
      return;
    }

    setErrorMsg('');
    setSaving(true);
    try {
      const id = await createQuestion({
        authorId: user.uid,
        authorName: profile.displayName,
        title,
        body,
        category,
      });
      showToast('Question posted.');
      navigate(`/doubts/${id}`);
    } catch {
      setErrorMsg('Could not post question. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-5 py-8 lg:py-10 space-y-8">
      <div className="border-b border-line pb-5">
        <h1 className="text-3xl text-ink">
          Ask a Doubt
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-surface border border-line rounded-xl p-6 sm:p-8 space-y-6"
      >
        {errorMsg && (
          <div
            role="alert"
            className="flex items-center gap-2 text-xs text-danger"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <Input
          label="Question Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={140}
          placeholder="e.g. How do I balance contrast in UI typography?"
        />

        <div className="space-y-1.5">
          <label
            htmlFor="doubt-category"
            className="block text-sm font-medium text-ink"
          >
            Topic Category
          </label>
          <select
            id="doubt-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm rounded-lg bg-input text-ink border border-line focus-visible:outline-2 focus-visible:outline-accent"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="doubt-body"
              className="block text-sm font-medium text-ink"
            >
              Details &amp; What You Tried
            </label>
            <span className="text-xs tabular-nums text-muted">
              {body.length} / 2000
            </span>
          </div>
          <textarea
            id="doubt-body"
            rows={6}
            maxLength={2000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Explain what is happening, paste the error message, and mention what you already tried."
            className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg bg-input text-ink border border-line placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-accent"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-line-soft">
          <Link
            to="/doubts"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-surface text-ink border border-line hover:bg-subtle hover:border-line-strong transition-colors duration-150 whitespace-nowrap"
          >
            Cancel
          </Link>
          <Button type="submit" disabled={saving}>
            {saving ? 'Posting...' : 'Post Question'}
          </Button>
        </div>
      </form>
    </div>
  );
}
