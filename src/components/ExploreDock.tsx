import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { COSMIC_CATALOG } from '../data/universeCatalog';
import { PLANETS } from '../data/planets';
import type { CosmicObject, CosmicScale, NavPage } from '../types/cosmora';

interface ExploreDockProps {
  cosmicScale: CosmicScale;
  inspectedObject: CosmicObject | null;
  focusId: string | null;
  timeYear: number;
  paused: boolean;
  showOrbits: boolean;
  soundEnabled: boolean;
  reducedEffects: boolean;
  onChangeScale: (scale: CosmicScale) => void;
  onInspectCosmic: (obj: CosmicObject | null) => void;
  onFocus: (id: string | null) => void;
  onChangeTimeYear: (year: number) => void;
  onTogglePause: () => void;
  onToggleOrbits: () => void;
  onToggleSound: () => void;
  onToggleReducedEffects: () => void;
  onNavigate: (page: NavPage) => void;
}

const SCALES: Array<{ id: CosmicScale; label: string }> = [
  { id: 'solar-system', label: 'Solar System' },
  { id: 'interstellar', label: 'Nearby Stars' },
  { id: 'galactic', label: 'Milky Way' },
  { id: 'extragalactic', label: 'Deep Space' },
];

export const ExploreDock: React.FC<ExploreDockProps> = ({
  cosmicScale,
  inspectedObject,
  focusId,
  timeYear,
  paused,
  showOrbits,
  soundEnabled,
  reducedEffects,
  onChangeScale,
  onInspectCosmic,
  onFocus,
  onChangeTimeYear,
  onTogglePause,
  onToggleOrbits,
  onToggleSound,
  onToggleReducedEffects,
  onNavigate,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const scaleQuickItems =
    cosmicScale === 'solar-system'
      ? [
          { id: 'earth', label: 'Earth' },
          { id: 'mars', label: 'Mars' },
          { id: 'jupiter', label: 'Jupiter' },
          { id: 'saturn', label: 'Saturn' },
          { id: 'voyager-1', label: 'Voyager 1' },
          { id: 'jwst', label: 'JWST' },
        ]
      : COSMIC_CATALOG.filter((o) => o.scale === cosmicScale).slice(0, 6);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[min(980px,95vw)] flex flex-col items-center">
      <div className="flex items-center gap-2 mb-1.5">
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg rounded-b-sm cosmos-panel text-[11px] font-medium text-slate-200 hover:text-cyan-300"
        >
          {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {collapsed ? 'Show Controls' : 'Hide Controls'}
        </button>
      </div>

      {!collapsed && (
        <div className="w-full rounded-xl cosmos-panel-elevated px-4 py-3 flex flex-col gap-2.5">
          {/* Row 1: Cosmic Scale Switcher + Playback / FX controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#050a18] border border-slate-700/45 overflow-x-auto max-w-full">
              {SCALES.map((s) => {
                const active = cosmicScale === s.id && !inspectedObject;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onInspectCosmic(null);
                      onChangeScale(s.id);
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-cyan-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label={paused ? 'Resume simulation' : 'Pause simulation'}
                onClick={onTogglePause}
                className="p-1.5 rounded-md bg-slate-800/90 text-slate-200 hover:text-cyan-300"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                aria-label="Toggle orbital lines"
                onClick={onToggleOrbits}
                className="p-1.5 rounded-md bg-slate-800/90 text-slate-200 hover:text-cyan-300"
              >
                {showOrbits ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                aria-label="Reset camera"
                onClick={() => {
                  onInspectCosmic(null);
                  onFocus(null);
                }}
                className="p-1.5 rounded-md bg-slate-800/90 text-slate-200 hover:text-cyan-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={soundEnabled ? 'Mute sound' : 'Enable space audio'}
                onClick={onToggleSound}
                className="p-1.5 rounded-md bg-slate-800/90 text-slate-200 hover:text-cyan-300"
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-cyan-300" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={onToggleReducedEffects}
                className={`px-2 py-1 rounded-md text-[11px] font-mono ${
                  reducedEffects ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800/90 text-slate-300 hover:text-white'
                }`}
              >
                {reducedEffects ? 'Eco' : 'Full FX'}
              </button>
            </div>
          </div>

          {/* Row 2: Scale-specific quick targets */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {cosmicScale === 'solar-system' && (
              <button
                type="button"
                onClick={() => {
                  onInspectCosmic(null);
                  onFocus(null);
                }}
                className={`px-2.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 ${
                  !inspectedObject && focusId === null ? 'bg-slate-700 text-white font-medium' : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                Overview
              </button>
            )}
            {scaleQuickItems.map((item) => {
              const isCosmic = 'morphology' in item;
              const active = isCosmic ? inspectedObject?.id === item.id : !inspectedObject && focusId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (isCosmic) {
                      onInspectCosmic(item as CosmicObject);
                    } else {
                      onInspectCosmic(null);
                      onFocus(item.id);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40' : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                  }`}
                >
                  {'label' in item ? item.label : item.name.replace(/\s*\(.*?\)\s*/g, '')}
                </button>
              );
            })}
          </div>

          {/* Row 3: Time Travel Slider (solar system) + shortcuts */}
          <div className="pt-2 border-t border-slate-700/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 flex-1 max-w-sm">
              <span className="text-[11px] font-mono text-cyan-300 tabular-nums whitespace-nowrap">
                {Math.round(timeYear)} {timeYear > new Date().getUTCFullYear() ? 'Pred.' : 'Epoch'}
              </span>
              <input
                type="range"
                min={1977}
                max={2040}
                step={1}
                value={Math.round(timeYear)}
                onChange={(e) => onChangeTimeYear(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-300 overflow-x-auto pb-0.5">
              {[
                { id: 'planets' as NavPage, label: 'Planets' },
                { id: 'gallery' as NavPage, label: 'Gallery' },
                { id: 'quiz' as NavPage, label: 'Quiz' },
                { id: 'launch' as NavPage, label: 'Launch Sim' },
                { id: 'view360' as NavPage, label: '360° View' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className="hover:text-cyan-300 whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          {!inspectedObject && cosmicScale === 'solar-system' && focusId && PLANETS.some((p) => p.id === focusId) && (
            <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between">
              <span>
                Focused: <strong className="text-white">{PLANETS.find((p) => p.id === focusId)?.name}</strong> ·{' '}
                {PLANETS.find((p) => p.id === focusId)?.distanceFromSunAu} AU from Sun
              </span>
              <button type="button" onClick={() => onNavigate('planets')} className="text-cyan-300 hover:underline">
                Open Planet Explorer →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
