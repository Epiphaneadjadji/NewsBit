import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function DigestSettings() {
  const [user, setUser] = useState(auth.currentUser);
  const [preferences, setPreferences] = useState({ optInEmail: false, optInInApp: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchPreferences(currentUser.uid);
      } else {
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const fetchPreferences = async (userId: string) => {
    try {
      const docRef = doc(db, 'userPreferences', userId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setPreferences(docSnap.data() as { optInEmail: boolean, optInInApp: boolean });
      }
    } catch (error) {
      console.error('Error fetching preferences', error);
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async (newPrefs: { optInEmail: boolean, optInInApp: boolean }) => {
    if (!user) return;
    try {
      await setDoc(doc(db, 'userPreferences', user.uid), {
        userId: user.uid,
        email: user.email,
        ...newPrefs
      }, { merge: true });
      setPreferences(newPrefs);
    } catch (error) {
      console.error('Error saving preferences', error);
    }
  };

  if (!user) return <div className="p-4 text-stone-400">Please sign in to manage digest settings.</div>;
  if (loading) return <div className="p-4 text-stone-400">Loading settings...</div>;

  return (
    <div className="bg-[var(--color-ocean-card)] p-6 rounded-lg space-y-4">
      <h2 className="text-xl font-bold text-amber-500">Daily Digest Settings</h2>
      <label className="flex items-center gap-3 text-stone-200">
        <input 
          type="checkbox" 
          checked={preferences.optInEmail} 
          onChange={(e) => savePreferences({ ...preferences, optInEmail: e.target.checked })}
          className="accent-amber-500 w-5 h-5"
        />
        Receive digest via email
      </label>
      <label className="flex items-center gap-3 text-stone-200">
        <input 
          type="checkbox" 
          checked={preferences.optInInApp} 
          onChange={(e) => savePreferences({ ...preferences, optInInApp: e.target.checked })}
          className="accent-amber-500 w-5 h-5"
        />
        Receive digest in-app
      </label>
    </div>
  );
}
