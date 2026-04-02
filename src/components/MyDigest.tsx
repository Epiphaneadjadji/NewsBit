import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, doc, setDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function MyDigest() {
  const [digest, setDigest] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const digestsRef = collection(db, 'digests');
        const q = query(
          digestsRef,
          where('userId', '==', user.uid),
          orderBy('date', 'desc'),
          limit(1)
        );

        const unsubscribeDigests = onSnapshot(q, async (snapshot) => {
          if (!snapshot.empty) {
            const latestDigest = snapshot.docs[0].data();
            setDigest(latestDigest);
            
            // Update lastViewedDigestDate
            const prefsRef = doc(db, 'userPreferences', user.uid);
            await setDoc(prefsRef, { lastViewedDigestDate: latestDigest.date }, { merge: true });
          }
          setLoading(false);
        });
        return () => unsubscribeDigests();
      } else {
        setLoading(false);
      }
    });
    return unsubscribeAuth;
  }, []);

  if (loading) return <div className="p-4 text-stone-400">Loading your digest...</div>;
  if (!digest) return <div className="p-4 text-stone-400">No digest found for today.</div>;

  return (
    <div className="bg-[var(--color-ocean-card)] p-6 rounded-lg space-y-4">
      <h2 className="text-xl font-bold text-amber-500">Your Daily Digest - {digest.date}</h2>
      <div className="text-stone-200 whitespace-pre-wrap">
        {digest.content}
      </div>
    </div>
  );
}
