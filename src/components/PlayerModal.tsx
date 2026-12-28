import React, { useState, useEffect } from 'react';
import { X, Play, Pause, RotateCcw, Volume2, Sparkles, Heart } from 'lucide-react';
import { WellnessSession } from '../types';
import { logSessionCompletion } from '../lib/supabase';

interface PlayerModalProps {
  session: WellnessSession | null;
  onClose: () => void;
}

export const PlayerModal: React.FC<PlayerModalProps> = ({ session, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(15);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    if (session) {
      logSessionCompletion(session);
    }
  }, [session]);

  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setProgress((prev) => (prev >= 100 ? 0 : prev + 1));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  if (!session) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex flex-col justify-between p-6 max-w-md mx-auto text-slate-100 animate-fade-in">
      {/* Top Header */}
      <div className="flex items-center justify-between z-10">
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300"
        >
          <X className="w-5 h-5" />
        </button>

        <span className="text-xs font-bold uppercase tracking-widest text-[#4edea3]">
          {session.category}
        </span>

        <button
          onClick={() => setIsLiked(!isLiked)}
          className={`p-2 rounded-full transition-colors ${
            isLiked ? 'text-red-400 bg-red-500/10' : 'text-slate-300 bg-white/10'
          }`}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Main Cover Art & Ambient Pulse */}
      <div className="my-auto text-center space-y-6 z-10">
        <div className="relative w-64 h-64 mx-auto rounded-3xl overflow-hidden shadow-2xl border border-white/10">
          <img
            src={session.image_url}
            alt={session.title}
            className="w-full h-full object-cover"
          />
          {isPlaying && (
            <div className="absolute inset-0 bg-[#10b981]/10 backdrop-blur-[2px] animate-pulse pointer-events-none" />
          )}
        </div>

        <div>
          <h2 className="text-2xl font-bold font-serif text-white">{session.title}</h2>
          <p className="text-xs text-slate-400 mt-1">
            Guided by {session.instructor || 'MindEase Sanctuary'}
          </p>
        </div>
      </div>

      {/* Timeline Controls */}
      <div className="space-y-4 z-10">
        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden cursor-pointer">
            <div
              className="h-full bg-gradient-to-r from-[#10b981] to-[#4cd7f6] rounded-full transition-all duration-300 shadow-[0_0_8px_#4edea3]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>02:15</span>
            <span>{session.duration_mins}:00</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-center gap-6 py-2">
          <button
            onClick={() => setProgress(Math.max(0, progress - 10))}
            className="p-3 text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-6 h-6" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-16 h-16 rounded-full bg-[#10b981] text-[#003824] flex items-center justify-center shadow-xl shadow-[#10b981]/40 hover:scale-105 active:scale-95 transition-transform"
          >
            {isPlaying ? (
              <Pause className="w-8 h-8 fill-current" />
            ) : (
              <Play className="w-8 h-8 fill-current ml-1" />
            )}
          </button>

          <button
            onClick={() => setProgress(Math.min(100, progress + 10))}
            className="p-3 text-slate-400 hover:text-white transition-colors transform rotate-180"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
