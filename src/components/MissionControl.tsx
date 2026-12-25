import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Compass,
  Radio,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { GALLERY_DISCOVERIES } from '../data/gallery';
import {
  calculateLightDelay,
  calculateMissionDuration,
  formatDistance,
  formatLightTime,
} from '../lib/orbitalMath';
import { spaceAudio } from '../lib/audio';
import type {
  DistanceUnit,
  EphemerisSnapshot,
  MissionControlTab,
  MissionRecord,
} from '../types/cosmora';
import { MissionMedia } from './MissionMediaCard';
import { MissionMindMap } from './MissionMindMap';
import { SpaceLineChart } from './SpaceCharts';

interface MissionControlProps {
  mission: MissionRecord;
  distanceUnit: DistanceUnit;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBackToMissions: () => void;
  onFocusIn3D: (focusId: string) => void;
  onAskAI: (topicTitle: string, context: string) => void;
  onLogSection?: (section: string) => void;
}

const TABS: Array<{ id: MissionControlTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'tracking', label: 'Position Tracking' },
  { id: 'mindmap', label: 'Interactive Mind Map' },
  { id: 'timeline', label: 'Mission Timeline' },
  { id: 'communication', label: 'Communication' },
  { id: 'instruments', label: 'Scientific Instruments' },
  { id: 'gallery', label: 'Gallery & Discoveries' },
];

