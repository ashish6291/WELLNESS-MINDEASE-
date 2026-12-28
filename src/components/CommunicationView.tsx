import React, { useState } from 'react';
import { MessageCircle, Ear, PauseCircle, CheckCircle2, HeartHandshake } from 'lucide-react';
import { INITIAL_COMMUNICATION_EXERCISES } from '../data/initialData';

export const CommunicationView: React.FC = () => {
  const [exercises] = useState(INITIAL_COMMUNICATION_EXERCISES);
  const [activeExerciseId, setActiveExerciseId] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, number[]>>({});

  const toggleStep = (exId: string, stepIdx: number) => {
    setCompletedSteps((prev) => {
      const current = prev[exId] || [];
      const updated = current.includes(stepIdx)
        ? current.filter((i) => i !== stepIdx)
        : [...current, stepIdx];
      return { ...prev, [exId]: updated };
    });
  };

  return (
    <div className="pb-24 pt-4 px-5 text-slate-100 max-w-md mx-auto space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-tr from-[#171b26] to-[#251b38] border border-purple-500/20 shadow-xl">
        <div className="flex items-center gap-2 text-purple-400 mb-2">
          <HeartHandshake className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Interpersonal Harmony
          </span>
        </div>
        <h2 className="text-xl font-bold text-white">
          Mindful Communication
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Practices for active listening, non-violent expressing, and empathetic boundary setting.
        </p>
      </div>

      {/* Exercises List */}
      <div className="space-y-4">
        {exercises.map((ex) => {
          const isOpen = activeExerciseId === ex.id;
          const doneSteps = completedSteps[ex.id] || [];
          const isAllDone = doneSteps.length === ex.steps.length;

          return (
            <div
              key={ex.id}
              className="p-4 rounded-2xl bg-[#171b26] border border-white/5 space-y-3 transition-all"
            >
              <div
                onClick={() => setActiveExerciseId(isOpen ? null : ex.id)}
                className="flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-purple-400">
                      {ex.duration_mins} min exercise
                    </span>
                    {isAllDone && (
                      <span className="text-[10px] bg-emerald-500/20 text-[#4edea3] px-2 py-0.5 rounded-full font-bold">
                        Completed!
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-white mt-1">{ex.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{ex.subtitle}</p>
                </div>
                <button className="text-xs font-semibold text-purple-400">
                  {isOpen ? 'Close' : 'Start'}
                </button>
              </div>

              {isOpen && (
                <div className="pt-3 border-t border-white/10 space-y-3 animate-fade-in">
                  <p className="text-xs text-slate-300 font-semibold">
                    Step-by-step guidance:
                  </p>
                  {ex.steps.map((step, idx) => {
                    const isChecked = doneSteps.includes(idx);
                    return (
                      <button
                        key={idx}
                        onClick={() => toggleStep(ex.id, idx)}
                        className={`w-full p-3 rounded-xl text-left text-xs flex items-start gap-3 transition-colors ${
                          isChecked
                            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-200'
                            : 'bg-[#0f131d] border border-white/5 text-slate-300 hover:bg-[#1a1f2e]'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            isChecked ? 'text-[#4edea3]' : 'text-slate-500'
                          }`}
                        />
                        <span>{step}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
