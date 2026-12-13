import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 no-print animate-toast-in">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-bold tracking-wide ${
          isError
            ? 'bg-rose-950 text-rose-100 border-rose-500/60'
            : 'bg-zinc-950 text-zinc-100 border-rose-500/50 glow-red'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-rose-500 shrink-0" />
        )}
        <span>{toast.message}</span>
        <button onClick={onClose} className="opacity-70 hover:opacity-100 ml-1">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
