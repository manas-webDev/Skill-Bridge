import { useId, useState } from 'react';

import { Plus, X } from 'lucide-react';

import { normalizeSkill } from '../../utils/skillUtils';

export function TagInput({
  label,
  placeholder,
  tags = [],
  onChange,
  onRequestRemove,
  maxTags = 15,
  disabled = false,
}) {
  const inputId = useId();

  const [draft, setDraft] = useState('');

  const [feedback, setFeedback] = useState('');

  const addTag = () => {
    if (disabled) return;
    const clean = normalizeSkill(draft);
    if (!clean) return;
    if (tags.includes(clean)) {
      setFeedback(`"${clean}" is already in this list.`);
      return;
    }
    if (tags.length >= maxTags) {
      setFeedback(`Maximum of ${maxTags} skills reached.`);
      return;
    }

    onChange([...tags, clean]);
    setDraft('');
    setFeedback('');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addTag();
    }
  };

  const handleRemove = (skill) => {
    if (onRequestRemove) {
      onRequestRemove(skill);
    } else {
      onChange(tags.filter((item) => item !== skill));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          {label}
        </label>
        <span className="text-xs tabular-nums text-muted">
          {tags.length} / {maxTags}
        </span>
      </div>

      <div className="flex gap-2.5">
        <input
          id={inputId}
          type="text"
          value={draft}
          disabled={disabled}
          maxLength={40}
          onChange={(e) => {
            setDraft(e.target.value);
            if (feedback) setFeedback('');
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2.5 min-h-[44px] text-base sm:text-sm rounded-lg bg-input text-ink border border-line hover:border-line-strong placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button
          type="button"
          onClick={addTag}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      {feedback && (
        <p className="text-xs text-warning">{feedback}</p>
      )}

      {tags.length === 0 ? (
        <p className="text-sm text-muted py-1">
          No skills added yet. Type a skill above and press Enter.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2 pt-1">
          {tags.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => handleRemove(skill)}
              aria-label={`Remove ${skill}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 min-h-[36px] text-sm font-medium rounded-full bg-subtle text-ink border border-line hover:border-danger/50 hover:text-danger transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{skill}</span>
              <X className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
