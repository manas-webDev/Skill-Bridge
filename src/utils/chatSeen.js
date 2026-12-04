const SEEN_EVENT = 'skillbridge-chat-seen-updated';

function getStorageKey(uid) {
  return `skillbridge-chat-seen-${uid}`;
}

export function getMessageTimeMs(message) {
  if (!message || !message.createdAt) {
    return 0;
  }
  if (typeof message.createdAt === 'number') {
    return message.createdAt;
  }
  if (typeof message.createdAt === 'string' || message.createdAt instanceof Date) {
    const ms = new Date(message.createdAt).getTime();
    return Number.isNaN(ms) ? 0 : ms;
  }
  return 0;
}

export function getSessionSeenMap(uid) {
  if (!uid) return {};
  try {
    const raw = localStorage.getItem(getStorageKey(uid));
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed;
    }
    return {};
  } catch {
    return {};
  }
}

export function markSessionSeen(uid, sessionId, messages = []) {
  if (!uid || !sessionId) return;
  try {
    const map = getSessionSeenMap(uid);
    let latestMessageMs = 0;
    for (const msg of messages) {
      const msgTime = getMessageTimeMs(msg);
      if (msgTime > latestMessageMs) {
        latestMessageMs = msgTime;
      }
    }
    const oldTime = map[sessionId] || 0;
    const newTime = Math.max(oldTime, latestMessageMs);
    if (newTime <= oldTime) return;

    map[sessionId] = newTime;
    localStorage.setItem(getStorageKey(uid), JSON.stringify(map));
    window.dispatchEvent(new Event(SEEN_EVENT));
  } catch {
  }
}

export function subscribeChatSeenChanges(callback) {
  const handleStorage = (event) => {
    if (event.key && event.key.startsWith('skillbridge-chat-seen-')) {
      callback();
    }
  };
  window.addEventListener(SEEN_EVENT, callback);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(SEEN_EVENT, callback);
    window.removeEventListener('storage', handleStorage);
  };
}