export const MissionControl: React.FC<MissionControlProps> = ({
  mission,
  distanceUnit,
  isFavorite,
  onToggleFavorite,
  onBackToMissions,
  onFocusIn3D,
  onAskAI,
  onLogSection,
}) => {
  const [activeTab, setActiveTab] = useState<MissionControlTab>('mindmap');
  const [ephemeris, setEphemeris] = useState<EphemerisSnapshot | null>(null);
  const [ephLoading, setEphLoading] = useState(false);
  const [ephError, setEphError] = useState<string | null>(null);
  const [signalAnimating, setSignalAnimating] = useState(false);
  const [signalPhase, setSignalPhase] = useState<'idle' | 'uplink' | 'downlink' | 'received'>('idle');

  const fetchEphemeris = async () => {
    setEphLoading(true);
    setEphError(null);
    try {
      const resp = await fetch(`/api/tracking/ephemeris?missionId=${encodeURIComponent(mission.id)}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as EphemerisSnapshot;
      setEphemeris(data);
    } catch {
      setEphError('Unable to reach live ephemeris endpoint. Showing verified baseline telemetry.');
    } finally {
      setEphLoading(false);
    }
  };

  useEffect(() => {
    setActiveTab('overview');
    fetchEphemeris();
  }, [mission.id]);

  const effectiveDistKm = ephemeris?.distanceFromEarthKm ?? mission.distanceFromEarthKm;
  const effectiveSunAu = ephemeris?.distanceFromSunAu ?? mission.distanceFromSunAu;
  const effectiveSpeed = ephemeris?.speedKmS ?? mission.speedKmS;
  const dataLabel = ephemeris?.dataLabel ?? mission.dataLabel;
  const delay = calculateLightDelay(effectiveDistKm);
  const relatedGallery = GALLERY_DISCOVERIES.filter(
    (g) => mission.galleryIds.includes(g.id) || g.missionId === mission.id,
  );

  const sendRadioPing = () => {
    if (signalAnimating) return;
    spaceAudio.playSignalPing();
    setSignalAnimating(true);
    setSignalPhase('uplink');
    window.setTimeout(() => setSignalPhase('downlink'), 1500);
    window.setTimeout(() => {
      setSignalPhase('received');
      setSignalAnimating(false);
    }, 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-24 pb-20">
      {/* Top breadcrumb & actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <button
          type="button"
          onClick={onBackToMissions}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Missions
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onFocusIn3D(mission.orbitFocusId)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg cosmos-panel text-xs font-medium text-slate-100 hover:border-cyan-400/60"
          >
            <Compass className="w-3.5 h-3.5 text-cyan-300" />
            View in 3D Universe
          </button>
          <button
            type="button"
            onClick={onToggleFavorite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg cosmos-panel text-xs font-medium text-slate-100 hover:border-cyan-400/60"
          >
            <Bookmark className={`w-3.5 h-3.5 ${isFavorite ? 'fill-cyan-400 text-cyan-400' : ''}`} />
            {isFavorite ? 'Saved' : 'Favorite'}
          </button>
          <button
            type="button"
            onClick={() => onAskAI(mission.name, mission.overview)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Ask AI
          </button>
        </div>
      </div>

      {/* Mission Hero Summary Card */}
      <section className="rounded-xl cosmos-panel overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-4 relative min-h-[200px]">
          <MissionMedia
            src={mission.image}
            alt={mission.name}
            schematicType={mission.schematicType}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d1b]/90 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#080d1b]/95" />
        </div>
        <div className="lg:col-span-8 p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-400">
              <span className="text-cyan-300">{mission.status}</span>
              <span aria-hidden="true">·</span>
              <span>{mission.agency}</span>
              <span aria-hidden="true">·</span>
              <span>{mission.destination}</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300">{dataLabel} Data</span>
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
              {mission.name}
            </h1>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-3xl">
              {mission.overview}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-700/40 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="text-[11px] font-mono uppercase text-slate-400">Launch / Duration</div>
              <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                {mission.launchDate}
              </div>
              <div className="text-xs text-slate-400 tabular-nums">
                {calculateMissionDuration(mission.launchDate)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase text-slate-400">Distance (Earth)</div>
              <div className="mt-1 font-mono text-sm font-semibold text-cyan-300 tabular-nums">
                {formatDistance(effectiveDistKm, distanceUnit)}
              </div>
              <div className="text-xs text-slate-400 tabular-nums">
                {effectiveSunAu.toFixed(2)} AU from Sun
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase text-slate-400">Velocity</div>
              <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                {effectiveSpeed.toFixed(3)} km/s
              </div>
              <div className="text-xs text-slate-400 tabular-nums">
                {Math.round(effectiveSpeed * 3600).toLocaleString()} km/h
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase text-slate-400">One-Way Signal</div>
              <div className="mt-1 font-mono text-sm font-semibold text-amber-300 tabular-nums">
                {formatLightTime(delay.oneWaySeconds)}
              </div>
              <div className="text-xs text-slate-400 tabular-nums">
                RT: {formatLightTime(delay.roundTripSeconds)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Sub-Navigation */}
      <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-700/35">
        {TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                onLogSection?.(t.label);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="mt-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-xl cosmos-panel p-6">
              <h2 className="font-display text-lg font-semibold text-white">Mission Objectives &amp; Achievements</h2>
              <div className="mt-4">
                <h3 className="text-xs font-mono uppercase text-slate-400">Primary Objectives</h3>
                <ul className="mt-2 space-y-2 text-sm text-slate-200">
                  {mission.objectives.map((o) => (
                    <li key={o} className="flex gap-2"><span className="text-cyan-400">•</span><span>{o}</span></li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 pt-5 border-t border-slate-700/40">
                <h3 className="text-xs font-mono uppercase text-slate-400">Major Achievements</h3>
                <ul className="mt-2 space-y-2 text-sm text-slate-200">
                  {mission.achievements.map((a) => (
                    <li key={a} className="flex gap-2"><span className="text-amber-400">•</span><span>{a}</span></li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl cosmos-panel p-6 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">Spacecraft Specifications</h2>
                <dl className="mt-4 divide-y divide-slate-700/35 text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-400">Launch Mass</dt>
                    <dd className="font-mono text-slate-100 tabular-nums">{mission.massKg.toLocaleString()} kg</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-400">Power Source</dt>
                    <dd className="text-slate-100 text-right">{mission.powerSource}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-400">Radio Band</dt>
                    <dd className="text-slate-100 text-right">{mission.frequencyBand}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-400">Data Status</dt>
                    <dd className="font-mono text-amber-300">{dataLabel}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-400">Source</dt>
                    <dd className="text-slate-300 text-xs text-right">{ephemeris?.source || mission.source}</dd>
                  </div>
                </dl>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('mindmap')}
                className="mt-6 w-full py-2.5 rounded-lg bg-cyan-500/15 border border-cyan-400/50 text-cyan-200 text-xs font-semibold hover:bg-cyan-500/25 transition-colors"
              >
                Explore Interactive Mind Map
              </button>
            </div>
          </div>
        )}

        {activeTab === 'tracking' && (
          <div className="space-y-6">
            <div className="rounded-xl cosmos-panel p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">Live Position &amp; Ephemeris Telemetry</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Classification: <span className="text-amber-300 font-mono">{dataLabel}</span> · Source: {ephemeris?.source || mission.source}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={ephLoading}
                  onClick={fetchEphemeris}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 border border-slate-600/60 text-xs text-slate-100 hover:border-cyan-400/60 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${ephLoading ? 'animate-spin' : ''}`} />
                  Refresh JPL Horizons
                </button>
              </div>
              {ephError && <p className="mt-3 text-xs text-amber-300">{ephError}</p>}

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-lg bg-[#050a18] border border-slate-700/40 p-4">
                  <div className="text-[11px] font-mono text-slate-400 uppercase">X Vector (Geocentric)</div>
                  <div className="mt-1 font-mono text-lg text-white tabular-nums">
                    {(ephemeris?.vectorKm.x ?? 0).toLocaleString()} km
                  </div>
                </div>
                <div className="rounded-lg bg-[#050a18] border border-slate-700/40 p-4">
                  <div className="text-[11px] font-mono text-slate-400 uppercase">Y Vector (Geocentric)</div>
                  <div className="mt-1 font-mono text-lg text-white tabular-nums">
                    {(ephemeris?.vectorKm.y ?? 0).toLocaleString()} km
                  </div>
                </div>
                <div className="rounded-lg bg-[#050a18] border border-slate-700/40 p-4">
                  <div className="text-[11px] font-mono text-slate-400 uppercase">Z Vector (Geocentric)</div>
                  <div className="mt-1 font-mono text-lg text-white tabular-nums">
                    {(ephemeris?.vectorKm.z ?? 0).toLocaleString()} km
                  </div>
                </div>
              </div>
              <p className="mt-3 text-[11px] font-mono text-slate-500">
                Last data update: {ephemeris ? new Date(ephemeris.timestamp).toLocaleString() : 'Baseline epoch'}
              </p>
            </div>

            {mission.analytics.length > 1 && (
              <div className="rounded-xl cosmos-panel p-6">
                <h3 className="font-display text-base font-semibold text-white mb-4">
                  Distance from Sun Across Mission Epoch (AU)
                </h3>
                <SpaceLineChart
                  labels={mission.analytics.map((p) => `${p.year} (${p.type[0]})`)}
                  datasets={[
                    {
                      label: `${mission.name} Distance`,
                      data: mission.analytics.map((p) => p.distanceAu),
                      color: '#22d3ee',
                      fill: true,
                    },
                  ]}
                  yUnit="AU"
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'mindmap' && (
          <MissionMindMap mission={mission} onAskAI={onAskAI} />
        )}

        {activeTab === 'timeline' && (
          <div className="rounded-xl cosmos-panel p-6">
            <h2 className="font-display text-lg font-semibold text-white mb-6">Mission Milestones Timeline</h2>
            <div className="space-y-4">
              {mission.timeline.map((ev) => (
                <div
                  key={`${ev.year}-${ev.title}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 pb-4 border-b border-slate-700/35 last:border-0"
                >
                  <div className="md:col-span-3 font-mono text-xs text-slate-400">
                    <div className="text-cyan-300 font-semibold text-sm">{ev.dateLabel}</div>
                    <div className="mt-0.5">{ev.type}</div>
                  </div>
                  <div className="md:col-span-9">
                    <h3 className="font-display text-base font-semibold text-white">{ev.title}</h3>
                    <p className="mt-1 text-sm text-slate-300">{ev.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'communication' && (
          <div className="rounded-xl cosmos-panel p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">Deep Space Communication Simulator</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Signal propagation modeled at speed of light c = 299,792.458 km/s ({dataLabel})
                </p>
              </div>
              <button
                type="button"
                onClick={sendRadioPing}
                disabled={signalAnimating}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 disabled:opacity-60"
              >
                <Radio className="w-4 h-4" />
                {signalAnimating ? 'Signal In Transit…' : 'Send Test Radio Signal'}
              </button>
            </div>

            {/* Animated SVG Earth-to-Spacecraft Radio Path */}
            <div className="mt-6 rounded-xl bg-[#050a18] border border-slate-700/40 p-6">
              <svg viewBox="0 0 760 150" className="w-full h-36">
                {/* Earth node */}
                <circle cx="80" cy="75" r="32" fill="#0369a1" stroke="#38bdf8" strokeWidth="2" />
                <text x="80" y="128" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontFamily="Chakra Petch">
                  Earth (DSN)
                </text>

                {/* Signal guide */}
                <line
                  x1="120"
                  y1="75"
                  x2="640"
                  y2="75"
                  stroke={signalPhase === 'downlink' ? '#f59e0b' : '#22d3ee'}
                  strokeWidth="2"
                  strokeDasharray="8 8"
                  className={signalAnimating ? 'animate-signal-flow' : ''}
                  opacity={signalAnimating ? 1 : 0.4}
                />

                {/* Moving pulse packet */}
                {signalPhase === 'uplink' && (
                  <circle cx="240" cy="75" r="8" fill="#22d3ee">
                    <animate attributeName="cx" from="120" to="640" dur="1.5s" fill="freeze" />
                  </circle>
                )}
                {signalPhase === 'downlink' && (
                  <circle cx="520" cy="75" r="8" fill="#f59e0b">
                    <animate attributeName="cx" from="640" to="120" dur="1.5s" fill="freeze" />
                  </circle>
                )}

                <text x="380" y="54" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono">
                  {signalPhase === 'uplink'
                    ? 'Uplink command traveling at 299,792 km/s →'
                    : signalPhase === 'downlink'
                      ? '← Downlink telemetry returning to Earth'
                      : signalPhase === 'received'
                        ? 'Echo confirmed — full round-trip complete'
                        : `${formatDistance(effectiveDistKm, distanceUnit)} separation`}
                </text>

                {/* Spacecraft node */}
                <circle cx="680" cy="75" r="24" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
                <text x="680" y="128" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontFamily="Chakra Petch">
                  {mission.name.split(' ')[0]}
                </text>
              </svg>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-lg bg-[#050a18] border border-slate-700/40 p-4">
                <div className="text-[11px] font-mono uppercase text-slate-400">One-Way Light Time</div>
                <div className="mt-1 font-mono text-xl font-semibold text-cyan-300 tabular-nums">
                  {formatLightTime(delay.oneWaySeconds)}
                </div>
              </div>
              <div className="rounded-lg bg-[#050a18] border border-slate-700/40 p-4">
                <div className="text-[11px] font-mono uppercase text-slate-400">Round-Trip Delay</div>
                <div className="mt-1 font-mono text-xl font-semibold text-amber-300 tabular-nums">
                  {formatLightTime(delay.roundTripSeconds)}
                </div>
              </div>
              <div className="rounded-lg bg-[#050a18] border border-slate-700/40 p-4">
                <div className="text-[11px] font-mono uppercase text-slate-400">Frequency Band</div>
                <div className="mt-1 font-mono text-base font-semibold text-white">
                  {mission.frequencyBand}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'instruments' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mission.instruments.map((inst) => (
              <div key={inst.acronym} className="rounded-xl cosmos-panel p-5">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-cyan-300">{inst.acronym}</span>
                  <span className={inst.status === 'Active' ? 'text-emerald-300' : 'text-slate-400'}>
                    {inst.status}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-white">{inst.name}</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">{inst.purpose}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {relatedGallery.map((item) => (
              <article key={item.id} className="rounded-xl cosmos-panel overflow-hidden">
                <MissionMedia src={item.image} alt={item.title} className="w-full h-52 object-cover" />
                <div className="p-5">
                  <div className="text-xs font-mono text-slate-400">
                    {item.category} · {item.year}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.description}</p>
                  <p className="mt-3 text-xs text-cyan-300">{item.scienceTakeaway}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
