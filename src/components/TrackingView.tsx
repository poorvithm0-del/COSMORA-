import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Radio } from 'lucide-react';
import { MISSIONS } from '../data/missions';
import { calculateLightDelay, formatDistance, formatLightTime } from '../lib/orbitalMath';
import type { DistanceUnit, SatelliteState } from '../types/cosmora';
import { SpaceBarChart, SpaceLineChart } from './SpaceCharts';

interface TrackingViewProps {
  timeYear: number;
  onChangeTimeYear: (year: number) => void;
  distanceUnit: DistanceUnit;
  onSelectMission: (missionId: string) => void;
}

type TrackingTab = 'satellites' | 'analytics' | 'compare' | 'comms';

export const TrackingView: React.FC<TrackingViewProps> = ({
  timeYear,
  onChangeTimeYear,
  distanceUnit,
  onSelectMission,
}) => {
  const [tab, setTab] = useState<TrackingTab>('satellites');
  const [satellites, setSatellites] = useState<SatelliteState[]>([]);
  const [satLoading, setSatLoading] = useState(false);
  const [satError, setSatError] = useState<string | null>(null);

  const [compareA, setCompareA] = useState('voyager-1');
  const [compareB, setCompareB] = useState('voyager-2');
  const [customDistKm, setCustomDistKm] = useState(24800000000);

  const fetchSatellites = async () => {
    setSatLoading(true);
    setSatError(null);
    try {
      const resp = await fetch('/api/tracking/satellites');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = (await resp.json()) as { satellites: SatelliteState[] };
      setSatellites(json.satellites || []);
    } catch {
      setSatError('Unable to retrieve satellite telemetry right now. Please retry.');
    } finally {
      setSatLoading(false);
    }
  };

  useEffect(() => {
    fetchSatellites();
  }, []);

  const currentYear = new Date().getUTCFullYear();
  const epochLabel =
    timeYear > currentYear + 0.1
      ? 'Predicted'
      : timeYear < currentYear - 0.15
        ? 'Historical / Calculated'
        : 'Current Epoch';

  const voyager1 = useMemo(() => MISSIONS.find((m) => m.id === 'voyager-1')!, []);
  const voyager2 = useMemo(() => MISSIONS.find((m) => m.id === 'voyager-2')!, []);
  const newHorizons = useMemo(() => MISSIONS.find((m) => m.id === 'new-horizons')!, []);

  const missionA = MISSIONS.find((m) => m.id === compareA) || MISSIONS[0];
  const missionB = MISSIONS.find((m) => m.id === compareB) || MISSIONS[1];

  const delayCalc = calculateLightDelay(customDistKm);

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-24 pb-20">
      <div className="pb-6 border-b border-slate-700/35 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono tracking-[0.18em] text-cyan-300 uppercase">
            Spacecraft Tracking &amp; Data Analytics
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
            Live Orbits, Analytics &amp; Comparison
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Propagate real Earth satellites via CelesTrak SGP4, scrub historical and predicted trajectories with Time Travel Mode, and compare flagship space missions.
          </p>
        </div>

        {/* Time Travel Scrubber */}
        <div className="rounded-xl cosmos-panel px-4 py-3 w-full lg:w-80">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Time Travel Epoch</span>
            <span className={timeYear > currentYear ? 'text-amber-300' : 'text-cyan-300'}>
              {timeYear.toFixed(0)} · {epochLabel}
            </span>
          </div>
          <input
            type="range"
            min={1977}
            max={2040}
            step={1}
            value={Math.round(timeYear)}
            onChange={(e) => onChangeTimeYear(Number(e.target.value))}
            className="mt-2 w-full accent-cyan-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
            <span>1977 (Voyager Launch)</span>
            <span>2040 (Predicted)</span>
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2">
        {[
          { id: 'satellites' as TrackingTab, label: 'Live Satellites (SGP4)' },
          { id: 'analytics' as TrackingTab, label: 'Space Data Analytics' },
          { id: 'compare' as TrackingTab, label: 'Mission Comparison' },
          { id: 'comms' as TrackingTab, label: 'Light-Time Calculator' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                : 'bg-[#090f20] text-slate-300 border border-slate-700/40 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'satellites' && (
        <div className="mt-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Low-Earth Orbit Tracked Spacecraft
            </h2>
            <button
              type="button"
              disabled={satLoading}
              onClick={fetchSatellites}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg cosmos-panel text-xs text-slate-200 hover:border-cyan-400/60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${satLoading ? 'animate-spin' : ''}`} />
              Refresh TLE &amp; SGP4
            </button>
          </div>
          {satError && (
            <p className="mb-4 text-xs text-rose-300 rounded-lg bg-rose-950/50 border border-rose-500/30 px-4 py-2.5">
              {satError}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {satellites.map((sat) => (
              <div key={sat.id} className="rounded-xl cosmos-panel p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">NORAD {sat.noradId}</span>
                    <span className={sat.dataLabel === 'Live' ? 'text-emerald-300' : 'text-amber-300'}>
                      {sat.dataLabel}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-white">{sat.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{sat.purpose}</p>

                  <dl className="mt-4 space-y-2 text-xs font-mono border-t border-slate-700/35 pt-4">
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Latitude</dt>
                      <dd className="text-white tabular-nums">{sat.latitudeDeg.toFixed(2)}°</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Longitude</dt>
                      <dd className="text-white tabular-nums">{sat.longitudeDeg.toFixed(2)}°</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Altitude</dt>
                      <dd className="text-cyan-300 tabular-nums">{sat.altitudeKm.toFixed(1)} km</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-400">Velocity</dt>
                      <dd className="text-amber-300 tabular-nums">{sat.velocityKmS.toFixed(3)} km/s</dd>
                    </div>
                  </dl>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-700/35 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-500 truncate">{sat.source}</span>
                  <button
                    type="button"
                    onClick={() => onSelectMission(sat.id)}
                    className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
                  >
                    Inspect →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'analytics' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl cosmos-panel p-6">
            <h2 className="font-display text-base font-semibold text-white">
              Deep Space Heliocentric Distance (AU)
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Historical vs calculated/predicted radial distance from the Sun
            </p>
            <SpaceLineChart
              labels={['1980', '1990', '2000', '2012', '2020', '2026*', '2035*']}
              datasets={[
                { label: 'Voyager 1', data: [9.5, 40.5, 76.2, 121.6, 149.3, 169.8, 202.0], color: '#22d3ee', fill: true },
                { label: 'Voyager 2', data: [6.8, 31.0, 62.5, 99.6, 124.2, 142.8, 171.9], color: '#818cf8' },
              ]}
              yUnit="AU"
            />
          </div>

          <div className="rounded-xl cosmos-panel p-6">
            <h2 className="font-display text-base font-semibold text-white">
              One-Way Signal Light-Time Delay (Minutes)
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Radio wave travel time to Earth across deep space epochs
            </p>
            <SpaceLineChart
              labels={['1980', '1990', '2000', '2012', '2020', '2026*', '2035*']}
              datasets={[
                { label: 'Voyager 1', data: [79, 336, 633, 1011, 1241, 1412, 1680], color: '#f59e0b', fill: true },
                { label: 'New Horizons', data: [0, 0, 0, 210, 395, 529, 742], color: '#10b981' },
              ]}
              yUnit="min"
            />
          </div>

          <div className="lg:col-span-2 rounded-xl cosmos-panel p-6">
            <h2 className="font-display text-base font-semibold text-white">
              Cruise / Orbital Velocity Comparison (km/s)
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Representative speeds from heliocentric escape probes to Earth-orbit observatories
            </p>
            <SpaceBarChart
              labels={[voyager1.name, voyager2.name, newHorizons.name, 'Perseverance (Mars)', 'Juno (Jupiter)', 'ISS (LEO)', 'Hubble (LEO)']}
              datasets={[
                {
                  label: 'Velocity (km/s)',
                  data: [voyager1.speedKmS, voyager2.speedKmS, newHorizons.speedKmS, 24.07, 13.07, 7.66, 7.59],
                  color: '#38bdf8',
                },
              ]}
            />
          </div>
        </div>
      )}

      {tab === 'compare' && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl cosmos-panel p-4">
              <label htmlFor="cmp-a" className="text-xs font-mono text-slate-400 uppercase">Mission A</label>
              <select
                id="cmp-a"
                value={compareA}
                onChange={(e) => setCompareA(e.target.value)}
                className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-600/60 text-sm text-white"
              >
                {MISSIONS.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div className="rounded-xl cosmos-panel p-4">
              <label htmlFor="cmp-b" className="text-xs font-mono text-slate-400 uppercase">Mission B</label>
              <select
                id="cmp-b"
                value={compareB}
                onChange={(e) => setCompareB(e.target.value)}
                className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#050a18] border border-slate-600/60 text-sm text-white"
              >
                {MISSIONS.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl cosmos-panel overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-700/40 text-xs font-mono text-slate-400">
                <tr>
                  <th className="py-3.5 px-5">Parameter</th>
                  <th className="py-3.5 px-5 text-cyan-300">{missionA.name}</th>
                  <th className="py-3.5 px-5 text-amber-300">{missionB.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30 text-slate-200">
                <tr>
                  <td className="py-3 px-5 text-slate-400">Agency</td>
                  <td className="py-3 px-5">{missionA.agency}</td>
                  <td className="py-3 px-5">{missionB.agency}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-slate-400">Destination</td>
                  <td className="py-3 px-5">{missionA.destination}</td>
                  <td className="py-3 px-5">{missionB.destination}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-slate-400">Launch Date</td>
                  <td className="py-3 px-5 font-mono tabular-nums">{missionA.launchDate}</td>
                  <td className="py-3 px-5 font-mono tabular-nums">{missionB.launchDate}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-slate-400">Status</td>
                  <td className="py-3 px-5">{missionA.status}</td>
                  <td className="py-3 px-5">{missionB.status}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-slate-400">Distance from Earth</td>
                  <td className="py-3 px-5 font-mono tabular-nums">{formatDistance(missionA.distanceFromEarthKm, distanceUnit)}</td>
                  <td className="py-3 px-5 font-mono tabular-nums">{formatDistance(missionB.distanceFromEarthKm, distanceUnit)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-slate-400">Velocity</td>
                  <td className="py-3 px-5 font-mono tabular-nums">{missionA.speedKmS.toFixed(3)} km/s</td>
                  <td className="py-3 px-5 font-mono tabular-nums">{missionB.speedKmS.toFixed(3)} km/s</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-slate-400">Launch Mass</td>
                  <td className="py-3 px-5 font-mono tabular-nums">{missionA.massKg.toLocaleString()} kg</td>
                  <td className="py-3 px-5 font-mono tabular-nums">{missionB.massKg.toLocaleString()} kg</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-slate-400">Power Source</td>
                  <td className="py-3 px-5">{missionA.powerSource}</td>
                  <td className="py-3 px-5">{missionB.powerSource}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-slate-400">Primary Achievement</td>
                  <td className="py-3 px-5">{missionA.achievements[0]}</td>
                  <td className="py-3 px-5">{missionB.achievements[0]}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-xl cosmos-panel p-6">
            <h3 className="font-display text-base font-semibold text-white mb-4">Speed &amp; Sun Distance Comparison</h3>
            <SpaceBarChart
              labels={['Speed (km/s)', 'Sun Distance (AU)']}
              datasets={[
                { label: missionA.name, data: [missionA.speedKmS, missionA.distanceFromSunAu], color: '#22d3ee' },
                { label: missionB.name, data: [missionB.speedKmS, missionB.distanceFromSunAu], color: '#f59e0b' },
              ]}
            />
          </div>
        </div>
      )}

      {tab === 'comms' && (
        <div className="mt-6 rounded-xl cosmos-panel p-6 max-w-2xl">
          <div className="flex items-center gap-2 text-cyan-300 text-xs font-mono uppercase">
            <Radio className="w-4 h-4" />
            Relativistic Signal Delay Calculator
          </div>
          <h2 className="mt-2 font-display text-xl font-semibold text-white">
            Calculate Deep Space Radio Latency
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Select a mission preset or adjust the distance to compute exact one-way and round-trip radio propagation delay at the speed of light.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { label: 'Moon', km: 384400 },
              { label: 'JWST (L2)', km: 1500000 },
              { label: 'Mars (Avg)', km: 225000000 },
              { label: 'Jupiter', km: 780000000 },
              { label: 'Saturn', km: 1433000000 },
              { label: 'Voyager 1', km: 24800000000 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setCustomDistKm(p.km)}
                className="px-3 py-1.5 rounded-lg bg-[#050a18] border border-slate-700/50 text-xs text-slate-200 hover:border-cyan-400/50"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="mt-5">
            <label htmlFor="dist-input" className="text-xs font-mono text-slate-400">
              Distance from Earth (km)
            </label>
            <input
              id="dist-input"
              type="number"
              min={100}
              value={customDistKm}
              onChange={(e) => setCustomDistKm(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1.5 w-full px-4 py-2.5 rounded-lg bg-[#050a18] border border-slate-600/60 font-mono text-white tabular-nums"
            />
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg bg-[#050a18] border border-slate-700/40 p-4">
              <div className="text-xs font-mono text-slate-400 uppercase">One-Way Light Time</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-cyan-300 tabular-nums">
                {formatLightTime(delayCalc.oneWaySeconds)}
              </div>
            </div>
            <div className="rounded-lg bg-[#050a18] border border-slate-700/40 p-4">
              <div className="text-xs font-mono text-slate-400 uppercase">Round-Trip Time</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-amber-300 tabular-nums">
                {formatLightTime(delayCalc.roundTripSeconds)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
