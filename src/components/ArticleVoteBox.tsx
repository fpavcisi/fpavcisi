'use client';

import { useEffect, useState } from 'react';
import { MessageSquare, Send, ThumbsUp } from 'lucide-react';
import { fetchAbacusValue, hitAbacusKey } from '@/components/VisitorTracker';

interface ArticleVoteBoxProps {
  slug: string;
}

export function ArticleVoteBox({ slug }: ArticleVoteBoxProps) {
  const key = `like-${slug.slice(0, 40)}`;
  const [likes, setLikes] = useState<number | null>(null);
  const [voted, setVoted] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(`fp_voted_${key}`) === '1') {
        setVoted(true);
      }
    } catch {
      // ignore
    }
    fetchAbacusValue(key).then((val) => setLikes(val));
  }, [key]);

  const handleVote = () => {
    if (voted) return;
    setVoted(true);
    setLikes((prev) => (prev ?? 0) + 1);
    try {
      localStorage.setItem(`fp_voted_${key}`, '1');
    } catch {
      // ignore
    }
    hitAbacusKey(key);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleVote}
          disabled={voted}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all ${
            voted
              ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
          }`}
        >
          <ThumbsUp className="h-4 w-4" />
          <span>{voted ? 'Faydalı Buldunuz' : 'Faydalı Buldum'}</span>
          <span className="rounded-md bg-slate-950/30 px-1.5 py-0.5 tabular-nums">
            {likes === null ? '...' : likes}
          </span>
        </button>

        <span className="text-xs text-slate-400 hidden sm:inline">
          Bu yorumu faydalı bulduysan oy vererek öne çıkar.
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <a
          href="https://t.me/fpavcisi"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50 hover:text-emerald-400"
        >
          <Send className="h-3.5 w-3.5 text-emerald-400" />
          Telegram&apos;da Tartış
        </a>
        <a
          href="/iletisim/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-500/50 hover:text-sky-400"
        >
          <MessageSquare className="h-3.5 w-3.5 text-sky-400" />
          Konu Öner
        </a>
      </div>
    </div>
  );
}
