import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  updateDoc,
} from 'firebase/firestore';
import { cleanSkillList } from '../utils/skillUtils';
import { db } from '../firebase';

export async function getUserProfile(uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function getExploreUsers(currentUid, pageSize = 50, lastDoc = null) {
  if (!currentUid) {
    return { users: [], lastDoc: null, hasMore: false };
  }

  const parts = [orderBy('updatedAt', 'desc')];
  if (lastDoc) {
    parts.push(startAfter(lastDoc));
  }
  parts.push(limit(pageSize + 1));

  const snap = await getDocs(query(collection(db, 'users'), ...parts));
  const hasMore = snap.docs.length > pageSize;
  const pageDocs = snap.docs.slice(0, pageSize);

  const users = [];
  for (const d of pageDocs) {
    const data = d.data();
    if (data.uid !== currentUid) {
      users.push(data);
    }
  }

  return {
    users,
    lastDoc: hasMore ? pageDocs[pageDocs.length - 1] : null,
    hasMore,
  };
}

export async function updateUserProfileDetails(uid, data) {
  if (!uid) return;
  if (!data || typeof data.displayName !== 'string' || !data.displayName.trim()) {
    throw new Error('Display name is required.');
  }

  await updateDoc(doc(db, 'users', uid), {
    displayName: data.displayName.trim().slice(0, 80),
    bio: (typeof data.bio === 'string' ? data.bio : '').trim().slice(0, 400),
    city: (typeof data.city === 'string' ? data.city : '').trim().slice(0, 80),
    updatedAt: new Date().toISOString(),
  });
}

export async function updateUserSkills(uid, teachSkills, learnSkills) {
  if (!uid) return;
  const safeTeach = Array.isArray(teachSkills) ? teachSkills : [];
  const safeLearn = Array.isArray(learnSkills) ? learnSkills : [];

  await updateDoc(doc(db, 'users', uid), {
    teachSkills: cleanSkillList(safeTeach),
    learnSkills: cleanSkillList(safeLearn),
    updatedAt: new Date().toISOString(),
  });
}
