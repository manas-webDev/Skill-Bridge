import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';

import { db } from '../firebase';

export async function getChatSession(sessionId) {
  if (!sessionId) return null;
  const snap = await getDoc(doc(db, 'sessions', sessionId));
  return snap.exists() ? snap.data() : null;
}

export async function sendMessage(sessionId, { senderId, senderName, text }) {
  if (!sessionId || !senderId || typeof text !== 'string') return null;

  const cleanText = text.trim().slice(0, 1000);
  const cleanSenderName = typeof senderName === 'string' ? senderName.trim().slice(0, 80) : '';
  if (!cleanText || !cleanSenderName) return null;

  const ref = doc(collection(db, 'sessions', sessionId, 'messages'));
  await setDoc(ref, {
    id: ref.id,
    senderId,
    senderName: cleanSenderName,
    text: cleanText,
    createdAt: new Date().toISOString(),
  });

  return ref.id;
}

export function subscribeToMessages(sessionId, onData, onError) {
  if (!sessionId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, 'sessions', sessionId, 'messages'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data());
      list.reverse();
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}
