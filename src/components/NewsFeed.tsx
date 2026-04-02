import React, { useEffect, useState } from 'react';
import NewsCard from './NewsCard';
import { GoogleGenAI } from "@google/genai";

interface NewsItem {
  title: string;
  summary: string;
  category: string;
  location: string;
  sourceUrl: string;
  timestamp: string;
  sourceType: 'state-owned' | 'private mainstream' | 'independent';
  credibilityScore: number;
  language: string;
}

export default function NewsFeed({ locations, categories, userHabits, updateHabit }: { locations: string[], categories: string[], userHabits: Record<string, number>, updateHabit: (category: string) => void }) {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(categories);
  const [selectedForComparison, setSelectedForComparison] = useState<NewsItem[]>([]);
  const [comparison, setComparison] = useState<string | null>(null);
  const [comparing, setComparing] = useState(false);

  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  const languages = ['English', 'French', 'Spanish', 'Portuguese'];

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
    updateHabit(cat);
  };

  const toggleSelection = (item: NewsItem) => {
    setSelectedForComparison(prev =>
      prev.find(i => i.sourceUrl === item.sourceUrl)
        ? prev.filter(i => i.sourceUrl !== item.sourceUrl)
        : [...prev, item]
    );
  };

  const compareStories = async () => {
    if (selectedForComparison.length < 2) return;
    setComparing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const prompt = `Compare these news stories and highlight key differences, similarities, and potential biases:
      ${JSON.stringify(selectedForComparison.map(i => ({ title: i.title, summary: i.summary, sourceType: i.sourceType })))}
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: "You are a critical news analyst. Provide a concise, objective comparison of the provided stories.",
        },
      });
      setComparison(response.text || 'No comparison available.');
    } catch (error) {
      console.error('Failed to compare', error);
    } finally {
      setComparing(false);
    }
  };

  useEffect(() => {
    async function fetchNews() {
      setLoading(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
        const prompt = `Fetch and summarize real, current news for locations: ${locations.join(', ')} in categories: ${selectedCategories.join(', ')}.
        The user's interest habits are: ${JSON.stringify(userHabits)}. Please prioritize news categories that the user shows interest in.
        Return the result in ${selectedLanguage} as a JSON array of objects with: title, summary, category, location, sourceUrl, timestamp, sourceType (state-owned, private mainstream, independent), credibilityScore (1-10), and language (the language of the article).
        Use web search to find current news.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.1-pro-preview",
          contents: prompt,
          config: {
            systemInstruction: "You are a concise news summarizer. Return a JSON array of news items. Limit each summary to 2 sentences. Return at most 5 items total. Ensure the output is valid JSON.",
            tools: [{ googleSearch: {} }],
            responseMimeType: "application/json",
          },
        });
        
        const sortedNews = JSON.parse(response.text || '[]').sort((a: NewsItem, b: NewsItem) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        setNews(sortedNews);
      } catch (error) {
        console.error('Failed to fetch news', error instanceof Error ? error.message : error);
      } finally {
        setLoading(false);
      }
    }
    fetchNews();
  }, [locations, selectedCategories, selectedLanguage]);

  if (loading) return <div className="text-center py-20 text-stone-400 font-mono">Fetching latest intelligence...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 justify-end">
        <select 
          value={selectedLanguage}
          onChange={(e) => setSelectedLanguage(e.target.value)}
          className="bg-[var(--color-ocean-card)] text-stone-200 p-2 rounded"
        >
          {languages.map(lang => <option key={lang} value={lang}>{lang}</option>)}
        </select>
        <select 
          onChange={(e) => toggleCategory(e.target.value)}
          className="bg-[var(--color-ocean-card)] text-stone-200 p-2 rounded"
        >
          <option value="">Select Category</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          {selectedCategories.map(cat => (
            <span key={cat} className="bg-stone-700 px-2 py-1 rounded flex items-center gap-1">
              {cat}
              <button onClick={() => toggleCategory(cat)} className="text-red-400">x</button>
            </span>
          ))}
        </div>
      </div>
      
      {selectedForComparison.length >= 2 && (
        <div className="bg-[var(--color-ocean-card)] p-6 rounded-lg flex items-center justify-between">
          <span className="text-stone-200 font-mono">Selected {selectedForComparison.length} stories</span>
          <button 
            onClick={compareStories}
            disabled={comparing}
            className="bg-amber-500 text-black px-6 py-3 rounded font-mono font-bold hover:bg-amber-400"
          >
            {comparing ? 'Analyzing...' : 'Compare Selected'}
          </button>
        </div>
      )}

      {comparison && (
        <div className="bg-[var(--color-ocean-card)] p-6 rounded-lg border border-amber-500/50">
          <h3 className="font-serif text-xl font-bold text-amber-500 mb-4">Comparison Analysis</h3>
          <p className="text-stone-200 font-sans whitespace-pre-line">{comparison}</p>
          <button onClick={() => setComparison(null)} className="mt-4 text-stone-400 underline font-mono text-sm">Close Analysis</button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {news.map((item, index) => (
          <NewsCard 
            key={index} 
            item={item} 
            isSelected={!!selectedForComparison.find(i => i.sourceUrl === item.sourceUrl)}
            onToggleSelection={() => toggleSelection(item)}
          />
        ))}
      </div>
    </div>
  );
}
