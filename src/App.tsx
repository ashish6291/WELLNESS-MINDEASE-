import React, { useState, useEffect } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { ScreenType, WellnessSession, UserProfile } from './types';
import { getCartItems, fetchHomeDashboard, isSupabaseConfigured, supabase } from './lib/supabase';

// Components
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { Splash } from './components/Splash';
import { Onboarding } from './components/Onboarding';
import { Auth } from './components/Auth';
import { HomeDashboard } from './components/HomeDashboard';
import { ExploreView } from './components/ExploreView';
import { ShopView } from './components/ShopView';
import { CartModal } from './components/CartModal';
import { MeditationView } from './components/MeditationView';
import { ExerciseView } from './components/ExerciseView';
import { NatureGardenView } from './components/NatureGardenView';
import { CommunicationView } from './components/CommunicationView';
import { ReelsView } from './components/ReelsView';
import { AiCoachView } from './components/AiCoachView';
import { JournalView } from './components/JournalView';
import { ProfileView } from './components/ProfileView';
import { MindConnectView } from './components/MindConnectView';
import { MindTravelView } from './components/MindTravelView';
import { PlayerModal } from './components/PlayerModal';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('splash');
  const [activeSession, setActiveSession] = useState<WellnessSession | null>(null);
  const [cartCount, setCartCount] = useState(
    getCartItems().reduce((sum, item) => sum + item.quantity, 0)
  );
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    async function initProfile() {
      try {
        const dashData = await fetchHomeDashboard();
        if (dashData?.profile) {
          setUserProfile(dashData.profile);
        }
      } catch (e) {
        console.warn('Initial dashboard fetch:', e);
      }
    }
    initProfile();

    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUserProfile((prev) => ({
            id: session.user.id,
            email: session.user.email || 'ashish@mindease.app',
            full_name: session.user.user_metadata?.full_name || 'Ashish Sharma',
            streak_days: prev?.streak_days || 7,
            mind_garden_stage: prev?.mind_garden_stage || 'Flourishing',
            plants_grown: prev?.plants_grown || 12,
            total_focus_hours: prev?.total_focus_hours || 148,
          }));
        }
      });
    }
  }, []);

  const handleUpdateCartCount = () => {
    const items = getCartItems();
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(count);
  };

  const handleOpenSession = (session: WellnessSession) => {
    setActiveSession(session);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0a0e18] text-slate-100 font-sans flex flex-col justify-between selection:bg-[#4edea3] selection:text-[#003824] relative overflow-x-hidden">
        <AnimatePresence>
          {mapsQuotaExceeded && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
              className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
            >
              <span>
                Google Maps Platform quota reached. If you are the app owner, visit{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-amber-950 hover:text-amber-800"
                >
                  maps developer site
                </a>{' '}
                for instructions to update your account.
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile-Frame Canvas Wrapper for optimal responsive preview */}
        <div className="w-full max-w-md mx-auto min-h-screen bg-[#0f131d] relative flex flex-col shadow-2xl border-x border-white/5 overflow-x-hidden">
          {/* Ambient drifting sanctuary aurora glows */}
          <div className="pointer-events-none fixed inset-0 max-w-md mx-auto overflow-hidden z-0">
            <div className="animate-aurora absolute -top-20 -right-24 w-64 h-64 rounded-full bg-emerald-500/12 blur-3xl" />
            <div className="animate-aurora-alt absolute bottom-24 -left-24 w-72 h-72 rounded-full bg-purple-600/12 blur-3xl" />
          </div>

          {/* Header Bar */}
          <Header
            currentScreen={currentScreen}
            onNavigate={(screen) => setCurrentScreen(screen)}
            cartCount={cartCount}
            profile={userProfile || undefined}
          />

          {/* Main Screen Body View with smooth page transitions */}
          <main className="flex-1 relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScreen}
                initial={{ opacity: 0, y: 10, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.99 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="min-h-full"
              >
          {currentScreen === 'splash' && (
            <Splash onComplete={() => setCurrentScreen('onboarding')} />
          )}

          {currentScreen === 'onboarding' && (
            <Onboarding
              onFinish={() => setCurrentScreen('home')}
              onLoginClick={() => setCurrentScreen('login')}
            />
          )}

          {currentScreen === 'login' && (
            <Auth
              mode="login"
              onSuccess={() => setCurrentScreen('home')}
              onToggleMode={() => setCurrentScreen('signup')}
            />
          )}

          {currentScreen === 'signup' && (
            <Auth
              mode="signup"
              onSuccess={() => setCurrentScreen('home')}
              onToggleMode={() => setCurrentScreen('login')}
            />
          )}

          {currentScreen === 'home' && (
            <HomeDashboard
              onNavigate={(screen) => setCurrentScreen(screen)}
              onOpenSession={handleOpenSession}
            />
          )}

          {currentScreen === 'explore' && (
            <ExploreView
              onNavigate={(screen) => setCurrentScreen(screen)}
              onOpenSession={handleOpenSession}
            />
          )}

          {currentScreen === 'mindconnect' && (
            <MindConnectView onNavigate={(screen) => setCurrentScreen(screen)} />
          )}

          {currentScreen === 'mindtravel' && (
            <MindTravelView onNavigate={(screen) => setCurrentScreen(screen)} />
          )}

          {currentScreen === 'shop' && (
            <ShopView
              onNavigate={(screen) => setCurrentScreen(screen)}
              onCartUpdated={handleUpdateCartCount}
            />
          )}

          {currentScreen === 'cart' && (
            <CartModal
              onNavigate={(screen) => setCurrentScreen(screen)}
              onCartUpdated={handleUpdateCartCount}
            />
          )}

          {currentScreen === 'meditation' && (
            <MeditationView
              onOpenSession={handleOpenSession}
              onNavigate={(screen) => setCurrentScreen(screen)}
            />
          )}

          {currentScreen === 'exercise' && (
            <ExerciseView onOpenSession={handleOpenSession} />
          )}

          {currentScreen === 'nature' && <NatureGardenView />}

          {currentScreen === 'communication' && <CommunicationView />}

          {currentScreen === 'reels' && <ReelsView />}

          {currentScreen === 'ai-coach' && <AiCoachView />}

          {currentScreen === 'journal' && <JournalView />}

          {currentScreen === 'profile' && (
            <ProfileView
              profile={userProfile}
              onLogout={() => setCurrentScreen('login')}
              onNavigate={(screen) => setCurrentScreen(screen)}
            />
          )}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Universal Audio/Video Player Sheet Modal */}
          <PlayerModal
            session={activeSession}
            onClose={() => setActiveSession(null)}
          />

          {/* Floating Bottom Navigation Bar */}
          <Navigation
            currentScreen={currentScreen}
            onNavigate={(screen) => setCurrentScreen(screen)}
            cartCount={cartCount}
          />
        </div>
      </div>
    </MotionConfig>
  );
}
