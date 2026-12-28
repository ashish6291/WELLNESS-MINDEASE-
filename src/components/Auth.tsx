import React, { useState } from 'react';
import { Mail, Lock, User, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AuthProps {
  mode: 'login' | 'signup';
  onSuccess: () => void;
  onToggleMode: () => void;
}

export const Auth: React.FC<AuthProps> = ({ mode, onSuccess, onToggleMode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    if (supabase) {
      try {
        if (mode === 'login') {
          const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (error) throw error;
        } else {
          const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { full_name: fullName },
            },
          });
          if (error) throw error;
        }
        onSuccess();
      } catch (err: any) {
        setErrorMsg(err?.message || 'Authentication failed');
      } finally {
        setLoading(false);
      }
    } else {
      // Direct demo login mode when Supabase credentials aren't initialized
      setTimeout(() => {
        setLoading(false);
        onSuccess();
      }, 500);
    }
  };

  const handleDemoLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSuccess();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-40 bg-[#0f131d] flex flex-col justify-between py-10 px-6 text-slate-100 max-w-md mx-auto overflow-y-auto">
      {/* Background ambient glow */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

      {/* Header Branding */}
      <div className="flex flex-col items-center text-center mt-6 z-10">
        <div className="w-16 h-16 rounded-2xl bg-[#1c1f2a] border border-white/10 flex items-center justify-center mb-4 text-[#4edea3] shadow-lg">
          <Sparkles className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-100 font-serif tracking-tight">
          {mode === 'login' ? 'Welcome Back to MindEase' : 'Create Sanctuary Account'}
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          {mode === 'login'
            ? 'Sign in to access your Mind Garden and AI Coach'
            : 'Start your personal mindfulness journey today'}
        </p>
      </div>

      {/* Form Container */}
      <div className="my-auto py-6 z-10">
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === 'signup' && (
            <div>
              <label className="text-xs font-medium text-slate-300 mb-1 block">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Ashish Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#171b26] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3] transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-slate-300 mb-1 block">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                placeholder="ashish@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#171b26] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300 mb-1 block">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#171b26] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3] transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#10b981] hover:bg-[#0ea5e9] text-[#003824] font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#10b981]/20 transition-all active:scale-95 mt-2"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10" />
          </div>
          <span className="relative bg-[#0f131d] px-3 text-[11px] text-slate-500 uppercase tracking-wider">
            OR EXPLORE INSTANTLY
          </span>
        </div>

        {/* 1-Click Demo Login Button */}
        <button
          onClick={handleDemoLogin}
          className="w-full py-3 rounded-xl bg-[#1c1f2a] hover:bg-[#262a35] border border-emerald-500/30 text-[#4edea3] font-semibold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>1-Click Instant Demo Access</span>
        </button>
      </div>

      {/* Footer Mode Switch */}
      <div className="text-center z-10 pb-4">
        <button
          onClick={onToggleMode}
          className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          {mode === 'login' ? (
            <>
              Don't have an account? <span className="text-[#4edea3] font-semibold underline">Sign up</span>
            </>
          ) : (
            <>
              Already have an account? <span className="text-[#4edea3] font-semibold underline">Log in</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
