import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { Loader } from '../components/common/Loader';
import { MessageBubble } from '../components/chat/MessageBubble';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import {
  getChatSession,
  sendMessage,
  subscribeToMessages,
} from '../services/chatService';
import { subscribeToUserSessions } from '../services/sessionService';
import { markSessionSeen } from '../utils/chatSeen';

function formatMessageTime(value) {
  if (!value) return '';
  const dateObj = new Date(value);
  if (Number.isNaN(dateObj.getTime())) return '';
  return dateObj.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Chat() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [session, setSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [sessionsLoaded, setSessionsLoaded] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const prevLastMsgIdRef = useRef(null);

  const myName = profile?.displayName || '';
  const currentUid = user?.uid || null;

  useEffect(() => {
    setSession(null);
    setMessages([]);
    setLoading(true);
    setErrorMsg('');
    setText('');
    isNearBottomRef.current = true;
    prevLastMsgIdRef.current = null;
  }, [sessionId]);

  useEffect(() => {
    if (!currentUid) return;
    const unsub = subscribeToUserSessions(currentUid, (list) => {
      setSessions(list);
      setSessionsLoaded(true);
    });
    return () => unsub();
  }, [currentUid]);

  useEffect(() => {
    if (sessionId) return;
    if (!sessionsLoaded) return;
    if (sessions.length > 0) {
      navigate(`/chat/${sessions[0].id}`, { replace: true });
    } else {
      setLoading(false);
    }
  }, [sessionId, sessionsLoaded, sessions, navigate]);

  useEffect(() => {
    if (!sessionId || !currentUid) return;

    let cancelled = false;
    let unsubMessages = null;

    async function loadAndSubscribe() {
      setLoading(true);
      setErrorMsg('');
      try {
        const data = await getChatSession(sessionId);
        const isParticipant =
          data && (data.senderId === currentUid || data.receiverId === currentUid);

        if (cancelled) return;

        if (!isParticipant) {
          setSession(null);
          setMessages([]);
          setLoading(false);
          return;
        }

        setSession(data);
        setLoading(false);

        unsubMessages = subscribeToMessages(sessionId, (list) => {
          if (cancelled) return;
          setMessages(list);
          setErrorMsg('');
        });
      } catch {
        if (!cancelled) {
          setSession(null);
          setMessages([]);
          setErrorMsg('Could not load this chat right now. Please try again.');
          setLoading(false);
        }
      }
    }

    loadAndSubscribe();
    return () => {
      cancelled = true;
      if (unsubMessages) unsubMessages();
    };
  }, [sessionId, currentUid]);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    const hasNewMessage = Boolean(lastMessage && lastMessage.id !== prevLastMsgIdRef.current);
    const isMyNewMessage = hasNewMessage && lastMessage.senderId === currentUid;

    if (messages.length > 0 && (isNearBottomRef.current || isMyNewMessage)) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }

    prevLastMsgIdRef.current = lastMessage ? lastMessage.id : null;

    if (currentUid && sessionId && session?.id === sessionId && !loading) {
      markSessionSeen(currentUid, sessionId, messages);
    }
  }, [messages, currentUid, sessionId, session, loading]);

  const handleMessagesScroll = () => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    isNearBottomRef.current = distanceFromBottom <= 100;
  };

  const handleSend = async (event) => {
    if (event) event.preventDefault();
    if (!user || !profile || !sessionId || sending) return;

    const clean = text.trim();
    if (!clean) return;

    setSending(true);
    try {
      await sendMessage(sessionId, {
        senderId: user.uid,
        senderName: myName,
        text: clean,
      });
      setText('');
    } catch {
      showToast('Could not send message. Please try again.', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && !sending) {
      event.preventDefault();
      handleSend();
    }
  };

  if (loading) {
    return (
      <div className="w-full px-3 sm:px-5 py-10">
        <Loader label="Loading chat..." />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="w-full px-3 sm:px-5 py-16 text-center space-y-4">
        <h1 className="text-2xl text-ink">
          {errorMsg ? 'Could not load chat' : 'Chat not found'}
        </h1>
        <p className="text-sm text-muted">
          {errorMsg || 'This session does not exist or you do not have access to it.'}
        </p>
        <div className="pt-2">
          <Link
            to="/sessions"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-lg bg-surface text-ink border border-line hover:bg-subtle hover:border-line-strong transition-colors duration-150 whitespace-nowrap"
          >
            Back to Sessions
          </Link>
        </div>
      </div>
    );
  }

  const partnerName =
    session.senderId === user?.uid ? session.receiverName : session.senderName;

  return (
    <div className="w-full px-3 sm:px-5 py-3 sm:py-5">
      <div className="relative bg-surface border border-line rounded-xl overflow-hidden flex flex-col lg:flex-row h-[calc(100dvh-5.5rem)] lg:h-[calc(100dvh-7rem)] min-h-[380px]">
        <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col border-r border-line bg-canvas/70">
          <div className="p-4 border-b border-line space-y-3">
            <Link
              to="/sessions"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Sessions</span>
            </Link>
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-muted">
                Active Sessions
              </p>
              <span className="text-xs tabular-nums text-muted">
                {sessions.length}
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {sessions.map((item) => {
              const otherName =
                item.senderId === user?.uid ? item.receiverName : item.senderName;
              const isCurrent = item.id === sessionId;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(`/chat/${item.id}`)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors cursor-pointer flex items-start gap-2.5 ${
                    isCurrent
                      ? 'bg-accent-soft text-accent-text'
                      : 'text-ink hover:bg-subtle'
                  }`}
                >
                  <Avatar name={otherName} size="sm" highlight={isCurrent} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{otherName}</p>
                    <p className="text-xs text-muted truncate">
                      {item.topic || 'Skill Exchange'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="relative flex-1 min-w-0 min-h-0 flex flex-col">
          <div className="px-5 py-3.5 border-b border-line flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/sessions"
                className="lg:hidden p-1 -ml-1 rounded text-muted hover:text-ink"
                aria-label="Back to Sessions"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Avatar name={partnerName} size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg text-ink truncate">
                    {partnerName}
                  </h1>
                  <span className="inline-flex items-center gap-1.5 text-xs text-accent-text">
                    <span className="w-2 h-2 rounded-full bg-accent" />
                    Active
                  </span>
                </div>
                <p className="text-xs text-muted truncate mt-0.5">
                  {session.topic || 'Skill Exchange Session'}
                </p>
              </div>
            </div>

            {sessions.length > 1 && (
              <select
                aria-label="Switch session"
                value={sessionId}
                onChange={(e) => navigate(`/chat/${e.target.value}`)}
                className="lg:hidden px-2.5 py-1.5 text-xs rounded-lg bg-canvas text-ink border border-line"
              >
                {sessions.map((item) => {
                  const other =
                    item.senderId === user?.uid ? item.receiverName : item.senderName;
                  return (
                    <option key={item.id} value={item.id}>
                      {other}
                    </option>
                  );
                })}
              </select>
            )}
          </div>

          <div
            ref={messagesContainerRef}
            onScroll={handleMessagesScroll}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2 sm:px-4 py-4 space-y-1 bg-canvas/45"
          >
            {errorMsg && (
              <div
                role="alert"
                className="mx-2 mb-3 p-3 rounded-lg border border-danger text-xs text-danger"
              >
                {errorMsg}
              </div>
            )}
            {messages.length === 0 ? (
              <div className="py-16 text-center space-y-1">
                <p className="text-sm font-medium text-ink">
                  Start your session conversation
                </p>
                <p className="text-xs text-muted">
                  Send a message to start chatting with {partnerName}.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMine = msg.senderId === user?.uid;
                const senderLabel = msg.senderName || (isMine ? myName : partnerName);

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <MessageBubble
                      message={msg}
                      senderLabel={senderLabel}
                      isMine={isMine}
                      time={formatMessageTime(msg.createdAt)}
                    />
                  </motion.div>
                );
              })
            )}

            <div ref={bottomRef} />
          </div>

          <div className="p-3 sm:p-4 border-t border-line bg-surface">
            <form onSubmit={handleSend} className="space-y-2">
              <textarea
                rows={2}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                maxLength={1000}
                placeholder={`Message ${partnerName}...`}
                aria-label="Write a message"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-canvas text-ink placeholder:text-placeholder border border-line resize-none focus-visible:outline-2 focus-visible:outline-accent"
              />

              <div className="flex items-center justify-end">
                <Button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="min-h-[38px] px-4 text-sm"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{sending ? 'Sending...' : 'Send'}</span>
                </Button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
