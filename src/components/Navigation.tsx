import React from 'react';
import { motion } from 'motion/react';
import { Home, Compass, Sparkles, BarChart3, User } from 'lucide-react';
import { ScreenType } from '../types';

interface NavigationProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  cartCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentScreen,
  onNavigate,
}) => {
  const hideNavScreens: ScreenType[] = ['splash', 'onboarding', 'login', 'signup'];

  if (hideNavScreens.includes(currentScreen)) {
    return null;
  }

  const navItems = [
    { id: 'home' as ScreenType, label: 'Home', icon: Home },
    { id: 'explore' as ScreenType, label: 'Explore', icon: Compass },
    { id: 'ai-coach' as ScreenType, label: 'AI Coach', icon: Sparkles, isCenter: true },
    { id: 'journal' as ScreenType, label: 'Progress', icon: BarChart3 },
    { id: 'profile' as ScreenType, label: 'Profile', icon: User },
  ];

  return (
    <motion.nav
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto bg-[#0f131d]/90 backdrop-blur-xl border-t border-white/10 px-4 py-2"
    >
      <div className="flex items-center justify-around relative">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;

          if (item.isCenter) {
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.9 }}
                whileHover={{ y: -2 }}
                onClick={() => onNavigate(item.id)}
                className="relative -top-5 flex flex-col items-center group"
              >
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
                    isActive
                      ? 'animate-glow-breathe bg-gradient-to-tr from-[#10b981] via-[#4edea3] to-[#4cd7f6] scale-105'
                      : 'animate-float-slow bg-[#1c1f2a] border border-white/10 text-[#4edea3] hover:border-[#4edea3]/50'
                  }`}
                >
                  <motion.div
                    animate={isActive ? { rotate: 360 } : { rotate: 0 }}
                    transition={isActive ? { duration: 12, repeat: Infinity, ease: 'linear' } : { duration: 0.4 }}
                  >
                    <Icon className={`w-7 h-7 ${isActive ? 'text-[#003824]' : 'text-[#4edea3]'}`} />
                  </motion.div>
                </div>
                <span className={`text-[11px] font-medium mt-1 ${isActive ? 'text-[#4edea3]' : 'text-slate-400'}`}>
                  AI Coach
                </span>
              </motion.button>
            );
          }

          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.9 }}
              whileHover={{ y: -1 }}
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center py-1.5 px-3 rounded-xl transition-colors ${
                isActive ? 'text-[#4edea3]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeNavPill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-emerald-500/10 border border-emerald-500/20 -z-10"
                />
              )}
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[11px] font-medium">{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="activeNavGlowDot"
                  transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                  className="w-1.5 h-1 rounded-full bg-[#4edea3] mt-0.5 shadow-[0_0_8px_#4edea3]"
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
};
