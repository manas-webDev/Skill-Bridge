import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

import { doc, setDoc } from 'firebase/firestore';

import { auth, db } from '../firebase';

export async function signupWithEmail(name, email, password, city = '') {
  const cleanName = typeof name === 'string' ? name.trim().slice(0, 80) : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanCity = typeof city === 'string' ? city.trim().slice(0, 80) : '';

  const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);

  const now = new Date().toISOString();
  const displayName = cleanName || 'SkillBridge Learner';

  try {
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      displayName,
      bio: '',
      city: cleanCity,
      teachSkills: [],
      learnSkills: [],
      createdAt: now,
      updatedAt: now,
    });
  } catch (err) {
    await cred.user.delete();
    throw err;
  }

  try {
    await sendEmailVerification(cred.user);
  } catch {
  }

  return { uid: cred.user.uid, email: cred.user.email, displayName };
}

export async function loginWithEmail(email, password) {
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
  return { uid: cred.user.uid, email: cred.user.email };
}

export async function loginAsDemo() {
  const demoEmail = import.meta.env.VITE_DEMO_EMAIL;
  const demoPassword = import.meta.env.VITE_DEMO_PASSWORD;
  if (!demoEmail || !demoPassword) {
    throw new Error('Demo account credentials are not configured in .env.');
  }
  return loginWithEmail(demoEmail, demoPassword);
}

export async function resetPassword(email) {
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  await sendPasswordResetEmail(auth, cleanEmail);
}

export async function logoutUser() {
  await signOut(auth);
}

export function getAuthErrorMessage(error) {
  const code = error && error.code ? error.code : '';
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Please log in instead.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'Invalid email or password. Please check your details and try again.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters long.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many failed attempts. Please wait a few minutes and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error. Please check your internet connection and try again.';
  }
  return error instanceof Error && error.message
    ? error.message
    : 'Authentication failed. Please try again.';
}
