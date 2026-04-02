import React, { useState, useEffect } from 'react';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../lib/firebase';

interface HeaderProps {
  locations: string[];
  setLocations: (locations: string[]) => void;
}

export default function Header({ locations, setLocations }: HeaderProps) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Error signing in:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const zones = ['Africa', 'Europe', 'Americas', 'Global'];
  const [newLocation, setNewLocation] = useState('');

  const addLocation = (loc: string) => {
    if (!locations.includes(loc)) {
      setLocations([...locations, loc]);
    }
    setNewLocation('');
  };

  const removeLocation = (loc: string) => {
    setLocations(locations.filter(l => l !== loc));
  };

  return (
    <header className="fixed top-0 left-0 right-0 p-4 bg-stone-900 text-white flex justify-between items-center z-50">
      <h1 className="text-xl font-bold">NewsBit</h1>
      <div className="flex items-center gap-4">
        <div className="flex flex-wrap gap-2">
          {locations.map(loc => (
            <span key={loc} className="bg-stone-700 px-2 py-1 rounded flex items-center gap-1">
              {loc}
              <button onClick={() => removeLocation(loc)} className="text-red-400">x</button>
            </span>
          ))}
        </div>
        <select onChange={(e) => addLocation(e.target.value)} className="bg-stone-800 p-2 rounded">
          <option value="">Add Zone</option>
          {zones.map(zone => <option key={zone} value={zone}>{zone}</option>)}
        </select>
        <input 
          type="text" 
          value={newLocation}
          onChange={(e) => setNewLocation(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addLocation(newLocation)}
          placeholder="Add City"
          className="bg-stone-800 p-2 rounded"
        />
        {user ? (
          <div className="flex items-center gap-4">
            <span>{user.displayName}</span>
            <button onClick={handleSignOut} className="bg-red-600 px-4 py-2 rounded">Sign Out</button>
          </div>
        ) : (
          <button onClick={handleSignIn} className="bg-blue-600 px-4 py-2 rounded">Sign In</button>
        )}
      </div>
    </header>
  );
}
