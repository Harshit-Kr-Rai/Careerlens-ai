import React from 'react';
import { Copy, Check, ArrowRight } from 'lucide-react';

function highlightAddedWords(original, improved) {
  const origWords = new Set(
    original
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
  );
  return improved.split(' ').map((word, i) => {
    const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
    const isNew = clean.length > 2 && !origWords.has(clean);
    return (
      <span
        key={i}
        className={
          isNew
            ? 'bg-rose-500/20 text-rose-200 border border-rose-500/35 px-1 rounded font-bold'
            : ''
        }
      >
        {word}{' '}
      </span>
    );
  });
}

export default function BulletDiffCard({ bullet, isCopied, onCopy }) {
  return (
    <div className="rounded-xl border border-zinc-800 hover:border-rose-500/40 overflow-hidden bg-zinc-950/80 transition-colors">
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-800">
        <div className="p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500 mb-1.5">
            Before (Original)
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed line-through decoration-rose-500/50">
            {bullet.original}
          </p>
        </div>
        <div className="p-4 bg-black/50">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose-400 flex items-center gap-1">
              <ArrowRight className="w-3 h-3" /> After (AI Strengthened)
            </p>
            <button
              onClick={onCopy}
              className="no-print p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-rose-500 text-zinc-300 hover:text-rose-400 transition"
              title="Copy improved bullet"
            >
              {isCopied ? (
                <Check className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <p className="text-sm text-zinc-100 leading-relaxed">
            {highlightAddedWords(bullet.original, bullet.improved)}
          </p>
        </div>
      </div>
      <div className="px-4 py-2 bg-rose-950/30 border-t border-zinc-800 text-xs text-rose-300 tracking-wide">
        WHY IT WORKS: {bullet.reason}
      </div>
    </div>
  );
}
