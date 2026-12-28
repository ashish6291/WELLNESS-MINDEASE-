import React, { useEffect, useState } from 'react';
import { ScreenType } from '../types';

interface SplashProps {
  onComplete: () => void;
}

export const Splash: React.FC<SplashProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 300);
          return 100;
        }
        return prev + 5;
      });
    }, 80);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-[#0f131d] flex flex-col items-center justify-between py-16 px-8 text-slate-100 max-w-md mx-auto overflow-hidden">
      {/* Soft floating background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

      {/* Spacer */}
      <div />

      {/* Main Brand Container */}
      <div className="flex flex-col items-center text-center z-10 animate-fade-in">
        <div className="w-28 h-28 mb-8 rounded-2xl bg-[#1c1f2a] border border-white/10 flex items-center justify-center p-4 shadow-2xl shadow-emerald-500/10 relative group">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-[#10b981]/20 via-transparent to-[#4cd7f6]/20 opacity-50" />
          <svg className="w-16 h-16 text-[#4edea3]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4 21l3.39-1.03C8.93 20.26 10.88 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 3" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold tracking-[0.25em] text-slate-100 uppercase mb-3 font-serif">
          MINDEASE
        </h1>
        <p className="text-sm font-medium text-slate-400 tracking-wider">
          Calm Mind. Better You.
        </p>
      </div>

      {/* Loading Progress Bar */}
      <div className="w-full max-w-xs z-10 flex flex-col items-center gap-3">
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden p-0.5">
          <div
            className="h-full bg-gradient-to-r from-[#10b981] via-[#4edea3] to-[#4cd7f6] rounded-full transition-all duration-150 shadow-[0_0_12px_#4edea3]"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-[11px] font-semibold text-slate-400 tracking-[0.2em] uppercase">
          PREPARING YOUR SANCTUARY...
        </p>
      </div>
    </div>
  );
};
