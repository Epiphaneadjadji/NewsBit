import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

export default function NotificationManager() {
  const [hasNewDigest, setHasNewDigest] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;

    const userId = auth.currentUser.uid;

    // 1. Fetch user preferences to get lastViewedDigestDate
    const prefsRef = doc(db, 'userPreferences', userId);
    
    // 2. Listen for new digests
    const digestsQuery = query(
      collection(db, 'digests'),
      where('userId', '==', userId)
    );

    const unsubscribeDigests = onSnapshot(digestsQuery, async (snapshot) => {
      const prefsSnap = await getDoc(prefsRef);
      const lastViewed = prefsSnap.exists() ? prefsSnap.data().lastViewedDigestDate : null;

      let newDigestFound = false;
      snapshot.forEach((doc) => {
        const digest = doc.data();
        if (!lastViewed || digest.date > lastViewed) {
          newDigestFound = true;
        }
      });
      setHasNewDigest(newDigestFound);
    });

    return () => unsubscribeDigests();
  }, []);

  if (!hasNewDigest) return null;

  return (
    <div className="fixed top-20 right-4 bg-amber-500 text-stone-900 p-4 rounded-lg shadow-lg z-50">
      New daily digest available!
    </div>
  );
}
