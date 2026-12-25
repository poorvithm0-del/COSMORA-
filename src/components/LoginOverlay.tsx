import React from 'react';
import { ArrowRight, Compass, LogIn } from 'lucide-react';

interface LoginOverlayProps {
  authLoading: boolean;
  authError: string | null;
  onGoogleSignIn: () => void;
  onGuestExplore: () => void;
}

export const LoginOverlay: React.FC<LoginOverlayProps> = ({
  authLoading,
  authError,
  onGoogleSignIn,
  onGuestExplore,
}) => {
  return (
    <div className="relative z-20 min-h-screen flex items-center px-6 lg:px-16 py-16">
      <div className="max-w-xl w-full">
        <p className="text-xs tracking-[0.22em] text-cyan-300 uppercase font-mono">
          Interactive 3D Space Exploration Platform
        </p>

        <h1 className="mt-4 font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[0.06em] text-white leading-[1.03]">
          COSMORA
        </h1>

        <p className="mt-4 text-xl sm:text-2xl text-slate-200 font-medium [text-wrap:balance]">
          Explore Beyond the Known Universe
        </p>

        <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
          Step inside a live 3D solar system, trace real spacecraft trajectories from NASA JPL Horizons and CelesTrak, navigate interactive mission mind maps, and explore astrophysics with our Gemini-powered Space Assistant.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={authLoading}
            onClick={onGoogleSignIn}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-sm hover:bg-cyan-300 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <LogIn className="w-4 h-4" />
            {authLoading ? 'Signing in...' : 'Sign In / Sign Up with Google'}
          </button>

          <button
            type="button"
            onClick={onGuestExplore}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg cosmos-panel text-slate-100 font-medium text-sm hover:border-cyan-400/60 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4" />
            Explore Universe
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {authError && (
          <p className="mt-4 text-xs text-rose-300 bg-rose-950/60 border border-rose-500/30 rounded-lg px-3 py-2 max-w-md">
            {authError}
          </p>
        )}

        <p className="mt-5 text-xs text-slate-400 max-w-md leading-relaxed">
          Sign in with Google to save favorites, exploration history, quiz badges, and display preferences to Firebase across devices. Guest mode keeps exploration local to this session.
        </p>

        <div className="mt-10 pt-6 border-t border-slate-700/40 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400 font-mono tabular-nums">
          <span>14+ Iconic Missions</span>
          <span aria-hidden="true">·</span>
          <span>Live JPL &amp; CelesTrak Feeds</span>
          <span aria-hidden="true">·</span>
          <span>Interactive Mind Maps</span>
          <span aria-hidden="true">·</span>
          <span>Deep Space Comms Simulator</span>
        </div>
      </div>
    </div>
  );
};
