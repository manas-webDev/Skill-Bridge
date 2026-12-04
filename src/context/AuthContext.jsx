import { createContext, useEffect, useMemo, useState } from 'react';

import { onAuthStateChanged } from 'firebase/auth';

import { doc, onSnapshot } from 'firebase/firestore';

import { auth, db } from '../firebase';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    let unsubProfile = null;

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!fbUser) {
        setUser(null);
        setProfile(null);
        setProfileError('');
        setLoading(false);
        return;
      }

      setLoading(true);

      unsubProfile = onSnapshot(
        doc(db, 'users', fbUser.uid),
        (snap) => {
          const base = {
            uid: fbUser.uid,
            email: fbUser.email || '',
            emailVerified: Boolean(fbUser.emailVerified),
          };
          if (snap.exists()) {
            const data = snap.data();
            setUser({ ...base, displayName: data.displayName });
            setProfile(data);
            setProfileError('');
          } else {
            setUser({ ...base, displayName: '' });
            setProfile(null);
            setProfileError('Profile not found. Please refresh and try again.');
          }
          setLoading(false);
        },
        () => {
          setProfileError('Could not load profile. Please try again.');
          setLoading(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const value = useMemo(
    () => ({ user, profile, loading, profileError }),
    [user, profile, loading, profileError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
