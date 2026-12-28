import React, { useState, useEffect } from 'react';
import { Sparkles, Moon, BarChart2, Plus, Calendar, CheckCircle2, BookOpen } from 'lucide-react';
import { JournalEntry, MoodType } from '../types';
import { fetchJournalEntries, saveJournalEntry } from '../lib/supabase';

export const JournalView: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodType>('calm');

  useEffect(() => {
    async function loadJournal() {
      const data = await fetchJournalEntries();
      setEntries(data);
    }
    loadJournal();
  }, []);

  const moodDays = [
    { day: 'M', height: 'h-12' },
    { day: 'T', height: 'h-16' },
    { day: 'W', height: 'h-10' },
    { day: 'T', height: 'h-20', active: true },
    { day: 'F', height: 'h-14' },
    { day: 'S', height: 'h-8' },
    { day: 'S', height: 'h-12' },
  ];

  const handleSaveEntry = async () => {
    if (!title.trim() || !content.trim()) return;
    const newEntry = await saveJournalEntry({
      title,
      content,
      mood: selectedMood,
      tags: ['Mindfulness', 'Reflection'],
    });
    setEntries([newEntry, ...entries]);
    setTitle('');
    setContent('');
    setShowModal(false);
  };

  return (
    <div className="pb-24 pt-4 px-5 text-slate-100 max-w-md mx-auto space-y-6">
      {/* Top Stats Cards Row */}
      <div className="grid grid-cols-2 gap-3">
        {/* Consistency */}
        <div className="p-4 rounded-2xl bg-[#171b26] border border-white/5 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            CONSISTENCY
          </span>
          <div className="text-xl font-bold text-white">85%</div>
          <div className="text-[11px] font-semibold text-[#4edea3]">
            +12% this week
          </div>
        </div>

        {/* Avg Sleep */}
        <div className="p-4 rounded-2xl bg-[#171b26] border border-white/5 space-y-1">
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <Moon className="w-3.5 h-3.5 text-purple-400" /> AVG SLEEP
          </div>
          <div className="text-xl font-bold text-white">7h 12m</div>
          <div className="text-[11px] font-semibold text-purple-300">
            Optimal
          </div>
        </div>
      </div>

      {/* AI Insights Card */}
      <div className="p-4 rounded-2xl bg-[#171b26] border border-emerald-500/20 shadow-lg space-y-2 relative overflow-hidden">
        <div className="flex items-center gap-2 text-[#4edea3] font-bold text-xs">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span>AI Insights</span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">
          You meditated <span className="text-[#4edea3] font-bold">32% more</span> this week, leading to a noticeable stabilization in your evening mood scores.
        </p>
      </div>

      {/* Mood Trends Bar Chart */}
      <div className="p-5 rounded-2xl bg-[#171b26] border border-white/5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-200">
            Mood Trends
          </h3>
          <span className="text-[10px] font-medium text-slate-400 px-2 py-1 rounded-lg bg-white/5">
            This Week
          </span>
        </div>

        {/* Bar chart graphics */}
        <div className="flex items-end justify-between gap-2 h-28 pt-4 px-2">
          {moodDays.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 flex-1">
              <div
                className={`w-full rounded-lg transition-all ${
                  item.active
                    ? 'bg-[#10b981] shadow-[0_0_10px_#4edea3]'
                    : 'bg-emerald-900/40 hover:bg-emerald-800/60'
                } ${item.height}`}
              />
              <span className="text-[10px] font-bold text-slate-400">
                {item.day}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Goals Progress Rings */}
      <div className="p-5 rounded-2xl bg-[#171b26] border border-white/5 space-y-4">
        <h3 className="text-xs font-semibold text-slate-200">
          Weekly Goals
        </h3>

        <div className="space-y-4">
          {/* Meditation Goal */}
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-12 h-12 transform -rotate-90">
                <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="4" className="text-white/10" fill="transparent" />
                <circle cx="24" cy="24" r="18" stroke="#4edea3" strokeWidth="4" strokeDasharray="113" strokeDashoffset="28" strokeLinecap="round" fill="transparent" />
              </svg>
              <Sparkles className="w-4 h-4 text-[#4edea3] absolute" />
            </div>
            <div>
              <div className="flex items-center justify-between gap-4">
                <h4 className="text-xs font-bold text-white">Meditation</h4>
                <span className="text-xs font-bold text-slate-300">3/4 Sessions</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Almost there! Keep it up.
              </p>
            </div>
          </div>

          {/* Journaling Goal */}
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-12 h-12 transform -rotate-90">
                <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="4" className="text-white/10" fill="transparent" />
                <circle cx="24" cy="24" r="18" stroke="#c4abff" strokeWidth="4" strokeDasharray="113" strokeDashoffset="16" strokeLinecap="round" fill="transparent" />
              </svg>
              <BookOpen className="w-4 h-4 text-purple-300 absolute" />
            </div>
            <div>
              <div className="flex items-center justify-between gap-4">
                <h4 className="text-xs font-bold text-white">Journaling</h4>
                <span className="text-xs font-bold text-slate-300">6/7 Days</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Great consistency this week.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Journal Reflection Entries */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Journal Reflections
          </h3>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1 text-xs font-bold text-[#4edea3] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Write Entry
          </button>
        </div>

        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="p-4 rounded-2xl bg-[#171b26] border border-white/5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#4edea3] uppercase tracking-wider">
                  {entry.mood}
                </span>
                <span className="text-[10px] text-slate-500">
                  {new Date(entry.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white">{entry.title}</h4>
              <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                {entry.content}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Write Journal Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-5">
          <div className="bg-[#171b26] border border-white/10 rounded-3xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-lg font-bold text-white">New Journal Entry</h3>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Title</label>
              <input
                type="text"
                placeholder="Evening Gratitude"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#0f131d] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#4edea3]"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">Content</label>
              <textarea
                rows={4}
                placeholder="What brought you peace today?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-[#0f131d] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#4edea3]"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEntry}
                className="flex-1 py-2.5 rounded-xl bg-[#10b981] text-[#003824] text-xs font-bold"
              >
                Save Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
