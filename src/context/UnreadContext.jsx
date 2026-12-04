import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { subscribeToMessages } from '../services/chatService';
import { subscribeToUserSessions } from '../services/sessionService';
import {
  getMessageTimeMs,
  getSessionSeenMap,
  subscribeChatSeenChanges,
} from '../utils/chatSeen';

const UnreadContext = createContext(null);

function countUnreadMessages(messages, currentUid, lastSeenTime) {
  let unread = 0;
  for (const msg of messages) {
    if (msg.senderId !== currentUid && getMessageTimeMs(msg) > lastSeenTime) {
      unread += 1;
    }
  }
  return unread;
}

export function UnreadProvider({ children }) {
  const { user } = useAuth();

  const [sessionIds, setSessionIds] = useState([]);
  const [messagesBySession, setMessagesBySession] = useState({});
  const [seenMap, setSeenMap] = useState({});

  const messageUnsubsRef = useRef(new Map());

  const currentUid = user?.uid || null;

  useEffect(() => {
    if (!currentUid) {
      setSeenMap({});
      return;
    }

    const syncSeen = () => {
      setSeenMap(getSessionSeenMap(currentUid));
    };

    syncSeen();
    return subscribeChatSeenChanges(syncSeen);
  }, [currentUid]);

  useEffect(() => {
    const activeListeners = messageUnsubsRef.current;

    if (!currentUid) {
      activeListeners.forEach((unsub) => unsub());
      activeListeners.clear();
      setSessionIds([]);
      setMessagesBySession({});
      return;
    }

    const unsubSessions = subscribeToUserSessions(currentUid, (sessions) => {
      const nextIds = sessions.map((s) => s.id);
      setSessionIds(nextIds);

      const removedIds = [];
      for (const [id, unsub] of activeListeners.entries()) {
        if (!nextIds.includes(id)) {
          unsub();
          activeListeners.delete(id);
          removedIds.push(id);
        }
      }
      if (removedIds.length > 0) {
        setMessagesBySession((prev) => {
          const updated = { ...prev };
          for (const id of removedIds) {
            delete updated[id];
          }
          return updated;
        });
      }

      for (const id of nextIds) {
        if (!activeListeners.has(id)) {
          const unsubMsg = subscribeToMessages(id, (list) => {
            setMessagesBySession((prev) => ({
              ...prev,
              [id]: list,
            }));
          });
          activeListeners.set(id, unsubMsg);
        }
      }
    });

    return () => {
      unsubSessions();
      activeListeners.forEach((unsub) => unsub());
      activeListeners.clear();
    };
  }, [currentUid]);

  const unreadBySession = {};
  let totalUnread = 0;

  if (user) {
    for (const id of sessionIds) {
      const msgs = messagesBySession[id] || [];
      const seenAt = seenMap[id] || 0;
      const count = countUnreadMessages(msgs, user.uid, seenAt);
      unreadBySession[id] = count;
      totalUnread += count;
    }
  }

  function getSessionUnreadCount(sessionId) {
    return unreadBySession[sessionId] || 0;
  }

  return (
    <UnreadContext.Provider
      value={{
        totalUnread,
        getSessionUnreadCount,
      }}
    >
      {children}
    </UnreadContext.Provider>
  );
}

export function useUnread() {
  const context = useContext(UnreadContext);
  if (!context) {
    throw new Error('useUnread must be used inside UnreadProvider');
  }
  return context;
}
