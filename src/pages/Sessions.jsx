import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ExternalLink } from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { PageBanner } from '../components/common/EditorialImage';
import { Input } from '../components/common/Input';
import { SkeletonList } from '../components/common/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { saveSessionDetails, subscribeToUserSessions } from '../services/sessionService';

function formatForDateTimeInput(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toDateTimeLocalValue(value) {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value.trim())) {
    return value.trim();
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return formatForDateTimeInput(parsed);
}

function formatSessionDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function SessionCard({ session, currentUid }) {
  const { showToast } = useToast();

  const savedTopic = session.topic || '';
  const savedDateTime = toDateTimeLocalValue(session.dateTime);
  const savedMeetingLink = session.meetingLink || '';

  const [topic, setTopic] = useState(savedTopic);
  const [dateTime, setDateTime] = useState(savedDateTime);
  const [meetingLink, setMeetingLink] = useState(savedMeetingLink);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [linkError, setLinkError] = useState('');

  useEffect(() => {
    if (isDirty) return;
    setTopic(savedTopic);
    setDateTime(savedDateTime);
    setMeetingLink(savedMeetingLink);
  }, [savedTopic, savedDateTime, savedMeetingLink]);

  const partnerName =
    session.senderId === currentUid ? session.receiverName : session.senderName;

  function checkValidMeetingUrl(rawUrl) {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return false;
    }
    try {
      const parsed = new URL(trimmed);
      if (
        (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
        parsed.hostname.includes('.')
      ) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  const isValidMeetingUrl = checkValidMeetingUrl(meetingLink);
  const formattedScheduledTime = formatSessionDateTime(session.dateTime);

  const handleSave = async (event) => {
    event.preventDefault();
    setLinkError('');
    if (!topic.trim()) {
      showToast('Please enter a session topic.', 'error');
      return;
    }
    if (meetingLink.trim() && !isValidMeetingUrl) {
      const msg = 'Please enter a valid http:// or https:// meeting link.';
      setLinkError(msg);
      showToast(msg, 'error');
      return;
    }

    setSaving(true);
    try {
      let isoDateTime = '';
      if (dateTime) {
        const parsed = new Date(dateTime);
        if (Number.isNaN(parsed.getTime())) {
          showToast('Please enter a valid date and time.', 'error');
          return;
        }
        isoDateTime = parsed.toISOString();
      }

      await saveSessionDetails(session.id, {
        topic,
        dateTime: isoDateTime,
        meetingLink,
      });
      setIsDirty(false);
      showToast('Session details saved.');
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not save session details.';
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="bg-surface border border-line border-t-2 border-t-line-strong rounded-xl p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line-soft pb-4">
        <div className="flex items-center gap-3">
          <Avatar name={partnerName} size="md" highlight />
          <div>
            <p className="text-xs uppercase tracking-wider text-muted">
              Active Session Room
            </p>
            <h2 className="text-2xl text-ink mt-0.5">
              Session with {partnerName}
            </h2>
            {formattedScheduledTime && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-text mt-1">
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Scheduled: {formattedScheduledTime}</span>
              </p>
            )}
          </div>
        </div>

        {isValidMeetingUrl && (
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={meetingLink.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap"
            >
              <span>Join Meeting</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <Input
          id={`session-topic-${session.id}`}
          label="Session Topic"
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value);
            setIsDirty(true);
          }}
          placeholder="e.g. React state & component props walkthrough"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id={`session-datetime-${session.id}`}
            label="Date & Time"
            type="datetime-local"
            value={dateTime}
            onChange={(e) => {
              setDateTime(e.target.value);
              setIsDirty(true);
            }}
          />
          <Input
            id={`session-link-${session.id}`}
            label="Meeting Link (Google Meet, Zoom, or Jitsi)"
            value={meetingLink}
            onChange={(e) => {
              setMeetingLink(e.target.value);
              setIsDirty(true);
              if (linkError) setLinkError('');
            }}
            error={linkError}
            placeholder="https://meet.google.com/abc-defg-hij"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-line-soft">
          {isDirty && (
            <span className="text-xs font-medium text-warning">
              Unsaved changes
            </span>
          )}
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Session Details'}
          </Button>
        </div>
      </form>
    </article>
  );
}

export default function Sessions() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const currentUid = user?.uid || null;

  useEffect(() => {
    if (!currentUid) return;
    setErrorMsg('');
    const unsub = subscribeToUserSessions(
      currentUid,
      (list) => {
        setSessions(list);
        setLoading(false);
        setErrorMsg('');
      },
      () => {
        setLoading(false);
        setErrorMsg('Could not load learning sessions. Please refresh and try again.');
      }
    );
    return () => unsub();
  }, [currentUid]);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-6 lg:py-8 space-y-8">
      <PageBanner>
        <div>
          <h1 className="text-3xl text-ink">
            Learning Sessions
          </h1>
          <p className="text-sm text-muted mt-1">
            Schedule and chat with your accepted exchange partners.
          </p>
        </div>
      </PageBanner>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-danger text-sm text-danger"
        >
          {errorMsg}
        </div>
      )}

      {loading ? (
        <SkeletonList count={2} />
      ) : errorMsg && sessions.length === 0 ? null : sessions.length === 0 ? (
        <div className="bg-surface border border-line rounded-xl p-10 text-center space-y-3">
          <h2 className="text-lg text-ink">
            No active sessions yet
          </h2>
          <p className="text-sm text-muted">
            Once an exchange request is accepted, a shared session card appears here so you and
            your partner can save a meeting link, date, and topic.
          </p>
          <div className="pt-2">
            <Link
              to="/requests"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-surface text-ink border border-line hover:bg-subtle hover:border-line-strong transition-colors duration-150 whitespace-nowrap"
            >
              Check Requests
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              currentUid={user?.uid || ''}
            />
          ))}
        </div>
      )}
    </div>
  );
}
