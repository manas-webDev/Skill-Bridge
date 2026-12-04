import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';

function requestsRef() {
  return collection(db, 'requests');
}

function sortByNewest(a, b) {
  return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
}

export async function getExistingRequestState(myUid, otherUid) {
  if (!myUid || !otherUid) return null;

  const sentSnap = await getDocs(
    query(requestsRef(), where('senderId', '==', myUid), where('receiverId', '==', otherUid))
  );
  const receivedSnap = await getDocs(
    query(requestsRef(), where('senderId', '==', otherUid), where('receiverId', '==', myUid))
  );

  const sent = sentSnap.docs.map((d) => d.data());
  const received = receivedSnap.docs.map((d) => d.data());

  for (const req of [...sent, ...received]) {
    if (req.status === 'accepted') return 'accepted';
  }
  for (const req of sent) {
    if (req.status === 'pending') return 'outgoing_pending';
  }
  for (const req of received) {
    if (req.status === 'pending') return 'incoming_pending';
  }
  return null;
}

export async function sendExchangeRequest(input) {
  if (!input?.senderId || !input?.receiverId) {
    throw new Error('Missing user IDs.');
  }
  if (input.senderId === input.receiverId) {
    throw new Error('Cannot send exchange request to yourself.');
  }

  const existingState = await getExistingRequestState(input.senderId, input.receiverId);
  if (existingState === 'accepted') {
    throw new Error('You already have an accepted exchange request with this learner.');
  }
  if (existingState === 'outgoing_pending') {
    throw new Error('You already have a pending exchange request with this learner.');
  }
  if (existingState === 'incoming_pending') {
    throw new Error('They already sent you a request, check Requests page');
  }

  const ref = doc(requestsRef());
  const now = new Date().toISOString();

  await setDoc(ref, {
    id: ref.id,
    senderId: input.senderId,
    senderName: (input.senderName || '').trim().slice(0, 80),
    receiverId: input.receiverId,
    receiverName: (input.receiverName || '').trim().slice(0, 80),
    offeredSkill: (input.offeredSkill || '').trim().slice(0, 60),
    requestedSkill: (input.requestedSkill || '').trim().slice(0, 60),
    message: (input.message || '').trim().slice(0, 400),
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  });

  return ref.id;
}

export function subscribeToUserRequests(uid, onData, onError) {
  if (!uid) {
    onData([], []);
    return () => {};
  }

  let sent = [];
  let received = [];

  const emit = () => {
    onData([...sent].sort(sortByNewest), [...received].sort(sortByNewest));
  };

  const handleError = (err) => {
    if (onError) onError(err);
  };

  const unsubSent = onSnapshot(
    query(requestsRef(), where('senderId', '==', uid)),
    (snap) => {
      sent = snap.docs.map((d) => d.data());
      emit();
    },
    handleError
  );

  const unsubReceived = onSnapshot(
    query(requestsRef(), where('receiverId', '==', uid)),
    (snap) => {
      received = snap.docs.map((d) => d.data());
      emit();
    },
    handleError
  );

  return () => {
    unsubSent();
    unsubReceived();
  };
}

export async function acceptRequestAndCreateSession(request, currentUid) {
  if (!request?.id) {
    throw new Error('Invalid request.');
  }
  if (request.status !== 'pending') {
    throw new Error('Only pending requests can be accepted.');
  }

  await runTransaction(db, async (tx) => {
    const reqRef = doc(db, 'requests', request.id);
    const sessionRef = doc(db, 'sessions', request.id);

    const reqSnap = await tx.get(reqRef);
    const sessionSnap = await tx.get(sessionRef);

    if (!reqSnap.exists()) {
      throw new Error('Request not found.');
    }
    const stored = reqSnap.data();

    if (stored.status !== 'pending') {
      throw new Error('Only pending requests can be accepted.');
    }
    if (currentUid && stored.receiverId !== currentUid) {
      throw new Error('Only the receiver can accept this request.');
    }
    if (sessionSnap.exists()) {
      throw new Error('A session for this request already exists.');
    }

    const now = new Date().toISOString();
    const offered = (stored.offeredSkill || '').trim();
    const requested = (stored.requestedSkill || '').trim();
    const topic =
      offered && requested
        ? `${offered} & ${requested} exchange`.slice(0, 140)
        : 'Skill Exchange Session';

    tx.update(reqRef, { status: 'accepted', updatedAt: now });
    tx.set(sessionRef, {
      id: request.id,
      requestId: request.id,
      senderId: stored.senderId,
      receiverId: stored.receiverId,
      participants: [stored.senderId, stored.receiverId],
      senderName: (stored.senderName || '').trim().slice(0, 80) || 'Learner',
      receiverName: (stored.receiverName || '').trim().slice(0, 80) || 'Learner',
      meetingLink: '',
      dateTime: '',
      topic,
      createdAt: now,
      updatedAt: now,
    });
  });
}

export async function respondToRequest(requestId, nextStatus, currentUid) {
  if (!requestId) {
    throw new Error('Request ID is required.');
  }
  if (nextStatus !== 'rejected') {
    throw new Error('Invalid status. Only "rejected" is allowed here.');
  }

  const ref = doc(db, 'requests', requestId);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    throw new Error('Request not found.');
  }
  if (currentUid && snap.data().receiverId !== currentUid) {
    throw new Error('Only the receiver can reject this request.');
  }

  await updateDoc(ref, {
    status: nextStatus,
    updatedAt: new Date().toISOString(),
  });
}

export async function cancelSentRequest(requestId, currentUid) {
  if (!requestId) {
    throw new Error('Request ID is required.');
  }

  const ref = doc(db, 'requests', requestId);
  const snap = await getDoc(ref);
  if (snap.exists() && currentUid && snap.data().senderId !== currentUid) {
    throw new Error('Only the sender can cancel this request.');
  }

  await deleteDoc(ref);
}
