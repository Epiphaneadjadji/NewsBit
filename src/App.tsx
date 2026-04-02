/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Header from './components/Header';
import NewsFeed from './components/NewsFeed';
import NotificationManager from './components/NotificationManager';

export default function App() {
  const [locations, setLocations] = useState<string[]>(['Africa']);
  const [categories, setCategories] = useState<string[]>(['Politics', 'Technology', 'Sports', 'Culture', 'Science', 'Environment', 'Business', 'Religion', 'Health', 'Education']);
  const [userHabits, setUserHabits] = useState<Record<string, number>>({});

  useEffect(() => {
    // Load user habits from localStorage
    const savedHabits = localStorage.getItem('userHabits');
    if (savedHabits) {
      setUserHabits(JSON.parse(savedHabits));
    }

    // Auto-detect location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In a real app, use a reverse geocoding service here
          // For now, just set a placeholder based on coordinates
          console.log('Location detected:', position.coords.latitude, position.coords.longitude);
          // setLocations(['Detected Location']);
        },
        (error) => {
          console.error('Error detecting location:', error);
        }
      );
    }
  }, []);

  const updateHabit = (category: string) => {
    const newHabits = { ...userHabits, [category]: (userHabits[category] || 0) + 1 };
    setUserHabits(newHabits);
    localStorage.setItem('userHabits', JSON.stringify(newHabits));
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 bg-[var(--color-ocean-bg)] text-[var(--color-ocean-text)]">
      <Header locations={locations} setLocations={setLocations} />
      <NotificationManager />
      <main className="max-w-7xl mx-auto">
        <NewsFeed 
          locations={locations} 
          categories={categories}
          userHabits={userHabits}
          updateHabit={updateHabit}
        />
      </main>
    </div>
  );
}
