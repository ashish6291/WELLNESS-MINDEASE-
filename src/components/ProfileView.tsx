import React, { useState, useEffect } from 'react';
import { User, LogOut, Flame, Sprout, ShieldCheck, Trophy, Sparkles, Settings, Users } from 'lucide-react';
import { UserProfile, ScreenType, Achievement } from '../types';
import { INITIAL_ACHIEVEMENTS } from '../data/initialData';
import { supabase, fetchAchievements } from '../lib/supabase';

interface ProfileViewProps {
  profile?: UserProfile | null;
  onLogout: () => void;
  onNavigate: (screen: ScreenType) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onLogout,
  onNavigate,
}) => {
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);

  useEffect(() => {
    async function loadAchievements() {
      const data = await fetchAchievements();
      setAchievements(data);
    }
    loadAchievements();
  }, []);

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    onLogout();
  };

  return (
    <div className="pb-24 pt-4 px-5 text-slate-100 max-w-md mx-auto space-y-6">
      {/* Profile Card */}
      <div className="p-5 rounded-3xl bg-[#171b26] border border-white/5 flex items-center gap-4 shadow-xl relative overflow-hidden">
        <div className="relative w-16 h-16 rounded-full overflow-hidden ring-2 ring-[#4edea3]/40">
          <img
            src={profile?.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'}
            alt="User avatar"
            className="w-full h-full object-cover"
          />
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">
            {profile?.full_name || 'Ashish Sharma'}
          </h2>
          <p className="text-xs text-slate-400">
            {profile?.email || 'ashish.sharma@mindease.app'}
          </p>
          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-[#4edea3] text-[10px] font-semibold border border-emerald-500/20">
            Sanctuary Member
          </span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="p-3 rounded-2xl bg-[#171b26] border border-white/5">
          <div className="text-base font-bold text-white flex items-center justify-center gap-1">
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
            <span>{profile?.streak_days || 7}d</span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Streak</span>
        </div>

        <div className="p-3 rounded-2xl bg-[#171b26] border border-white/5">
          <div className="text-base font-bold text-white flex items-center justify-center gap-1">
            <Sprout className="w-4 h-4 text-[#4edea3]" />
            <span>{profile?.plants_grown || 12}</span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Plants</span>
        </div>

        <div className="p-3 rounded-2xl bg-[#171b26] border border-white/5">
          <div className="text-base font-bold text-white flex items-center justify-center gap-1">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>{profile?.total_focus_hours || 148}h</span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Focus</span>
        </div>
      </div>

      {/* Mind Garden Growth Stage */}
      <div className="p-5 rounded-3xl bg-[#171b26] border border-white/5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-200">
            Mind Garden Stage
          </h3>
          <span className="text-xs font-bold text-[#4edea3]">
            {profile?.mind_garden_stage || 'Flourishing'}
          </span>
        </div>

        {/* Growth Stage Meter */}
        <div className="relative pt-2">
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#10b981] via-[#4edea3] to-[#4cd7f6] w-[85%] rounded-full shadow-[0_0_8px_#4edea3]" />
          </div>

          <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-2">
            <span>Seed</span>
            <span>Sprout</span>
            <span>Grow</span>
            <span>Bloom</span>
            <span className="text-[#4edea3]">Flourish</span>
          </div>
        </div>
      </div>

      {/* Achievements Badges */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Achievements & Badges
        </h3>

        <div className="grid grid-cols-2 gap-3">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-3.5 rounded-2xl border transition-all ${
                ach.unlocked
                  ? 'bg-[#171b26] border-emerald-500/20 text-white'
                  : 'bg-[#171b26]/50 border-white/5 text-slate-500 opacity-60'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Trophy
                  className={`w-4 h-4 ${
                    ach.unlocked ? 'text-[#4edea3]' : 'text-slate-500'
                  }`}
                />
                <h4 className="text-xs font-bold truncate">{ach.title}</h4>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                {ach.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* MindConnect Activity Integration */}
      <div className="p-5 rounded-3xl bg-[#171b26] border border-white/5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#4edea3]" />
            MindConnect Activity
          </h3>
          <button
            onClick={() => onNavigate('mindconnect')}
            className="text-[11px] font-bold text-[#4edea3] hover:underline"
          >
            Open MindConnect
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-[#0f131d] border border-white/5 flex items-center justify-between">
            <span className="text-slate-400">Guilds Joined</span>
            <span className="font-bold text-white">5</span>
          </div>
          <div className="p-2.5 rounded-xl bg-[#0f131d] border border-white/5 flex items-center justify-between">
            <span className="text-slate-400">Trips Joined</span>
            <span className="font-bold text-white">1</span>
          </div>
          <div className="p-2.5 rounded-xl bg-[#0f131d] border border-white/5 flex items-center justify-between">
            <span className="text-slate-400">Trips Created</span>
            <span className="font-bold text-[#4edea3]">1</span>
          </div>
          <div className="p-2.5 rounded-xl bg-[#0f131d] border border-white/5 flex items-center justify-between">
            <span className="text-slate-400">Connections</span>
            <span className="font-bold text-white">4</span>
          </div>
        </div>
      </div>

      {/* Settings & Sign Out */}
      <div className="space-y-2 pt-2">
        <button
          onClick={() => onNavigate('communication')}
          className="w-full p-3.5 rounded-2xl bg-[#171b26] border border-white/5 text-xs text-slate-200 font-medium flex items-center justify-between hover:bg-[#1c2232]"
        >
          <span>Mindful Connection Tools</span>
          <Settings className="w-4 h-4 text-slate-400" />
        </button>

        <button
          onClick={handleSignOut}
          className="w-full p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 font-bold flex items-center justify-center gap-2 hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out of MindEase</span>
        </button>
      </div>
    </div>
  );
};
