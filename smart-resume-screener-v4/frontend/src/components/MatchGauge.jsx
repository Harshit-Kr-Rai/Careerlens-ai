import React, { useEffect, useState } from 'react';

export default function MatchGauge({ score = 0 }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 120);
    return () => clearTimeout(timer);
  }, [score]);

  const offset = circumference - (animatedScore / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-48 h-48 mx-auto">
      <svg className="w-48 h-48 -rotate-90 drop-shadow-[0_0_16px_rgba(225,29,72,0.5)]" viewBox="0 0 160 160">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="#1f1f23"
          strokeWidth="13"
        />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="#e11d48"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="gauge-circle"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-bold text-white tracking-wider">
          {Math.round(animatedScore)}%
        </span>
        <span className="text-[11px] font-bold text-rose-400 uppercase tracking-[0.2em] mt-1">
          Match Index
        </span>
      </div>
    </div>
  );
}
