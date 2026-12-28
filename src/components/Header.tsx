import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ShoppingBag, Users, Sparkles, Compass } from 'lucide-react';
import { ScreenType, UserProfile } from '../types';

interface HeaderProps {
  currentScreen: ScreenType;
  title?: string;
  onNavigate: (screen: ScreenType) => void;
  cartCount: number;
  profile?: UserProfile;
}

export const Header: React.FC<HeaderProps> = ({
  currentScreen,
  title,
  onNavigate,
  cartCount,
  profile,
}) => {
  const hideHeaderScreens: ScreenType[] = ['splash', 'onboarding', 'login', 'signup'];

  if (hideHeaderScreens.includes(currentScreen)) {
    return null;
  }

  const isMainTab = ['home', 'explore', 'ai-coach', 'journal', 'profile'].includes(currentScreen);

  const getScreenTitle = () => {
    if (title) return title;
    switch (currentScreen) {
      case 'home':
        return 'Home';
      case 'explore':
        return 'Explore';
      case 'mindconnect':
        return 'MindConnect Community';
      case 'mindtravel':
        return 'MindTravel Ecosystem';
      case 'shop':
        return 'Sanctuary Shop';
      case 'cart':
        return 'Your Cart';
      case 'meditation':
        return 'Meditation';
      case 'exercise':
        return 'Exercise & Movement';
      case 'nature':
        return 'Mind Garden Guide';
      case 'communication':
        return 'Mindful Connection';
      case 'reels':
        return 'Wellness Reels';
      case 'ai-coach':
        return 'Ai Coach';
      case 'journal':
        return 'Progress';
      case 'profile':
        return 'My Profile';
      default:
        return 'MindEase';
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-30 bg-[#0f131d]/85 backdrop-blur-md border-b border-white/5 px-5 py-3 flex items-center justify-between"
    >
      <div className="flex items-center gap-3 min-w-0">
        {!isMainTab && (
          <motion.button
            whileTap={{ scale: 0.88 }}
            whileHover={{ x: -2 }}
            onClick={() => onNavigate('home')}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
        )}

        {isMainTab && (
          <motion.div
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0"
          >
            <Sparkles className="w-4 h-4" />
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          <motion.h1
            key={currentScreen}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="text-lg font-semibold text-slate-100 tracking-tight truncate"
          >
            {getScreenTitle()}
          </motion.h1>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* MindTravel Button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.06 }}
          onClick={() => onNavigate('mindtravel')}
          className={`p-2 rounded-xl transition-colors flex items-center justify-center ${
            currentScreen === 'mindtravel'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.25)]'
              : 'bg-white/5 hover:bg-white/10 text-slate-300'
          }`}
          title="MindTravel Ecosystem"
        >
          <Compass className="w-5 h-5" />
        </motion.button>

        {/* MindConnect Icon Button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.06 }}
          onClick={() => onNavigate('mindconnect')}
          className={`p-2 rounded-xl transition-colors flex items-center justify-center ${
            currentScreen === 'mindconnect'
              ? 'bg-emerald-500/20 text-[#4edea3] border border-emerald-500/40 shadow-[0_0_12px_rgba(78,222,163,0.25)]'
              : 'bg-white/5 hover:bg-white/10 text-slate-300'
          }`}
          title="MindConnect Community & MindTrips"
        >
          <Users className="w-5 h-5" />
        </motion.button>

        {/* Shop Cart Icon */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.06 }}
          onClick={() => onNavigate('cart')}
          className="relative p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
          title="Shopping Cart"
        >
          <ShoppingBag className="w-5 h-5" />
          <AnimatePresence>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#10b981] text-[#003824] font-bold text-xs flex items-center justify-center shadow-md"
              >
                {cartCount}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* User Profile Avatar */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.08 }}
          onClick={() => onNavigate('profile')}
          className="relative rounded-full ring-2 ring-[#10b981]/30 hover:ring-[#10b981] transition-colors overflow-hidden w-9 h-9"
        >
          <img
            src={profile?.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'}
            alt="User avatar"
            className="w-full h-full object-cover"
          />
        </motion.button>
      </div>
    </motion.header>
  );
};
