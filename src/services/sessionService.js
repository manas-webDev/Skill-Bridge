import { collection, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { db } from '../firebase';

export async function saveSessionDetails(sessionId, details) {
  if (!sessionId) {
    throw new Error('Session ID is required.');
  }
  if (
    typeof details?.meetingLink !== 'string' ||
    typeof details?.dateTime !== 'string' ||
    typeof details?.topic !== 'string'
  ) {
    throw new Error('Invalid session details.');
  }

  await updateDoc(doc(db, 'sessions', sessionId), {
    meetingLink: details.meetingLink.trim().slice(0, 300),
    dateTime: details.dateTime.trim().slice(0, 80),
    topic: details.topic.trim().slice(0, 140),
    updatedAt: new Date().toISOString(),
  });
}

export function subscribeToUserSessions(uid, onData, onError) {
  if (!uid) {
    onData([]);
    return () => {};
  }

  const q = query(collection(db, 'sessions'), where('participants', 'array-contains', uid));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data());
      list.sort((a, b) => {
        return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
      });
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}
