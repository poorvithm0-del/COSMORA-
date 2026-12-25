import React, { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Search } from 'lucide-react';
import { MISSIONS, MISSION_OF_THE_DAY_ID } from '../data/missions';
import type { MissionCategory, MissionRecord } from '../types/cosmora';
import { MissionMedia } from './MissionMediaCard';

interface MissionDirectoryProps {
  favoriteIds: Set<string>;
  onToggleFavorite: (mission: MissionRecord) => void;
  onSelectMission: (missionId: string) => void;
}

const CATEGORIES: Array<'All' | MissionCategory> = [
  'All',
  'Deep Space',
  'Planetary',
  'Moon',
  'Space Telescopes',
  'Earth Observation',
  'Spacecraft & Satellites',
];

export const MissionDirectory: React.FC<MissionDirectoryProps> = ({
  favoriteIds,
  onToggleFavorite,
  onSelectMission,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | MissionCategory>('All');

  const featured = useMemo(
    () => MISSIONS.find((m) => m.id === MISSION_OF_THE_DAY_ID) || MISSIONS[0],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MISSIONS.filter((m) => {
      const catMatch = category === 'All' || m.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.agency.toLowerCase().includes(q) ||
        m.destination.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-24 pb-20">
      {/* Header & Mission of the Day */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-700/35">
        <div>
          <p className="text-xs font-mono tracking-[0.18em] text-cyan-300 uppercase">Mission Directory</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
            Select a Space Mission
          </h1>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl">
            Browse NASA, ESA, and ISRO spacecraft across planetary science, lunar exploration, space telescopes, Earth observation, and interstellar voyages.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mission, agency, target..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#090f20] border border-slate-600/50 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Mission of the Day Spotlight */}
      <div className="mt-8 rounded-xl cosmos-panel overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 relative min-h-[220px]">
          <MissionMedia
            src={featured.image}
            alt={featured.name}
            schematicType={featured.schematicType}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d1b]/90 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#080d1b]/90" />
        </div>
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-center">
          <div className="text-xs font-mono text-amber-300 tracking-wider uppercase">
            Mission of the Day
          </div>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
            {featured.name}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 font-mono">
            <span>{featured.agency}</span>
            <span aria-hidden="true">·</span>
            <span>{featured.destination}</span>
            <span aria-hidden="true">·</span>
            <span>Launched {featured.launchYear}</span>
            <span aria-hidden="true">·</span>
            <span className="text-cyan-300">{featured.status}</span>
          </div>
          <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-2xl">
            {featured.overview}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSelectMission(featured.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 transition-colors"
            >
              Open Mission Control
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(featured)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-600/60 text-slate-200 text-xs font-medium hover:border-cyan-400/60 hover:text-cyan-200 transition-colors"
            >
              <Bookmark className={`w-3.5 h-3.5 ${favoriteIds.has(featured.id) ? 'fill-cyan-400 text-cyan-400' : ''}`} />
              {favoriteIds.has(featured.id) ? 'Saved in Favorites' : 'Save Mission'}
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-8 flex items-center gap-1.5 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                  : 'bg-[#090f20] text-slate-300 border border-slate-700/40 hover:text-white hover:border-slate-500'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Mission Cards Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-xl cosmos-panel p-10 text-center text-slate-400 text-sm">
          No missions matched “{query}”. Try searching for Voyager, Webb, Mars, or ISRO.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((mission) => {
            const isFav = favoriteIds.has(mission.id);
            return (
              <article
                key={mission.id}
                className="rounded-xl cosmos-panel overflow-hidden flex flex-col hover:border-cyan-400/45 transition-colors group"
              >
                <div className="relative h-44 overflow-hidden">
                  <MissionMedia
                    src={mission.image}
                    alt={mission.name}
                    schematicType={mission.schematicType}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080d1b] via-transparent to-transparent" />
                  <button
                    type="button"
                    aria-label={isFav ? `Remove ${mission.name} from favorites` : `Save ${mission.name} to favorites`}
                    onClick={() => onToggleFavorite(mission)}
                    className="absolute top-3 right-3 p-2 rounded-lg bg-[#050914]/85 border border-slate-600/50 text-slate-200 hover:text-cyan-300"
                  >
                    <Bookmark className={`w-4 h-4 ${isFav ? 'fill-cyan-400 text-cyan-400' : ''}`} />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5 flex-wrap">
                    <span>{mission.agency}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mission.launchYear}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-cyan-300">{mission.status}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                    {mission.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">{mission.destination}</p>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed flex-1">
                    {mission.shortDescription}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectMission(mission.id)}
                    className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800/90 border border-slate-600/50 text-xs font-semibold text-white hover:bg-cyan-500 hover:text-slate-950 hover:border-cyan-400 transition-colors"
                  >
                    Launch Mission Control
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
