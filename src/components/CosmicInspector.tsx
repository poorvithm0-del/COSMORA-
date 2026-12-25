import React from 'react';
import { ArrowRight, RotateCcw, Sparkles, X } from 'lucide-react';
import type { CosmicObject } from '../types/cosmora';

interface CosmicInspectorProps {
  object: CosmicObject;
  onClose: () => void;
  onAskAI: (topic: string, context: string) => void;
  onOpenMission?: (missionId: string) => void;
}

const SCALE_NAMES: Record<CosmicObject['scale'], string> = {
  'solar-system': 'Solar System',
  interstellar: 'Interstellar Neighborhood',
  galactic: 'Milky Way Galaxy',
  extragalactic: 'Observable Universe',
};

export const CosmicInspector: React.FC<CosmicInspectorProps> = ({
  object,
  onClose,
  onAskAI,
  onOpenMission,
}) => {
  return (
    <aside className="fixed top-20 right-4 lg:right-8 z-30 w-[min(370px,calc(100vw-32px))] max-h-[calc(100vh-215px)] overflow-y-auto rounded-xl cosmos-panel-elevated p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono text-cyan-300 flex items-center gap-1.5 flex-wrap">
            <span>{SCALE_NAMES[object.scale]}</span>
            <span aria-hidden="true">·</span>
            <span className={object.sourceLabel === 'AI-Resolved' ? 'text-amber-300' : 'text-slate-400'}>
              {object.sourceLabel}
            </span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white leading-tight">
            {object.name}
          </h2>
          <p className="mt-0.5 text-xs text-slate-300">{object.classification}</p>
        </div>
        <button
          type="button"
          aria-label="Close object inspector"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-700/40 flex items-center justify-between text-xs font-mono">
        <span className="text-slate-400">Distance</span>
        <span className="text-amber-300 font-semibold tabular-nums text-right">{object.distanceLabel}</span>
      </div>
      <div className="mt-1.5 flex items-center justify-between text-xs font-mono">
        <span className="text-slate-400">Region</span>
        <span className="text-slate-200 text-right">{object.locationLabel}</span>
      </div>

      <p className="mt-4 text-sm text-slate-200 leading-relaxed">{object.summary}</p>

      {object.specs.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {object.specs.map((sp) => (
            <div key={sp.label} className="rounded-lg bg-[#050a18] border border-slate-700/40 px-3 py-2">
              <div className="text-[10px] font-mono text-slate-400 uppercase">{sp.label}</div>
              <div className="mt-0.5 font-mono text-xs font-semibold text-white tabular-nums">{sp.value}</div>
            </div>
          ))}
        </div>
      )}

      {object.highlights.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-xs text-slate-300 border-t border-slate-700/35 pt-3">
          {object.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2">
              <span style={{ color: object.color }}>•</span>
              <span>{h}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-col gap-2">
        <button
          type="button"
          onClick={() =>
            onAskAI(
              object.name,
              `${object.classification} located in ${object.locationLabel} at ${object.distanceLabel}. ${object.summary}`,
            )
          }
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Ask AI About {object.name.split(' ')[0]}
        </button>

        {object.missionId && onOpenMission && (
          <button
            type="button"
            onClick={() => onOpenMission(object.missionId!)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-800 border border-slate-600/60 text-xs font-medium text-slate-100 hover:border-cyan-400/60"
          >
            Open Related Mission
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-800/50"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Return to {SCALE_NAMES[object.scale]}
        </button>
      </div>
    </aside>
  );
};
