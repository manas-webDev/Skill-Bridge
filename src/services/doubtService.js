import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';

export function subscribeToQuestions(onData, onError) {
  const q = query(collection(db, 'questions'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data()));
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeToMyOpenDoubts(uid, onData, onError) {
  if (!uid) {
    onData(0);
    return () => {};
  }

  const q = query(
    collection(db, 'questions'),
    where('authorId', '==', uid),
    where('status', '==', 'open')
  );

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.size);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeToQuestionDetail(questionId, onQuestion, onAnswers, onError) {
  if (!questionId) {
    onQuestion(null);
    onAnswers([]);
    return () => {};
  }

  const handleError = (err) => {
    if (onError) onError(err);
  };

  const unsubQuestion = onSnapshot(
    doc(db, 'questions', questionId),
    (snap) => {
      onQuestion(snap.exists() ? snap.data() : null);
    },
    handleError
  );

  const answersQuery = query(
    collection(db, 'questions', questionId, 'answers'),
    orderBy('createdAt', 'asc')
  );
  const unsubAnswers = onSnapshot(
    answersQuery,
    (snap) => {
      onAnswers(snap.docs.map((d) => d.data()));
    },
    handleError
  );

  return () => {
    unsubQuestion();
    unsubAnswers();
  };
}

export async function createQuestion(input) {
  if (
    !input?.authorId ||
    typeof input.authorName !== 'string' ||
    typeof input.title !== 'string' ||
    typeof input.body !== 'string' ||
    typeof input.category !== 'string'
  ) {
    throw new Error('Invalid question data.');
  }

  const ref = doc(collection(db, 'questions'));
  const now = new Date().toISOString();

  await setDoc(ref, {
    id: ref.id,
    authorId: input.authorId,
    authorName: input.authorName.trim().slice(0, 80),
    title: input.title.trim().slice(0, 140),
    body: input.body.trim().slice(0, 2000),
    category: input.category.trim().slice(0, 40),
    status: 'open',
    createdAt: now,
    updatedAt: now,
  });

  return ref.id;
}

export async function postAnswer(input) {
  if (
    !input?.questionId ||
    !input?.authorId ||
    typeof input.authorName !== 'string' ||
    typeof input.body !== 'string'
  ) {
    throw new Error('Invalid answer data.');
  }

  const ref = doc(collection(db, 'questions', input.questionId, 'answers'));

  await setDoc(ref, {
    id: ref.id,
    authorId: input.authorId,
    authorName: input.authorName.trim().slice(0, 80),
    body: input.body.trim().slice(0, 1500),
    createdAt: new Date().toISOString(),
  });

  return ref.id;
}

export async function markQuestionSolved(questionId, currentUid) {
  if (!questionId) return;

  const ref = doc(db, 'questions', questionId);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    throw new Error('Question not found.');
  }
  if (currentUid && snap.data().authorId !== currentUid) {
    throw new Error('Only the question author can mark it solved.');
  }

  await updateDoc(ref, {
    status: 'solved',
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteQuestion(questionId, currentUid) {
  if (!questionId) {
    throw new Error('Question ID is required.');
  }

  const ref = doc(db, 'questions', questionId);
  const snap = await getDoc(ref);
  if (snap.exists() && currentUid && snap.data().authorId !== currentUid) {
    throw new Error('Only the question author can delete it.');
  }

  const answersSnap = await getDocs(collection(db, 'questions', questionId, 'answers'));
  const batch = writeBatch(db);
  answersSnap.forEach((a) => batch.delete(a.ref));
  batch.delete(ref);
  await batch.commit();
}

export async function deleteAnswer(questionId, answerId, currentUid) {
  if (!questionId || !answerId) {
    throw new Error('Question ID and Answer ID are required.');
  }

  const ref = doc(db, 'questions', questionId, 'answers', answerId);
  const snap = await getDoc(ref);
  if (snap.exists() && currentUid && snap.data().authorId !== currentUid) {
    throw new Error('Only the answer author can delete this answer.');
  }

  await deleteDoc(ref);
}
