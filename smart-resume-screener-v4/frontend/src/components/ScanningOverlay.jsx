import React, { useEffect, useState } from 'react';
import { Sparkles, FileSearch, BrainCircuit, CheckCircle2 } from 'lucide-react';

const STEPS = [
  'Extracting text & structure from PDF...',
  'Scanning domain keywords & skill graph...',
  'Computing TF-IDF & semantic similarity...',
  'Synthesizing diff rewrites & interview intel...'
];

export default function ScanningOverlay({ isOpen }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setStep(0);
      return;
    }
    const interval = setInterval(() => {
      setStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 850);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-950 border border-rose-500/40 rounded-2xl p-8 max-w-md w-full shadow-[0_0_60px_rgba(225,29,72,0.28)] text-white">
        <div className="relative h-48 rounded-xl bg-black border border-rose-500/30 overflow-hidden mb-6 flex items-center justify-center">
          <div className="absolute inset-x-0 top-0 h-1 bg-rose-500 shadow-[0_0_24px_rgba(225,29,72,1)] animate-scan-line" />
          <div className="relative flex items-center justify-center">
            <div className="absolute w-32 h-32 rounded-full border border-rose-500/30 border-t-rose-500 animate-radar-spin" />
            <div className="absolute w-24 h-24 rounded-full bg-rose-600/25 animate-pulse-ring" />
            <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/50">
              <BrainCircuit className="w-10 h-10 text-rose-400" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-rose-400 text-sm font-bold tracking-[0.15em] uppercase mb-4">
          <Sparkles className="w-4 h-4" />
          Noir AI Scanner Active
        </div>

        <div className="space-y-2.5">
          {STEPS.map((label, idx) => (
            <div
              key={label}
              className={`flex items-center gap-2.5 text-sm transition-all duration-300 ${
                idx <= step ? 'text-white opacity-100' : 'text-zinc-600 opacity-50'
              }`}
            >
              {idx < step ? (
                <CheckCircle2 className="w-4 h-4 text-rose-500 shrink-0" />
              ) : (
                <FileSearch className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
