import React, { useState } from 'react';
import { Search, Play, Dumbbell, TreePine, ShoppingBag, Sparkles, Compass } from 'lucide-react';
import { ScreenType, WellnessSession } from '../types';
import { INITIAL_SESSIONS } from '../data/initialData';

interface ExploreViewProps {
  onNavigate: (screen: ScreenType) => void;
  onOpenSession: (session: WellnessSession) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  onNavigate,
  onOpenSession,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', 'Meditation', 'Breathing', 'Focus', 'Sleep', 'Nature'];

  const filteredSessions = INITIAL_SESSIONS.filter((session) => {
    const matchesCategory =
      activeCategory === 'All' ||
      session.category.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch =
      session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.instructor?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const featuredSession = INITIAL_SESSIONS[4] || INITIAL_SESSIONS[0];

  return (
    <div className="pb-24 pt-4 px-5 text-slate-100 max-w-md mx-auto space-y-6">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search meditation, nature, workouts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#171b26] border border-white/10 rounded-2xl py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3] transition-colors"
        />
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

      {/* Today's Focus Featured Card */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          TODAY'S FOCUS
        </h3>

        <div
          onClick={() => onOpenSession(featuredSession)}
          className="relative rounded-3xl overflow-hidden h-52 border border-white/10 shadow-2xl group cursor-pointer active:scale-98 transition-transform"
        >
          <img
            src={featuredSession.image_url}
            alt={featuredSession.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f131d] via-[#0f131d]/50 to-transparent" />

          {/* Top Leaf Icon */}
          <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-emerald-500/20 text-[#4edea3] flex items-center justify-center backdrop-blur-md">
            <TreePine className="w-4 h-4" />
          </div>

          {/* Play Button */}
          <div className="absolute bottom-6 right-6">
            <div className="w-12 h-12 rounded-full bg-[#10b981] text-[#003824] flex items-center justify-center shadow-lg shadow-[#10b981]/50 group-hover:scale-110 transition-transform">
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </div>
          </div>

          {/* Content overlay */}
          <div className="absolute bottom-4 left-4 right-20 z-10">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#4edea3]">
              FEATURED SESSION
            </span>
            <h4 className="text-xl font-bold text-white mt-0.5">
              {featuredSession.title}
            </h4>
            <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">
              ⏱ {featuredSession.duration_mins} min meditation
            </p>
          </div>
        </div>
      </div>

      {/* Featured MindTravel Ecosystem Banner */}
      <div
        onClick={() => onNavigate('mindtravel')}
        className="relative rounded-3xl overflow-hidden p-5 bg-gradient-to-r from-purple-900/60 via-[#1a1c38] to-[#0f1322] border border-purple-500/30 cursor-pointer group active:scale-98 transition-transform shadow-xl"
      >
        <div className="flex items-center justify-between relative z-10">
          <div className="space-y-1.5 max-w-[70%]">
            <span className="text-[10px] font-bold uppercase tracking-widest text-purple-300 bg-purple-500/20 px-2.5 py-0.5 rounded-full border border-purple-500/30">
              MINDTRAVEL ECOSYSTEM
            </span>
            <h4 className="text-lg font-bold text-slate-100">Plan Smarter. Travel Better.</h4>
            <p className="text-xs text-slate-300">
              Wellness route planning, budget discovery, and verified transport partner quote matching.
            </p>
          </div>

          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white flex items-center justify-center shadow-lg shadow-purple-600/30 group-hover:scale-110 transition-transform">
            <Compass className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Discover Grid (4 Tiles) */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          DISCOVER
        </h3>

        <div className="grid grid-cols-2 gap-3">
          {/* Exercise */}
          <div
            onClick={() => onNavigate('exercise')}
            className="relative rounded-2xl overflow-hidden h-28 border border-white/10 group cursor-pointer active:scale-98 transition-transform"
          >
            <img
              src="https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=400"
              alt="Exercise"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f131d] via-[#0f131d]/40 to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-[#4edea3]" />
              <span className="text-sm font-bold text-white">Exercise</span>
            </div>
          </div>

          {/* Nature */}
          <div
            onClick={() => onNavigate('nature')}
            className="relative rounded-2xl overflow-hidden h-28 border border-white/10 group cursor-pointer active:scale-98 transition-transform"
          >
            <img
              src="https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&q=80&w=400"
              alt="Nature"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f131d] via-[#0f131d]/40 to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <TreePine className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-bold text-white">Nature</span>
            </div>
          </div>

          {/* Shop */}
          <div
            onClick={() => onNavigate('shop')}
            className="relative rounded-2xl overflow-hidden h-28 border border-white/10 group cursor-pointer active:scale-98 transition-transform"
          >
            <img
              src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400"
              alt="Shop"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f131d] via-[#0f131d]/40 to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold text-white">Shop</span>
            </div>
          </div>

          {/* Motivation / Reels */}
          <div
            onClick={() => onNavigate('reels')}
            className="relative rounded-2xl overflow-hidden h-28 border border-white/10 group cursor-pointer active:scale-98 transition-transform"
          >
            <img
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=400"
              alt="Motivation"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f131d] via-[#0f131d]/40 to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-bold text-white">Motivation</span>
            </div>
          </div>
        </div>
      </div>

      {/* Meditation & Breathing Session List */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Meditation & Breathing
          </h3>
          <button
            onClick={() => onNavigate('meditation')}
            className="text-xs text-[#4edea3] font-semibold hover:underline"
          >
            See All
          </button>
        </div>

        <div className="space-y-3">
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              onClick={() => onOpenSession(session)}
              className="p-3 rounded-2xl bg-[#171b26] hover:bg-[#1c2232] border border-white/5 flex items-center justify-between cursor-pointer active:scale-98 transition-all"
            >
              <div className="flex items-center gap-3">
                <img
                  src={session.image_url}
                  alt={session.title}
                  className="w-14 h-14 rounded-xl object-cover"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-100">
                    {session.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {session.duration_mins} min •{' '}
                    <span className="capitalize">{session.category}</span>
                  </p>
                </div>
              </div>

              <div className="w-9 h-9 rounded-full bg-white/5 hover:bg-[#10b981] hover:text-[#003824] text-slate-300 flex items-center justify-center transition-colors">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
