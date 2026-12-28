import React, { useState } from 'react';
import { Dumbbell, Flame, Play, Clock, Sparkles } from 'lucide-react';
import { INITIAL_EXERCISES } from '../data/initialData';
import { WellnessSession } from '../types';

interface ExerciseViewProps {
  onOpenSession: (session: WellnessSession) => void;
}

export const ExerciseView: React.FC<ExerciseViewProps> = ({ onOpenSession }) => {
  const [filterLevel, setFilterLevel] = useState<string>('All');

  const filtered = INITIAL_EXERCISES.filter(
    (ex) => filterLevel === 'All' || ex.level === filterLevel
  );

  return (
    <div className="pb-24 pt-4 px-5 text-slate-100 max-w-md mx-auto space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-tr from-[#171b26] to-[#1c2a23] border border-[#10b981]/20 shadow-xl relative overflow-hidden">
        <div className="flex items-center gap-2 mb-2">
          <Dumbbell className="w-5 h-5 text-[#4edea3]" />
          <span className="text-xs font-bold text-[#4edea3] uppercase tracking-wider">
            Mindful Movement
          </span>
        </div>
        <h2 className="text-xl font-bold text-white">
          Somatic Yoga & Workouts
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Nourish your nervous system through gentle movement, stretching, and strength.
        </p>
      </div>

      {/* Filter Level Pills */}
      <div className="flex items-center gap-2">
        {['All', 'Beginner', 'Intermediate'].map((lvl) => (
          <button
            key={lvl}
            onClick={() => setFilterLevel(lvl)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filterLevel === lvl
                ? 'bg-[#10b981] text-[#003824] shadow-md'
                : 'bg-[#171b26] text-slate-400 border border-white/5'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Exercise Grid */}
      <div className="space-y-4">
        {filtered.map((ex) => (
          <div
            key={ex.id}
            onClick={() =>
              onOpenSession({
                id: ex.id,
                title: ex.title,
                category: 'focus',
                duration_mins: ex.duration_mins,
                image_url: ex.thumbnail_url,
                instructor: ex.instructor,
                description: `${ex.category} • ${ex.level} level session burn approx ${ex.calories_burned} kcal.`,
              })
            }
            className="p-3.5 rounded-2xl bg-[#171b26] border border-white/5 flex items-center gap-3 cursor-pointer active:scale-98 transition-all hover:bg-[#1c2232]"
          >
            <div className="relative w-24 h-20 rounded-xl overflow-hidden shrink-0">
              <img
                src={ex.thumbnail_url}
                alt={ex.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="w-8 h-8 rounded-full bg-[#10b981] text-[#003824] flex items-center justify-center">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </div>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#4edea3] uppercase">
                  {ex.category}
                </span>
                <span className="text-[10px] font-medium text-slate-400">
                  {ex.level}
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-100 truncate mt-0.5">
                {ex.title}
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                with {ex.instructor}
              </p>

              <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-300">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#4edea3]" /> {ex.duration_mins} min
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3 text-orange-400" /> {ex.calories_burned} kcal
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
