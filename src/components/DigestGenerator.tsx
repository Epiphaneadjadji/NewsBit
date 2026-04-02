import React, { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { GoogleGenAI } from "@google/genai";

export default function DigestGenerator() {
  const [generating, setGenerating] = useState(false);

  const generateDigest = async () => {
    if (!auth.currentUser) return;
    setGenerating(true);
    try {
      // 1. Fetch news
      const newsResponse = await fetch('/api/news');
      const newsData = await newsResponse.json();
      const articles = newsData.articles.slice(0, 5).map((a: any) => a.title).join('\n');

      // 2. Summarize with Gemini
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Summarize these news headlines into a concise daily digest:\n${articles}`,
      });
      const summary = response.text || "No summary available.";

      // 3. Save to Firestore
      const digestId = `${auth.currentUser.uid}_${new Date().toISOString().split('T')[0]}`;
      await setDoc(doc(db, 'digests', digestId), {
        userId: auth.currentUser.uid,
        date: new Date().toISOString().split('T')[0],
        content: summary
      });
      alert('Digest generated successfully!');
    } catch (error) {
      console.error('Error generating digest', error);
      alert('Failed to generate digest.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <button 
      onClick={generateDigest} 
      disabled={generating}
      className="bg-amber-500 text-stone-900 px-4 py-2 rounded-lg font-bold hover:bg-amber-600 disabled:opacity-50"
    >
      {generating ? 'Generating...' : 'Generate Daily Digest'}
    </button>
  );
}
