import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Loader } from '../components/common/Loader';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { getUserProfile } from '../services/userService';
import { getExistingRequestState, sendExchangeRequest } from '../services/requestService';

export default function UserDetails() {
  const { userId } = useParams();
  const { user, profile: myProfile } = useAuth();
  const { showToast } = useToast();

  const [target, setTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [requestState, setRequestState] = useState(null);

  const [offeredSkill, setOfferedSkill] = useState('');
  const [requestedSkill, setRequestedSkill] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);

  const offeredInitializedRef = useRef(false);
  const requestIdRef = useRef(0);
  const currentUid = user?.uid;

  const loadUser = useCallback(async () => {
    if (!userId || !currentUid) {
      setLoading(false);
      return;
    }
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setLoadError('');
    try {
      const [data, existingState] = await Promise.all([
        getUserProfile(userId),
        getExistingRequestState(currentUid, userId),
      ]);
      if (reqId !== requestIdRef.current) return;
      setTarget(data);
      setRequestState(existingState);
      if (data?.teachSkills?.[0]) {
        setRequestedSkill(data.teachSkills[0]);
      } else {
        setRequestedSkill('');
      }
    } catch {
      if (reqId !== requestIdRef.current) return;
      setTarget(null);
      setLoadError('Could not load learner profile. Please check your connection and try again.');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [userId, currentUid]);

  useEffect(() => {
    setTarget(null);
    setRequestState(null);
    setMessage('');
    setFormError('');
    loadUser();
    return () => {
      requestIdRef.current += 1;
    };
  }, [loadUser]);

  useEffect(() => {
    if (!offeredInitializedRef.current && myProfile?.teachSkills?.[0]) {
      setOfferedSkill(myProfile.teachSkills[0]);
      offeredInitializedRef.current = true;
    }
  }, [myProfile?.teachSkills]);

  if (loading) {
    return (
      <div className="max-w-[920px] mx-auto px-6 py-10">
        <Loader label="Loading learner profile..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-[920px] mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl text-ink">
          Could not load profile
        </h1>
        <p className="text-sm text-danger">{loadError}</p>
        <div className="flex justify-center gap-3">
          <Button onClick={loadUser}>Retry</Button>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-surface text-ink border border-line hover:bg-subtle hover:border-line-strong transition-colors duration-150 whitespace-nowrap"
          >
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  if (!target) {
    return (
      <div className="max-w-[920px] mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl">Learner not found</h1>
        <Link
          to="/explore"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-surface text-ink border border-line hover:bg-subtle hover:border-line-strong transition-colors duration-150 whitespace-nowrap"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  const isOwnProfile = user?.uid === target.uid;

  const handleSendRequest = async (event) => {
    event.preventDefault();
    if (!user || !myProfile) return;

    if (!offeredSkill.trim() || !requestedSkill.trim()) {
      setFormError('Please specify both the skill you offer and the skill you want to learn.');
      return;
    }
    if (message.trim().length < 5) {
      setFormError('Please add a short introduction message (at least 5 characters).');
      return;
    }

    setFormError('');
    setSending(true);
    try {
      await sendExchangeRequest({
        senderId: user.uid,
        senderName: myProfile.displayName,
        receiverId: target.uid,
        receiverName: target.displayName,
        offeredSkill,
        requestedSkill,
        message,
      });
      setRequestState('outgoing_pending');
      setMessage('');
      showToast('Request sent.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('exchange request') || msg.includes('Requests page')) {
        setFormError(msg);
      } else {
        setFormError('Could not send request. Please try again.');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-5 py-6 lg:py-8 space-y-8">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Explore</span>
      </Link>

      <div className="bg-surface border border-line border-t-2 border-t-line-strong rounded-xl p-6 sm:p-8 space-y-6">
        <div className="border-b border-line-soft pb-5">
          <div className="flex items-center gap-4">
            <Avatar name={target.displayName} size="xl" />
            <div>
              <p className="text-xs text-muted">
                {target.city || 'Location not specified'}
              </p>
              <h1 className="text-3xl text-ink mt-0.5">
                {target.displayName}
              </h1>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted leading-relaxed">
            {target.bio || 'No bio shared yet.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-ink mb-2">Can Teach</p>
            {Array.isArray(target.teachSkills) && target.teachSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {target.teachSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 text-xs bg-subtle border border-line rounded-full text-ink"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-muted">None listed</p>
            )}
          </div>
          <div>
            <p className="text-ink mb-2">Wants to Learn</p>
            {Array.isArray(target.learnSkills) && target.learnSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {target.learnSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 text-xs bg-accent-soft border border-accent-border rounded-full text-accent-text"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-muted">None listed</p>
            )}
          </div>
        </div>
      </div>

      {!isOwnProfile && (
        <div className="bg-surface border border-line rounded-xl p-6 sm:p-8 space-y-5">
          <div className="border-b border-line-soft pb-4">
            <h2 className="text-xl text-ink">
              Send Skill Exchange Request
            </h2>
            <p className="text-sm text-muted mt-1">
              Propose what you can teach in exchange for learning from {target.displayName}.
            </p>
          </div>

          {requestState === 'incoming_pending' ? (
            <div className="p-4 rounded-lg bg-subtle border border-line text-sm text-ink space-y-2">
              <p className="font-medium">They already sent you a request, check Requests page</p>
              <p className="text-xs text-muted">
                {target.displayName} has already sent you an exchange request. You can accept or
                reject it there.
              </p>
              <Link
                to="/requests"
                className="inline-block text-xs font-medium text-accent-text underline pt-1"
              >
                Open Requests page
              </Link>
            </div>
          ) : requestState === 'accepted' ? (
            <div className="p-4 rounded-lg bg-subtle border border-line text-sm text-ink space-y-2">
              <p className="font-medium">Exchange request already accepted</p>
              <p className="text-xs text-muted">
                You and {target.displayName} already have an active learning session.
              </p>
              <Link
                to="/sessions"
                className="inline-block text-xs font-medium text-accent-text underline pt-1"
              >
                Go to Sessions page
              </Link>
            </div>
          ) : requestState === 'outgoing_pending' ? (
            <div className="p-4 rounded-lg bg-subtle border border-line text-sm text-ink space-y-2">
              <p className="font-medium">Pending request already sent</p>
              <p className="text-xs text-muted">
                You already have a pending request with {target.displayName}.
              </p>
              <Link
                to="/requests"
                className="inline-block text-xs font-medium text-accent-text underline pt-1"
              >
                View status on Requests page
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSendRequest} noValidate className="space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 text-xs text-danger"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Skill I will teach"
                  value={offeredSkill}
                  onChange={(e) => setOfferedSkill(e.target.value)}
                  placeholder="e.g. html, css"
                />
                <Input
                  label="Skill I want to learn"
                  value={requestedSkill}
                  onChange={(e) => setRequestedSkill(e.target.value)}
                  placeholder="e.g. react"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="req-message"
                  className="block text-sm font-medium text-ink"
                >
                  Message
                </label>
                <textarea
                  id="req-message"
                  rows={3}
                  maxLength={400}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Hi! I can help you with CSS layouts if you can walk me through React hooks."
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-lg bg-input text-ink border border-line placeholder:text-placeholder focus-visible:outline-2 focus-visible:outline-accent"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={sending}>
                  {sending ? 'Sending...' : 'Send Exchange Request'}
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
