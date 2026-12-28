import React, { useState, useEffect } from 'react';
import { Flame, Play, Sparkles, Wind, Target, Moon, Smile, Meh, Frown, Heart, CheckCircle2, Compass } from 'lucide-react';
import { ScreenType, UserProfile, MoodLog, WellnessSession } from '../types';
import { fetchHomeDashboard, logUserMood } from '../lib/supabase';

interface HomeDashboardProps {
  onNavigate: (screen: ScreenType) => void;
  onOpenSession: (session: WellnessSession) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  onNavigate,
  onOpenSession,
}) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [selectedMood, setSelectedMood] = useState<string | null>('calm');
  const [showMoodSuccess, setShowMoodSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchHomeDashboard();
        if (data.profile) {
          setProfile(data.profile);
        }
        if (data.today_mood) {
          setSelectedMood(data.today_mood.mood);
        }
      } catch (err) {
        console.error('Home dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const moodAvatars = [
    {
      id: 'happy',
      label: 'Happy',
      icon: Smile,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    },
    {
      id: 'calm',
      label: 'Calm',
      icon: Heart,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    },
    {
      id: 'neutral',
      label: 'Okay',
      icon: Meh,
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    },
    {
      id: 'sad',
      label: 'Sad',
      icon: Frown,
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    },
    {
      id: 'anxious',
      label: 'Low',
      icon: Frown,
      avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
    },
  ];

  const handleSelectMood = async (moodId: any) => {
    setSelectedMood(moodId);
    setShowMoodSuccess(true);
    await logUserMood(moodId);
    setTimeout(() => {
      setShowMoodSuccess(false);
    }, 2500);
  };

  const celestialSession: WellnessSession = {
    id: 'session-1',
    title: 'Celestial Body Scan',
    category: 'meditation',
    duration_mins: 15,
    image_url: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&q=80&w=800',
    instructor: 'Dr. Alisha Rao',
    description: 'A deep relaxation meditation guiding you through head-to-toe cosmic grounding for restorative sleep.',
  };

  return (
    <div className="pb-24 pt-4 px-5 text-slate-100 max-w-md mx-auto space-y-6">
      {/* Top Header Row */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-100">
            Good morning, {profile?.full_name?.split(' ')[0] || 'Ashish'}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Take a moment for yourself.
          </p>
        </div>

        {/* 7 DAY STREAK Pill */}
        <button
          onClick={() => onNavigate('journal')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1c2a23] border border-[#10b981]/30 text-[#4edea3] text-xs font-bold shadow-md hover:scale-105 transition-transform"
        >
          <span className="tracking-wider text-[11px] uppercase">
            {profile?.streak_days || 7} DAY STREAK
          </span>
          <Flame className="w-4 h-4 text-orange-400 fill-orange-400 animate-pulse" />
        </button>
      </div>

      {/* Today's Mood Logger Box */}
      <div className="p-5 rounded-3xl bg-[#171b26] border border-white/5 shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-100">
            How are you feeling today?
          </h3>
          {showMoodSuccess && (
            <span className="text-xs text-[#4edea3] font-semibold flex items-center gap-1 animate-fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" /> Logged!
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400 mb-4">
          Log your mood to track your well-being.
        </p>

        {/* Avatar Faces row */}
        <div className="flex items-center justify-between gap-2 pt-1">
          {moodAvatars.map((item) => {
            const isSelected = selectedMood === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectMood(item.id)}
                className={`flex flex-col items-center gap-1 group transition-all duration-200 active:scale-95`}
              >
                <div
                  className={`relative w-12 h-12 rounded-full p-0.5 transition-all duration-300 ${
                    isSelected
                      ? 'ring-2 ring-[#4edea3] ring-offset-2 ring-offset-[#171b26] scale-110'
                      : 'opacity-70 hover:opacity-100 hover:scale-105'
                  }`}
                >
                  <img
                    src={item.avatarUrl}
                    alt={item.label}
                    className="w-full h-full rounded-full object-cover"
                  />
                  {isSelected && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#10b981] flex items-center justify-center text-[#003824]">
                      <Sparkles className="w-2.5 h-2.5" />
                    </div>
                  )}
                </div>
                <span
                  className={`text-[10px] font-medium ${
                    isSelected ? 'text-[#4edea3] font-semibold' : 'text-slate-400'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TODAY'S WELLNESS Grid */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          TODAY'S WELLNESS
        </h3>

        <div className="grid grid-cols-2 gap-3">
          {/* Meditation */}
          <button
            onClick={() => onNavigate('meditation')}
            className="p-4 rounded-2xl bg-[#171b26] hover:bg-[#1c2232] border border-white/5 transition-all duration-200 text-left relative group active:scale-98"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-[#4edea3] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="w-2 h-2 rounded-full bg-[#4edea3]" />
            </div>
            <div className="text-xs text-slate-400">Meditation</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">12 min</div>
          </button>

          {/* Breathing */}
          <button
            onClick={() => onNavigate('meditation')}
            className="p-4 rounded-2xl bg-[#171b26] hover:bg-[#1c2232] border border-white/5 transition-all duration-200 text-left relative group active:scale-98"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center">
                <Wind className="w-5 h-5" />
              </div>
              <span className="w-2 h-2 rounded-full bg-teal-400" />
            </div>
            <div className="text-xs text-slate-400">Breathing</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">5 min</div>
          </button>

          {/* Focus */}
          <button
            onClick={() => onNavigate('exercise')}
            className="p-4 rounded-2xl bg-[#171b26] hover:bg-[#1c2232] border border-white/5 transition-all duration-200 text-left relative group active:scale-98"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
            </div>
            <div className="text-xs text-slate-400">Focus</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">25 min</div>
          </button>

          {/* Sleep */}
          <button
            onClick={() => onNavigate('meditation')}
            className="p-4 rounded-2xl bg-[#171b26] hover:bg-[#1c2232] border border-white/5 transition-all duration-200 text-left relative group active:scale-98"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <Moon className="w-5 h-5" />
              </div>
              <span className="w-2 h-2 rounded-full bg-blue-400" />
            </div>
            <div className="text-xs text-slate-400">Sleep</div>
            <div className="text-lg font-bold text-slate-100 mt-0.5">7h 20m</div>
          </button>
        </div>
      </div>

      {/* CONTINUE YOUR JOURNEY Banner */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          CONTINUE YOUR JOURNEY
        </h3>

        <div
          onClick={() => onOpenSession(celestialSession)}
          className="relative rounded-3xl overflow-hidden h-48 border border-white/10 shadow-2xl group cursor-pointer active:scale-98 transition-transform"
        >
          {/* Background Image */}
          <img
            src={celestialSession.image_url}
            alt="Celestial Body Scan"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f131d] via-[#0f131d]/60 to-transparent" />

          {/* Center Play Icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-[#10b981] text-[#003824] flex items-center justify-center shadow-lg shadow-[#10b981]/50 group-hover:scale-110 transition-transform">
              <Play className="w-7 h-7 fill-current ml-1" />
            </div>
          </div>

          {/* Bottom Card Labels */}
          <div className="absolute bottom-4 left-4 right-4 z-10">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-600/80 text-purple-200 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md">
                MEDITATION
              </span>
              <span className="text-xs text-slate-300 font-medium">
                • Deep Sleep
              </span>
            </div>
            <h4 className="text-lg font-bold text-white tracking-tight">
              {celestialSession.title}
            </h4>
          </div>
        </div>
      </div>

      {/* Quick Mind Garden Banner */}
      <div
        onClick={() => onNavigate('nature')}
        className="p-4 rounded-2xl bg-gradient-to-r from-[#171b26] to-[#1c2a23] border border-[#10b981]/20 flex items-center justify-between cursor-pointer active:scale-98 transition-transform"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10b981]/20 text-[#4edea3] flex items-center justify-center text-lg font-bold">
            🌱
          </div>
          <div>
            <div className="text-xs font-bold text-[#4edea3]">
              Mind Garden: {profile?.mind_garden_stage || 'Flourishing'}
            </div>
            <div className="text-[11px] text-slate-400">
              {profile?.plants_grown || 12} Plants Grown • {profile?.total_focus_hours || 148} Focus Hours
            </div>
          </div>
        </div>
        <button className="text-xs font-semibold text-[#4edea3] hover:underline">
          View Garden →
        </button>
      </div>

      {/* Featured MindConnect Banner */}
      <div
        onClick={() => onNavigate('mindconnect')}
        className="p-4 rounded-3xl bg-gradient-to-r from-[#151924] via-[#1c2230] to-emerald-950/40 border border-emerald-500/30 flex items-center justify-between cursor-pointer active:scale-98 transition-transform shadow-xl relative overflow-hidden"
      >
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
              NEW EXCLUSIVE
            </span>
            <span className="text-xs text-emerald-400 font-bold">MindConnect</span>
          </div>
          <h4 className="text-sm font-bold text-white">Wellness Guilds & Group MindTrips</h4>
          <p className="text-[11px] text-slate-400">Join discussions, direct chat, & plan eco-retreats</p>
        </div>
        <button className="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs shadow-lg hover:bg-emerald-400 whitespace-nowrap relative z-10">
          Explore →
        </button>
      </div>

      {/* Featured MindTravel Ecosystem Banner */}
      <div
        onClick={() => onNavigate('mindtravel')}
        className="p-4 rounded-3xl bg-gradient-to-r from-[#171b2e] via-[#1e2040] to-purple-950/50 border border-purple-500/30 flex items-center justify-between cursor-pointer active:scale-98 transition-transform shadow-xl relative overflow-hidden"
      >
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500 text-white">
              TRAVEL ECOSYSTEM
            </span>
            <span className="text-xs text-purple-300 font-bold">MindTravel</span>
          </div>
          <h4 className="text-sm font-bold text-white">Route Intelligence & Transport Quotes</h4>
          <p className="text-[11px] text-slate-300">Discover routes, budget explorer, & verified cab operators</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-lg shadow-purple-600/30 shrink-0">
          <Compass className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
