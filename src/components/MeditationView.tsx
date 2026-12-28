import React, { useState } from 'react';
import { Search, Mic, Play, Flame, Users, Sparkles, Moon, Radio } from 'lucide-react';
import { WellnessSession, ScreenType } from '../types';
import { INITIAL_SESSIONS, INITIAL_EXERCISES } from '../data/initialData';

interface MeditationViewProps {
  onOpenSession: (session: WellnessSession) => void;
  onNavigate: (screen: ScreenType) => void;
}

export const MeditationView: React.FC<MeditationViewProps> = ({
  onOpenSession,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', 'Yoga', 'Stretching', 'Cardio', 'Deep Sleep', 'Breathing'];

  const liveSession: WellnessSession = {
    id: 'session-live-1',
    title: 'Morning Vinyasa Flow',
    category: 'meditation',
    duration_mins: 30,
    image_url: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
    instructor: 'Sarah Chen',
    description: 'Join 842 practitioners worldwide for a live restorative yoga sequence focusing on heart opening and conscious breath.',
    is_live: true,
    participants_count: 842,
  };

  return (
    <div className="pb-24 pt-4 px-5 text-slate-100 max-w-md mx-auto space-y-6">
      {/* Search Input with Mic Icon */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Find a workout, instructor, or guidance"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#171b26] border border-white/10 rounded-2xl py-3 pl-10 pr-10 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3] transition-colors"
        />
        <button className="absolute right-3.5 top-3.5 text-slate-400 hover:text-[#4edea3]">
          <Mic className="w-4 h-4" />
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 active:scale-95 ${
              activeCategory === cat
                ? 'bg-[#10b981] text-[#003824] shadow-md shadow-[#10b981]/20'
                : 'bg-[#171b26] border border-white/5 text-slate-300 hover:bg-[#1c2232]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Live Sessions Card */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Live Sessions
        </h3>

        <div
          onClick={() => onOpenSession(liveSession)}
          className="relative rounded-3xl overflow-hidden h-60 border border-white/10 shadow-2xl group cursor-pointer active:scale-98 transition-transform"
        >
          <img
            src={liveSession.image_url}
            alt={liveSession.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f131d] via-[#0f131d]/40 to-transparent" />

          {/* Top Badges */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/80 text-red-100 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md animate-pulse">
              <Radio className="w-3 h-3" /> LIVE NOW
            </span>

            <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-black/50 text-slate-200 text-xs font-medium backdrop-blur-md">
              <Users className="w-3.5 h-3.5 text-[#4edea3]" /> {liveSession.participants_count} joining
            </span>
          </div>

          {/* Play Icon */}
          <div className="absolute top-4 right-4">
            <div className="w-10 h-10 rounded-full bg-[#10b981]/80 text-[#003824] flex items-center justify-center backdrop-blur-md shadow-lg group-hover:scale-110 transition-transform">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </div>

          {/* Bottom Info */}
          <div className="absolute bottom-4 left-4 right-4 z-10">
            <h4 className="text-xl font-bold text-white">
              {liveSession.title}
            </h4>
            <div className="flex items-center gap-2 mt-1">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
                alt={liveSession.instructor}
                className="w-5 h-5 rounded-full object-cover"
              />
              <span className="text-xs text-slate-300">
                with {liveSession.instructor}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Workouts */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Featured Workouts
          </h3>
          <button
            onClick={() => onNavigate('exercise')}
            className="text-xs text-[#4edea3] font-semibold hover:underline"
          >
            View all
          </button>
        </div>

        <div className="space-y-3">
          {/* Sunrise Flow */}
          <div
            onClick={() =>
              onOpenSession({
                id: 'ex-2',
                title: 'Sunrise Flow',
                category: 'meditation',
                duration_mins: 20,
                image_url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800',
                instructor: 'Dev Patel',
              })
            }
            className="p-3.5 rounded-2xl bg-[#171b26] border border-white/5 flex items-center gap-3 cursor-pointer active:scale-98 transition-all hover:bg-[#1c2232]"
          >
            <div className="relative w-24 h-20 rounded-xl overflow-hidden shrink-0">
              <img
                src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=400"
                alt="Sunrise Flow"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="w-7 h-7 rounded-full bg-[#10b981] text-[#003824] flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </div>
              </div>
              <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/60 text-[9px] text-white font-mono">
                20:00
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-slate-100 truncate">
                Sunrise Flow
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Yoga • Intermediate
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-[#4edea3] text-[10px] font-semibold flex items-center gap-1">
                  <Flame className="w-3 h-3" /> 150 kcal
                </span>
                <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 text-[10px] font-semibold">
                  Medium
                </span>
              </div>
            </div>
          </div>

          {/* Core Awakening */}
          <div
            onClick={() =>
              onOpenSession({
                id: 'ex-3',
                title: 'Core Awakening',
                category: 'meditation',
                duration_mins: 15,
                image_url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&q=80&w=800',
                instructor: 'Ananya Roy',
              })
            }
            className="p-3.5 rounded-2xl bg-[#171b26] border border-white/5 flex items-center gap-3 cursor-pointer active:scale-98 transition-all hover:bg-[#1c2232]"
          >
            <div className="relative w-24 h-20 rounded-xl overflow-hidden shrink-0">
              <img
                src="https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&q=80&w=400"
                alt="Core Awakening"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="w-7 h-7 rounded-full bg-[#10b981] text-[#003824] flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </div>
              </div>
              <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/60 text-[9px] text-white font-mono">
                15:00
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-slate-100 truncate">
                Core Awakening
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Pilates • Beginner
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-[#4edea3] text-[10px] font-semibold flex items-center gap-1">
                  <Flame className="w-3 h-3" /> 120 kcal
                </span>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 text-[10px] font-semibold">
                  Low
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
