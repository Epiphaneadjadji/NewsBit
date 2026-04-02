import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Share2, Check } from 'lucide-react';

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

export default function NewsCard({ item, isSelected, onToggleSelection }: { item: NewsItem, isSelected: boolean, onToggleSelection: () => void }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(item.sourceUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const categoryColors: Record<string, string> = {
    Politics: 'bg-red-400',
    Economy: 'bg-emerald-400',
    Technology: 'bg-cyan-400',
    Health: 'bg-purple-400',
    Agriculture: 'bg-amber-400',
    Culture: 'bg-pink-400',
    Sports: 'bg-orange-400',
    Environment: 'bg-green-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-[var(--color-ocean-card)] p-6 rounded-lg shadow-lg border-l-4 ${isSelected ? 'border-amber-500' : 'border-[var(--color-ocean-muted)]'} hover:border-[var(--color-ocean-text)] transition-colors`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`w-12 h-1 rounded-full ${categoryColors[item.category] || 'bg-stone-500'}`} />
        <input 
          type="checkbox" 
          checked={isSelected} 
          onChange={onToggleSelection}
          className="accent-amber-500 w-8 h-8 cursor-pointer"
        />
      </div>
      <h2 className="font-serif text-2xl font-bold mb-2 text-[var(--color-ocean-text)]">{item.title}</h2>
      <div className="font-mono text-xs text-[var(--color-ocean-muted)] mb-2 uppercase tracking-wider">
        {item.location} • {item.category} • Published: {new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </div>
      <div className="font-mono text-xs text-[var(--color-ocean-muted)] mb-4 uppercase tracking-wider flex gap-2 flex-wrap">
        <span className="bg-[var(--color-ocean-bg)] px-3 py-2 rounded">{item.sourceType}</span>
        <span className="bg-[var(--color-ocean-bg)] px-3 py-2 rounded">Credibility: {item.credibilityScore}/10</span>
        <span className="bg-[var(--color-ocean-bg)] px-3 py-2 rounded">{item.language}</span>
      </div>
      <p className="text-[var(--color-ocean-text)]/80 mb-4 font-sans">{item.summary}</p>
      <div className="flex items-center gap-4">
        <a
          href={item.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center text-[var(--color-ocean-text)] hover:text-[var(--color-ocean-muted)] font-mono text-sm underline underline-offset-4 p-2"
        >
          Read Full Story <ExternalLink className="ml-1 w-5 h-5" />
        </a>
        <button
          onClick={handleShare}
          className={`inline-flex items-center font-mono text-sm transition-colors p-2 ${copied ? 'text-green-400' : 'text-[var(--color-ocean-muted)] hover:text-[var(--color-ocean-text)]'}`}
          title="Share article"
        >
          {copied ? <Check className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
          <span className="ml-1">{copied ? 'Copied!' : 'Share'}</span>
        </button>
      </div>
    </motion.div>
  );
}
