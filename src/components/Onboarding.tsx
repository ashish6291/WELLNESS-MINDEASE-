import React, { useState } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Heart, Leaf } from 'lucide-react';
import { ScreenType } from '../types';

interface OnboardingProps {
  onFinish: () => void;
  onLoginClick: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onFinish, onLoginClick }) => {
  const [slide, setSlide] = useState(0);

  const slides = [
    {
      title: 'Cultivate Your Mind Garden',
      description: 'Transform daily mindfulness habits into a flourishing digital garden. Watch seeds grow as your peace deepens.',
      icon: Leaf,
      color: 'from-emerald-500/20 to-teal-500/20',
      badge: 'Mind Garden',
    },
    {
      title: 'Talk with Lumina AI Coach',
      description: 'Your 24/7 empathetic companion for stress relief, focus reset, sleep preparation, and mindful reflection.',
      icon: Sparkles,
      color: 'from-purple-500/20 to-blue-500/20',
      badge: 'AI Coach',
    },
    {
      title: 'Holistic Wellness Sanctuary',
      description: 'Explore guided meditations, yoga, plant guides, wellness shop, relationship tools, and daily mood tracking.',
      icon: Heart,
      color: 'from-cyan-500/20 to-emerald-500/20',
      badge: 'Sanctuary',
    },
  ];

  const current = slides[slide];
  const Icon = current.icon;

  const handleNext = () => {
    if (slide < slides.length - 1) {
      setSlide(slide + 1);
    } else {
      onFinish();
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#0f131d] flex flex-col justify-between py-10 px-6 text-slate-100 max-w-md mx-auto">
      {/* Top Skip Button */}
      <div className="flex justify-between items-center z-10">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#4edea3]">
          {current.badge}
        </span>
        <button
          onClick={onFinish}
          className="text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
        >
          Skip
        </button>
      </div>

      {/* Main Slide Illustration Card */}
      <div className="my-auto py-8 flex flex-col items-center text-center z-10">
        <div className={`w-40 h-40 rounded-3xl bg-gradient-to-tr ${current.color} border border-white/10 flex items-center justify-center mb-8 shadow-2xl relative`}>
          <div className="w-24 h-24 rounded-2xl bg-[#1c1f2a] flex items-center justify-center border border-white/10">
            <Icon className="w-12 h-12 text-[#4edea3]" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-slate-100 mb-3 px-2 leading-tight">
          {current.title}
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
          {current.description}
        </p>
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-col gap-5 z-10">
        {/* Indicators */}
        <div className="flex items-center justify-center gap-2">
          {slides.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === slide ? 'w-8 bg-[#4edea3]' : 'w-2 bg-white/20'
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="w-full py-4 rounded-2xl bg-[#10b981] hover:bg-[#0ea5e9] text-[#003824] font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-[#10b981]/25 transition-all active:scale-95"
        >
          {slide === slides.length - 1 ? 'Get Started' : 'Next'}
          <ArrowRight className="w-5 h-5" />
        </button>

        <div className="text-center">
          <button
            onClick={onLoginClick}
            className="text-xs font-medium text-slate-400 hover:text-[#4edea3] transition-colors"
          >
            Already have an account? <span className="text-[#4edea3] underline font-semibold">Log in</span>
          </button>
        </div>
      </div>
    </div>
  );
};
