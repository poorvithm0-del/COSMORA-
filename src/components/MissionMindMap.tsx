import React, { useMemo, useState } from 'react';
import { RotateCcw, Sparkles, ZoomIn } from 'lucide-react';
import type { MindMapBranch, MindMapChildNode, MissionRecord } from '../types/cosmora';
import { MissionMedia } from './MissionMediaCard';

interface MissionMindMapProps {
  mission: MissionRecord;
  onAskAI: (topicTitle: string, context: string) => void;
}

export const MissionMindMap: React.FC<MissionMindMapProps> = ({ mission, onAskAI }) => {
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(mission.mindMap[0]?.id || null);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [zoomedBranchId, setZoomedBranchId] = useState<string | null>(null);

  const selectedBranch: MindMapBranch | undefined = useMemo(
    () => mission.mindMap.find((b) => b.id === selectedBranchId),
    [mission.mindMap, selectedBranchId],
  );

  const selectedChild: MindMapChildNode | undefined = useMemo(
    () => selectedBranch?.children.find((c) => c.id === selectedChildId),
    [selectedBranch, selectedChildId],
  );

  const zoomedBranch = useMemo(
    () => mission.mindMap.find((b) => b.id === zoomedBranchId),
    [mission.mindMap, zoomedBranchId],
  );

  const viewBox = useMemo(() => {
    if (!zoomedBranch) return '0 0 800 560';
    const rad = (zoomedBranch.angleDeg * Math.PI) / 180;
    const bx = 400 + Math.cos(rad) * 200;
    const by = 280 + Math.sin(rad) * 165;
    return `${bx - 210} ${by - 155} 420 310`;
  }, [zoomedBranch]);

  const activeTitle = selectedChild?.title || selectedBranch?.title || mission.name;
  const activeSummary = selectedChild?.summary || selectedBranch?.summary || mission.shortDescription;
  const activeDetail = selectedChild?.detail || selectedBranch?.detail || mission.overview;
  const activeFacts = selectedChild?.keyFacts || selectedBranch?.keyFacts || mission.objectives;
  const activeMetric = selectedChild?.metric || selectedBranch?.metric;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Interactive SVG Mind Map Canvas */}
      <div className="xl:col-span-7 rounded-xl cosmos-panel overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-700/40 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-white">Interactive Mission Mind Map</h3>
            <p className="text-xs text-slate-400">Click any branch to expand subtopics or zoom in for deep inspection</p>
          </div>
          <div className="flex items-center gap-2">
            {selectedBranch && !zoomedBranchId && (
              <button
                type="button"
                onClick={() => setZoomedBranchId(selectedBranch.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-600/50 text-xs text-slate-200 hover:border-cyan-400/60"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                Zoom Branch
              </button>
            )}
            {zoomedBranchId && (
              <button
                type="button"
                onClick={() => setZoomedBranchId(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-xs text-cyan-200 hover:bg-cyan-500/30"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Return to Full Map
              </button>
            )}
          </div>
        </div>

        <div className="w-full bg-[#050a18] p-2 sm:p-4">
          <svg
            viewBox={viewBox}
            className="w-full h-[380px] sm:h-[460px] transition-all duration-500 select-none"
          >
            <defs>
              <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle radar rings */}
            <circle cx={400} cy={280} r={120} fill="none" stroke="rgba(148,163,184,0.1)" strokeDasharray="3 5" />
            <circle cx={400} cy={280} r={215} fill="none" stroke="rgba(148,163,184,0.08)" strokeDasharray="3 5" />
            <circle cx={400} cy={280} r={105} fill="url(#centerGlow)" />

            {/* Links & Nodes */}
            {mission.mindMap.map((branch) => {
              const rad = (branch.angleDeg * Math.PI) / 180;
              const bx = 400 + Math.cos(rad) * 200;
              const by = 280 + Math.sin(rad) * 165;
              const isSelected = selectedBranchId === branch.id;

              return (
                <g key={branch.id}>
                  <line
                    x1={400}
                    y1={280}
                    x2={bx}
                    y2={by}
                    stroke={isSelected ? branch.color : 'rgba(148,163,184,0.3)'}
                    strokeWidth={isSelected ? 2.5 : 1.4}
                  />

                  {/* Expand child subtopic nodes when branch is selected */}
                  {isSelected &&
                    branch.children.map((child, idx) => {
                      const spread = (idx - (branch.children.length - 1) / 2) * 0.48;
                      const cRad = rad + spread;
                      const cx = bx + Math.cos(cRad) * 98;
                      const cy = by + Math.sin(cRad) * 82;
                      const childActive = selectedChildId === child.id;
                      return (
                        <g
                          key={child.id}
                          onClick={() => setSelectedChildId(child.id)}
                          className="cursor-pointer"
                        >
                          <line
                            x1={bx}
                            y1={by}
                            x2={cx}
                            y2={cy}
                            stroke={branch.color}
                            strokeOpacity="0.65"
                            strokeDasharray="3 3"
                          />
                          <rect
                            x={cx - 58}
                            y={cy - 15}
                            width={116}
                            height={30}
                            rx={8}
                            fill={childActive ? branch.color : '#0b1429'}
                            stroke={branch.color}
                            strokeWidth={childActive ? 2 : 1}
                          />
                          <text
                            x={cx}
                            y={cy + 4}
                            textAnchor="middle"
                            fill={childActive ? '#04070f' : '#e2e8f0'}
                            fontSize="9.5"
                            fontWeight="600"
                          >
                            {child.title.length > 18 ? `${child.title.slice(0, 17)}…` : child.title}
                          </text>
                        </g>
                      );
                    })}

                  {/* Primary branch node */}
                  <g
                    onClick={() => {
                      setSelectedBranchId(branch.id);
                      setSelectedChildId(null);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={bx - 62}
                      y={by - 20}
                      width={124}
                      height={40}
                      rx={10}
                      fill={isSelected ? `${branch.color}28` : '#0a1226'}
                      stroke={branch.color}
                      strokeWidth={isSelected ? 2.4 : 1.3}
                    />
                    <text
                      x={bx}
                      y={by + 4}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="11.5"
                      fontWeight="600"
                      fontFamily="Chakra Petch, sans-serif"
                    >
                      {branch.shortLabel}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Central Spacecraft Node */}
            <g
              onClick={() => {
                setZoomedBranchId(null);
                setSelectedChildId(null);
              }}
              className="cursor-pointer"
            >
              <circle cx={400} cy={280} r={54} fill="#0b152d" stroke="#22d3ee" strokeWidth={2.6} />
              <text
                x={400}
                y={276}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="13"
                fontWeight="700"
                fontFamily="Chakra Petch, sans-serif"
              >
                {mission.name.length > 14 ? mission.name.split(' ')[0] : mission.name}
              </text>
              <text
                x={400}
                y={294}
                textAnchor="middle"
                fill="#67e8f9"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {mission.launchYear} · {mission.status}
              </text>
            </g>
          </svg>
        </div>

        {/* Quick branch pills for mobile touch ergonomics */}
        <div className="px-4 py-3 border-t border-slate-700/35 flex flex-wrap gap-1.5">
          {mission.mindMap.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setSelectedBranchId(b.id);
                setSelectedChildId(null);
              }}
              className={`px-2.5 py-1 rounded text-xs transition-colors ${
                selectedBranchId === b.id
                  ? 'bg-slate-700 text-white font-medium'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {b.title}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Topic Knowledge Panel */}
      <div className="xl:col-span-5 rounded-xl cosmos-panel overflow-hidden">
        {(selectedBranch?.image || mission.image) && (
          <MissionMedia
            src={selectedBranch?.image || mission.image}
            alt={activeTitle}
            schematicType={mission.schematicType}
            className="w-full h-44 object-cover"
          />
        )}
        <div className="p-6">
          <div className="text-xs font-mono text-cyan-300 uppercase tracking-wider">
            {selectedChild ? `${selectedBranch?.title} · Subtopic` : 'Mind Map Node'}
          </div>
          <h4 className="mt-1.5 font-display text-2xl font-bold text-white">{activeTitle}</h4>
          <p className="mt-2 text-sm font-medium text-slate-200">{activeSummary}</p>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed">{activeDetail}</p>

          {activeMetric && (
            <div className="mt-4 pt-4 border-t border-slate-700/40 flex items-baseline justify-between">
              <span className="text-xs text-slate-400 uppercase font-mono">{activeMetric.label}</span>
              <span className="font-mono text-xl font-semibold text-cyan-300 tabular-nums">
                {activeMetric.value}
              </span>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-slate-700/40">
            <h5 className="text-xs font-mono uppercase tracking-wider text-slate-400">Key Facts</h5>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-200">
              {activeFacts.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">•</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onAskAI(activeTitle, `${activeSummary} ${activeDetail}`)}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Ask AI to Explain “{activeTitle}”
          </button>
        </div>
      </div>
    </div>
  );
};
