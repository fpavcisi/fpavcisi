'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Clock, MessageSquareText, Sparkles } from 'lucide-react';
import { NewsArticle } from '@/lib/articles';

interface NewsFeedProps {
  articles: NewsArticle[];
}

export function NewsFeed({ articles }: NewsFeedProps) {
  const [selectedTag, setSelectedTag] = useState('Tümü');

  const tags = useMemo(() => {
    const set = new Set(articles.map((a) => a.tag));
    return ['Tümü', ...Array.from(set)];
  }, [articles]);

  const filtered = useMemo(() => {
    if (selectedTag === 'Tümü') return articles;
    return articles.filter((a) => a.tag === selectedTag);
  }, [articles, selectedTag]);

  return (
    <div className="space-y-6">
      {/* Forum-style Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => {
          const active = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                active
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-emerald-500/40 hover:text-white'
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Forum / Article Feed List */}
      <div className="space-y-4">
        {filtered.map((article) => (
          <Link
            key={article.slug}
            href={`/haberler/${article.slug}/`}
            className="group block rounded-2xl border border-slate-800/90 bg-slate-900/65 p-5 sm:p-6 transition-all hover:border-emerald-500/50 hover:bg-slate-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-0.5 font-bold text-emerald-400">
                  {article.tag}
                </span>
                <span className="text-slate-400">{article.author}</span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">{article.publishedAt}</span>
              </div>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Clock className="h-3 w-3" />
                {article.readMinutes} dk
              </span>
            </div>

            <h2 className="mt-3 text-lg sm:text-xl font-extrabold text-white leading-snug group-hover:text-emerald-400 transition-colors">
              {article.title}
            </h2>

            <p className="mt-2 text-xs sm:text-sm text-slate-400 leading-relaxed">
              {article.summary}
            </p>

            {/* Editor Commentary Preview */}
            <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2.5 text-xs text-emerald-200/90 flex items-start gap-2">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span className="line-clamp-2">
                <strong>F/P Avcısı Yorumu:</strong> {article.editorVerdict}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs font-bold text-emerald-400">
              <span className="inline-flex items-center gap-1.5 text-slate-400 font-medium">
                <MessageSquareText className="h-3.5 w-3.5 text-emerald-400" />
                Detaylı analiz &amp; canlı fiyatlar
              </span>
              <span className="inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                Okumaya Devam Et
                <ChevronRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
