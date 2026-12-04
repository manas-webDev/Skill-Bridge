import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, MessageSquare, X } from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { PageBanner } from '../components/common/EditorialImage';
import { Modal } from '../components/common/Modal';
import { SkeletonList } from '../components/common/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import {
  acceptRequestAndCreateSession,
  cancelSentRequest,
  respondToRequest,
  subscribeToUserRequests,
} from '../services/requestService';
import { formatDate } from '../utils/skillUtils';

export default function Requests() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('received');
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [busyIds, setBusyIds] = useState(() => new Set());
  const [rejectTarget, setRejectTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const currentUid = user?.uid || null;

  useEffect(() => {
    if (!currentUid) return;
    setErrorMsg('');
    const unsub = subscribeToUserRequests(
      currentUid,
      (sentList, receivedList) => {
        setSent(sentList);
        setReceived(receivedList);
        setLoading(false);
        setErrorMsg('');
      },
      () => {
        setLoading(false);
        setErrorMsg('Could not load exchange requests. Please refresh and try again.');
      }
    );
    return () => unsub();
  }, [currentUid]);

  const setRequestBusy = (id, busy) => {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (busy) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleAccept = async (req) => {
    if (!currentUid) return;
    setRequestBusy(req.id, true);
    try {
      await acceptRequestAndCreateSession(req, currentUid);
      showToast('Request accepted. Session room is ready.');
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : 'Could not accept request. Please try again.';
      showToast(msg, 'error');
    } finally {
      setRequestBusy(req.id, false);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget || !currentUid) return;
    const targetId = rejectTarget.id;
    setRequestBusy(targetId, true);
    try {
      await respondToRequest(targetId, 'rejected', currentUid);
      showToast('Request rejected.');
      setRejectTarget(null);
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : 'Could not reject request. Please try again.';
      showToast(msg, 'error');
    } finally {
      setRequestBusy(targetId, false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget || !currentUid) return;
    const targetId = cancelTarget.id;
    setRequestBusy(targetId, true);
    try {
      await cancelSentRequest(targetId, currentUid);
      showToast('Request cancelled.');
      setCancelTarget(null);
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : 'Could not cancel request. Please try again.';
      showToast(msg, 'error');
    } finally {
      setRequestBusy(targetId, false);
    }
  };

  const activeList = tab === 'received' ? received : sent;

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-6 lg:py-8 space-y-8">
      <PageBanner>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl text-ink">
              Exchange Requests
            </h1>
            <p className="text-sm text-muted mt-1">
              Manage incoming requests and track the ones you sent.
            </p>
          </div>

          <div className="inline-flex p-1 bg-panel border border-line rounded-lg self-start">
            <button
              type="button"
              onClick={() => setTab('received')}
              className={`px-4 py-1.5 min-h-[44px] sm:min-h-[36px] text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'received'
                  ? 'bg-surface text-ink'
                  : 'text-muted'
              }`}
            >
              Received ({received.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('sent')}
              className={`px-4 py-1.5 min-h-[44px] sm:min-h-[36px] text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'sent'
                  ? 'bg-surface text-ink'
                  : 'text-muted'
              }`}
            >
              Sent ({sent.length})
            </button>
          </div>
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
      ) : errorMsg && activeList.length === 0 ? null : activeList.length === 0 ? (
        <div className="bg-surface border border-line rounded-xl p-10 text-center space-y-3">
          <h2 className="text-xl text-ink">
            {tab === 'received' ? 'No incoming requests yet' : 'No sent requests yet'}
          </h2>
          <p className="text-xs text-muted">
            {tab === 'received'
              ? 'When other learners propose a skill exchange with you, it will appear here live.'
              : 'Visit Explore to find a peer and send your first skill exchange request.'}
          </p>
          {tab === 'sent' && (
            <div className="pt-2">
              <Link
                to="/explore"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-accent text-on-accent hover:bg-accent-hover transition-colors duration-150 whitespace-nowrap"
              >
                Explore Learners
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-surface border border-line rounded-xl divide-y divide-line">
          {activeList.map((req) => (
            <article
              key={req.id}
              className={`p-6 space-y-4 border-l-2 ${
                req.status === 'accepted'
                  ? 'border-l-accent'
                  : req.status === 'rejected'
                    ? 'border-l-danger'
                    : 'border-l-line-strong'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Avatar
                    name={tab === 'received' ? req.senderName : req.receiverName}
                    size="md"
                  />
                  <div>
                    <p className="text-xs text-muted">
                      {tab === 'received' ? `From ${req.senderName}` : `To ${req.receiverName}`} ·{' '}
                      {formatDate(req.createdAt)}
                    </p>
                    <h2 className="text-2xl text-ink mt-0.5">
                      {req.offeredSkill} <span className="text-accent">↔</span> {req.requestedSkill}
                    </h2>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 text-xs font-medium uppercase tracking-wider rounded-full border ${
                    req.status === 'accepted'
                      ? 'bg-accent-soft border-accent-border text-accent-text'
                      : req.status === 'rejected'
                        ? 'bg-danger-soft border-danger/30 text-danger'
                        : 'bg-subtle border-line text-warning'
                  }`}
                >
                  {req.status}
                </span>
              </div>

              <p className="text-sm text-muted leading-relaxed bg-panel/40 border border-line-soft px-4 py-3 rounded-xl">
                {req.message}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to={`/users/${tab === 'received' ? req.senderId : req.receiverId}`}
                  className="text-xs font-medium text-muted hover:text-ink underline underline-offset-4"
                >
                  View Profile
                </Link>

                {tab === 'received' && req.status === 'pending' && (
                  <div className="flex items-center gap-2.5">
                    <Button
                      variant="secondary"
                      onClick={() => setRejectTarget(req)}
                      disabled={busyIds.has(req.id)}
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                      <span>Reject</span>
                    </Button>
                    <Button
                      onClick={() => handleAccept(req)}
                      disabled={busyIds.has(req.id)}
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>{busyIds.has(req.id) ? 'Updating...' : 'Accept'}</span>
                    </Button>
                  </div>
                )}

                {tab === 'sent' && req.status === 'pending' && (
                  <Button
                    variant="secondary"
                    onClick={() => setCancelTarget(req)}
                    disabled={busyIds.has(req.id)}
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>{busyIds.has(req.id) ? 'Cancelling...' : 'Cancel Request'}</span>
                  </Button>
                )}

                {req.status === 'accepted' && (
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      to={`/chat/${req.id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] text-xs font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Chat</span>
                    </Link>
                    <Link
                      to="/sessions"
                      className="text-sm font-medium text-accent-text hover:underline"
                    >
                      Open Session Details →
                    </Link>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(rejectTarget)}
        title="Reject this exchange request?"
        description={
          rejectTarget
            ? `Are you sure you want to reject the request from ${rejectTarget.senderName}? This action cannot be undone.`
            : ''
        }
        confirmLabel="Reject Request"
        loading={Boolean(rejectTarget && busyIds.has(rejectTarget.id))}
        onConfirm={handleConfirmReject}
        onCancel={() => setRejectTarget(null)}
      />

      <Modal
        isOpen={Boolean(cancelTarget)}
        title="Cancel this sent request?"
        description={
          cancelTarget
            ? `Are you sure you want to withdraw your exchange request to ${cancelTarget.receiverName}?`
            : ''
        }
        confirmLabel="Cancel Request"
        loading={Boolean(cancelTarget && busyIds.has(cancelTarget.id))}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
