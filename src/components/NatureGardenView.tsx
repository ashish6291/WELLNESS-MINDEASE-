import React, { useState } from 'react';
import { Droplets, Sun, Sparkles, ChevronRight, Sprout, Heart } from 'lucide-react';
import { INITIAL_PLANT_GUIDES } from '../data/initialData';
import { waterMindGarden } from '../lib/supabase';

export const NatureGardenView: React.FC = () => {
  const [guides] = useState(INITIAL_PLANT_GUIDES);
  const [selectedGuide, setSelectedGuide] = useState<typeof INITIAL_PLANT_GUIDES[0] | null>(null);
  const [waterCount, setWaterCount] = useState(0);

  const handleWater = async () => {
    await waterMindGarden();
    setWaterCount((prev) => prev + 1);
  };

  return (
    <div className="pb-24 pt-4 px-5 text-slate-100 max-w-md mx-auto space-y-6">
      {/* Hero Header */}
      <div className="relative rounded-3xl overflow-hidden h-60 border border-white/10 shadow-2xl">
        <img
          src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&q=80&w=800"
          alt="Mind Garden"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f131d] via-[#0f131d]/60 to-transparent" />

        <div className="absolute bottom-5 left-5 right-5 z-10">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#4edea3] mb-1">
            <Sprout className="w-3.5 h-3.5" /> EXPLORE COLLECTION
          </div>
          <h2 className="text-2xl font-bold text-white font-serif">
            Cultivate Calm
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xs leading-relaxed">
            Nurture your mental space just as you would a delicate seedling.
          </p>

          <button
            onClick={handleWater}
            className="mt-3 px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#0ea5e9] text-[#003824] font-bold text-xs flex items-center gap-2 shadow-lg transition-transform active:scale-95"
          >
            <Droplets className="w-4 h-4 fill-current" />
            <span>Water Garden (+1 Focus Hour) {waterCount > 0 ? `(${waterCount})` : ''}</span>
          </button>
        </div>
      </div>

      {/* Plant Health Quick Tips */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Plant Health Quick Tips
        </h3>

        <div className="space-y-3">
          {/* Hydration Card */}
          <div
            onClick={() => setSelectedGuide(guides[0])}
            className="relative rounded-2xl overflow-hidden p-4 bg-[#171b26] border border-white/5 cursor-pointer hover:bg-[#1c2232] transition-colors"
          >
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-[#4edea3] flex items-center justify-center">
                <Droplets className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-200">Hydration</span>
            </div>
            <h4 className="text-base font-bold text-white">The Art of Watering</h4>
            <p className="text-xs text-slate-400 mt-1">
              Finding the perfect balance for roots and nourishing soil.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Sunlight */}
            <div
              onClick={() => setSelectedGuide(guides[1])}
              className="p-4 rounded-2xl bg-[#171b26] border border-white/5 cursor-pointer hover:bg-[#1c2232] transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mb-2">
                <Sun className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-200 block">Sunlight</span>
              <p className="text-xs text-slate-400 mt-0.5">Chasing the Light</p>
            </div>

            {/* Soil Health */}
            <div
              onClick={() => setSelectedGuide(guides[2])}
              className="p-4 rounded-2xl bg-[#171b26] border border-white/5 cursor-pointer hover:bg-[#1c2232] transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center mb-2">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-200 block">Soil Health</span>
              <p className="text-xs text-slate-400 mt-0.5">Nutrient Check</p>
            </div>
          </div>
        </div>
      </div>

      {/* Growth Guides */}
      <div>
        <div className="mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Growth Guides
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Step-by-step pathways to cultivation.
          </p>
        </div>

        <div className="space-y-3">
          {guides.slice(3).map((guide) => (
            <div
              key={guide.id}
              onClick={() => setSelectedGuide(guide)}
              className="p-3.5 rounded-2xl bg-[#171b26] border border-white/5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#1c2232] transition-all"
            >
              <div className="flex items-center gap-3">
                <img
                  src={guide.image_url}
                  alt={guide.title}
                  className="w-14 h-14 rounded-xl object-cover"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-100">
                    {guide.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {guide.subtitle}
                  </p>
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-slate-500" />
            </div>
          ))}
        </div>
      </div>

      {/* Modal detail */}
      {selectedGuide && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-5">
          <div className="bg-[#171b26] border border-white/10 rounded-3xl p-6 max-w-sm w-full space-y-4">
            <img
              src={selectedGuide.image_url}
              alt={selectedGuide.title}
              className="w-full h-40 rounded-2xl object-cover"
            />
            <h3 className="text-lg font-bold text-white">{selectedGuide.title}</h3>
            <p className="text-xs text-[#4edea3] font-semibold">{selectedGuide.subtitle}</p>
            <p className="text-xs text-slate-300 leading-relaxed">{selectedGuide.content}</p>
            <button
              onClick={() => setSelectedGuide(null)}
              className="w-full py-3 rounded-xl bg-[#10b981] text-[#003824] font-bold text-xs"
            >
              Close Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
