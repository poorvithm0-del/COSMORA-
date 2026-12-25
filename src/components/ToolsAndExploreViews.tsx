import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, ExternalLink, LogIn, LogOut, Rocket, X } from 'lucide-react';
import { GALLERY_DISCOVERIES, MISSION_QUIZZES } from '../data/gallery';
import { PLANETS } from '../data/planets';
import { spaceAudio } from '../lib/audio';
import { formatDistance } from '../lib/orbitalMath';
import type {
  DistanceUnit,
  FavoriteRecord,
  GalleryDiscovery,
  HistoryRecord,
  NavPage,
  QuizProgressRecord,
  SpaceNewsItem,
  UserPreferences,
} from '../types/cosmora';
import { MissionMedia } from './MissionMediaCard';

/* -------------------- PLANET EXPLORER + SCALE COMPARISON -------------------- */
export const PlanetExplorerView: React.FC<{ onFocusIn3D: (planetId: string) => void }> = ({
  onFocusIn3D,
}) => {
  const [selectedId, setSelectedId] = useState('saturn');
  const planet = PLANETS.find((p) => p.id === selectedId) || PLANETS[3];
  const maxDiameter = 139820; // Jupiter baseline for planet scale comparison

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-24 pb-20">
      <div className="pb-6 border-b border-slate-700/35">
        <p className="text-xs font-mono tracking-[0.18em] text-cyan-300 uppercase">Planet Explorer</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
          Solar System Worlds &amp; Scale Comparison
        </h1>
      </div>

      {/* Selector strip */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
        {PLANETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedId === p.id
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                : 'bg-[#090f20] text-slate-300 border border-slate-700/40 hover:text-white'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Selected Planet Detail */}
      <div className="mt-6 rounded-xl cosmos-panel overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 relative min-h-[240px]">
          <MissionMedia
            src={planet.image}
            alt={planet.name}
            accentColor={planet.color}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono text-cyan-300">
              {planet.classification} · {planet.distanceFromSunAu} AU from Sun
            </div>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-white">{planet.name}</h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">{planet.summary}</p>
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-700/35 pt-4 text-xs font-mono">
              <div>
                <span className="text-slate-400 block">Diameter</span>
                <span className="text-white text-sm font-semibold tabular-nums">{planet.diameterKm.toLocaleString()} km</span>
              </div>
              <div>
                <span className="text-slate-400 block">Gravity</span>
                <span className="text-white text-sm font-semibold tabular-nums">{planet.gravityMs2} m/s²</span>
              </div>
              <div>
                <span className="text-slate-400 block">Mean Temp</span>
                <span className="text-white text-sm font-semibold tabular-nums">{planet.meanTempC} °C</span>
              </div>
              <div>
                <span className="text-slate-400 block">Moons</span>
                <span className="text-white text-sm font-semibold tabular-nums">{planet.moonsCount}</span>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-400">
              <strong className="text-slate-200">Atmosphere:</strong> {planet.atmosphere}
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => onFocusIn3D(planet.id)}
              className="px-5 py-2.5 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300"
            >
              Fly to {planet.name} in 3D
            </button>
          </div>
        </div>
      </div>

      {/* Space Scale Comparison */}
      <div className="mt-8 rounded-xl cosmos-panel p-6">
        <h2 className="font-display text-lg font-semibold text-white">Space Scale Comparison (Diameter vs Jupiter)</h2>
        <p className="text-xs text-slate-400 mt-1 mb-5">
          Proportional planetary diameters (Sun omitted — 109× wider than Earth at 1,392,700 km)
        </p>
        <div className="space-y-3">
          {PLANETS.filter((p) => p.id !== 'sun').map((p) => {
            const pct = Math.max(2.5, (p.diameterKm / maxDiameter) * 100);
            return (
              <div key={p.id} className="grid grid-cols-12 items-center gap-3 text-xs">
                <div className="col-span-3 sm:col-span-2 font-medium text-slate-200">{p.name}</div>
                <div className="col-span-6 sm:col-span-8 h-3 rounded-full bg-slate-800/80 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: p.color }}
                  />
                </div>
                <div className="col-span-3 sm:col-span-2 text-right font-mono text-slate-400 tabular-nums">
                  {p.diameterKm.toLocaleString()} km
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------- SPACE DISCOVERY GALLERY -------------------- */
export const GalleryView: React.FC<{ onSelectMission: (missionId: string) => void }> = ({
  onSelectMission,
}) => {
  const [lightbox, setLightbox] = useState<GalleryDiscovery | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-24 pb-20">
      <div className="pb-6 border-b border-slate-700/35">
        <p className="text-xs font-mono tracking-[0.18em] text-cyan-300 uppercase">Space Discovery Gallery</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
          Iconic Observations &amp; Planetary Imagery
        </h1>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {GALLERY_DISCOVERIES.map((item) => (
          <article
            key={item.id}
            onClick={() => setLightbox(item)}
            className="cursor-pointer rounded-xl cosmos-panel overflow-hidden hover:border-cyan-400/50 transition-colors group"
          >
            <div className="h-48 overflow-hidden">
              <MissionMedia
                src={item.image}
                alt={item.title}
                accentColor={item.accentColor}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-5">
              <div className="text-[11px] font-mono text-slate-400">
                {item.missionName} · {item.year}
              </div>
              <h3 className="mt-1 font-display text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">{item.description}</p>
            </div>
          </article>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-3xl w-full rounded-xl cosmos-panel-elevated overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <MissionMedia src={lightbox.image} alt={lightbox.title} className="w-full max-h-[55vh] object-cover" />
              <button
                type="button"
                aria-label="Close gallery view"
                onClick={() => setLightbox(null)}
                className="absolute top-3 right-3 p-2 rounded-lg bg-black/70 text-white hover:text-cyan-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="text-xs font-mono text-cyan-300">
                {lightbox.category} · {lightbox.missionName} · {lightbox.year}
              </div>
              <h3 className="mt-1.5 font-display text-2xl font-bold text-white">{lightbox.title}</h3>
              <p className="mt-2 text-sm text-slate-200 leading-relaxed">{lightbox.description}</p>
              <p className="mt-3 text-xs text-amber-300">{lightbox.scienceTakeaway}</p>
              <button
                type="button"
                onClick={() => {
                  const id = lightbox.missionId;
                  setLightbox(null);
                  onSelectMission(id);
                }}
                className="mt-5 px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300"
              >
                Open {lightbox.missionName} Mission Control
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------- SPACE QUIZ & CHALLENGES -------------------- */
export const QuizView: React.FC<{
  progress: QuizProgressRecord[];
  onCompleteQuiz: (quizId: string, missionId: string, score: number, total: number, badgeName: string) => void;
}> = ({ progress, onCompleteQuiz }) => {
  const [activeQuizId, setActiveQuizId] = useState(MISSION_QUIZZES[0].id);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const quiz = MISSION_QUIZZES.find((q) => q.id === activeQuizId) || MISSION_QUIZZES[0];
  const currentQ = quiz.questions[qIndex];

  const resetQuiz = (id: string) => {
    setActiveQuizId(id);
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setFinished(false);
  };

  const handleAnswer = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    const correct = optIdx === currentQ.correctIndex;
    if (correct) setScore((s) => s + 1);
    spaceAudio.playSelect();
  };

  const handleNext = () => {
    if (qIndex + 1 < quiz.questions.length) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    } else {
      const finalScore = score;
      setFinished(true);
      onCompleteQuiz(quiz.id, quiz.missionId, finalScore, quiz.questions.length, quiz.badgeName);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 pt-24 pb-20">
      <div className="pb-6 border-b border-slate-700/35">
        <p className="text-xs font-mono tracking-[0.18em] text-cyan-300 uppercase">Space Quiz &amp; Challenges</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
          Test Your Mission Knowledge
        </h1>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {MISSION_QUIZZES.map((qz) => {
          const rec = progress.find((p) => p.quizId === qz.id);
          return (
            <button
              key={qz.id}
              type="button"
              onClick={() => resetQuiz(qz.id)}
              className={`text-left rounded-xl p-4 transition-colors ${
                activeQuizId === qz.id
                  ? 'cosmos-panel-elevated border-cyan-400/60'
                  : 'cosmos-panel hover:border-slate-500'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-amber-300">{qz.badgeName}</span>
                {rec && <span className="text-emerald-300">{rec.bestScore}/{rec.totalQuestions}</span>}
              </div>
              <div className="mt-1.5 font-display text-base font-semibold text-white">{qz.title}</div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 rounded-xl cosmos-panel p-6 sm:p-8">
        {finished ? (
          <div className="text-center py-6">
            <Award className="w-12 h-12 text-amber-300 mx-auto" />
            <h2 className="mt-3 font-display text-2xl font-bold text-white">
              Challenge Complete: {score} / {quiz.questions.length}
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Badge earned: <strong className="text-cyan-300">{quiz.badgeName}</strong>
            </p>
            <button
              type="button"
              onClick={() => resetQuiz(quiz.id)}
              className="mt-6 px-5 py-2.5 rounded-lg bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300"
            >
              Retake Quiz
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Question {qIndex + 1} of {quiz.questions.length}</span>
              <span>Score: {score}</span>
            </div>
            <h2 className="mt-3 font-display text-xl font-semibold text-white">{currentQ.question}</h2>
            <div className="mt-5 space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const chosen = selectedOpt === idx;
                const isCorrect = idx === currentQ.correctIndex;
                let style = 'bg-[#050a18] border-slate-700/50 text-slate-200 hover:border-cyan-400/50';
                if (selectedOpt !== null) {
                  if (isCorrect) style = 'bg-emerald-950/60 border-emerald-400/70 text-emerald-100';
                  else if (chosen) style = 'bg-rose-950/60 border-rose-400/70 text-rose-100';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(idx)}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {selectedOpt !== null && (
              <div className="mt-5 pt-5 border-t border-slate-700/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-300 max-w-xl leading-relaxed">{currentQ.explanation}</p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-lg bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300 whitespace-nowrap shrink-0"
                >
                  {qIndex + 1 < quiz.questions.length ? 'Next Question' : 'View Result'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------- SPACE NEWS -------------------- */
export const SpaceNewsView: React.FC = () => {
  const [articles, setArticles] = useState<SpaceNewsItem[]>([]);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/nasa/news')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json: { articles: SpaceNewsItem[]; source: string }) => {
        setArticles(json.articles || []);
        setSource(json.source || 'Spaceflight News API');
      })
      .catch(() => setError('Unable to load latest space news bulletins.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-24 pb-20">
      <div className="pb-6 border-b border-slate-700/35 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-mono tracking-[0.18em] text-cyan-300 uppercase">Space News</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
            Latest Mission Bulletins
          </h1>
        </div>
        {source && <span className="text-xs font-mono text-slate-400">Source: {source}</span>}
      </div>

      {loading && <div className="mt-10 text-sm text-slate-400 font-mono">Loading mission bulletins…</div>}
      {error && <div className="mt-6 text-sm text-rose-300">{error}</div>}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {articles.map((a) => (
          <article key={a.id} className="rounded-xl cosmos-panel p-5 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5 flex-wrap">
                <span className="text-cyan-300">{a.dataLabel}</span>
                <span>·</span>
                <span>{a.sourceName}</span>
                <span>·</span>
                <span>{new Date(a.publishedAt).toLocaleDateString()}</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-semibold text-white leading-snug">{a.title}</h2>
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed line-clamp-4">{a.summary}</p>
            </div>
            <a
              href={a.url}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Read Full Report
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </article>
        ))}
      </div>
    </div>
  );
};

/* -------------------- LAUNCH EXPERIENCE -------------------- */
export const LaunchExperienceView: React.FC = () => {
  const [stage, setStage] = useState<'ready' | 'countdown' | 'liftoff' | 'orbit'>('ready');
  const [count, setCount] = useState(5);
  const [altitudeKm, setAltitudeKm] = useState(0);
  const [velocityKmS, setVelocityKmS] = useState(0);

  const startLaunch = () => {
    if (stage !== 'ready' && stage !== 'orbit') return;
    setCount(5);
    setAltitudeKm(0);
    setVelocityKmS(0);
    setStage('countdown');
  };

  useEffect(() => {
    if (stage === 'countdown') {
      const t = window.setTimeout(() => {
        if (count > 1) {
          setCount((c) => c - 1);
          spaceAudio.playSelect();
        } else {
          setStage('liftoff');
          spaceAudio.playLaunchRumble();
        }
      }, 750);
      return () => clearTimeout(t);
    }
    if (stage === 'liftoff') {
      const interval = window.setInterval(() => {
        setAltitudeKm((a) => {
          const next = a + 8;
          if (next >= 200) {
            window.clearInterval(interval);
            setStage('orbit');
            return 200;
          }
          return next;
        });
        setVelocityKmS((v) => Math.min(7.78, Number((v + 0.32).toFixed(2))));
      }, 140);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [stage, count]);

  const rocketOffsetPct = Math.min(72, (altitudeKm / 200) * 72);

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 pt-24 pb-20">
      <div className="pb-6 border-b border-slate-700/35">
        <p className="text-xs font-mono tracking-[0.18em] text-cyan-300 uppercase">Launch Experience</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
          Simulated Orbital Ascent
        </h1>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        <div className="md:col-span-6 rounded-xl cosmos-panel relative overflow-hidden min-h-[420px] flex items-end justify-center bg-gradient-to-t from-[#0b1730] via-[#070e20] to-[#03060f]">
          {/* Stars */}
          <div className="absolute inset-0 opacity-60 pointer-events-none" style={{ backgroundImage: 'radial-gradient(1px 1px at 20% 25%, #fff, transparent), radial-gradient(1.5px 1.5px at 72% 18%, #bae6fd, transparent), radial-gradient(1px 1px at 54% 40%, #fff, transparent), radial-gradient(1px 1px at 84% 52%, #e2e8f0, transparent)' }} />

          {/* Launch vehicle */}
          <div
            className="relative flex flex-col items-center transition-transform duration-150 mb-8"
            style={{ transform: `translateY(-${rocketOffsetPct * 3.8}px)` }}
          >
            <div className="w-6 h-8 bg-slate-200 rounded-t-full border border-slate-400" />
            <div className="w-7 h-16 bg-slate-100 border-x border-slate-400 flex items-center justify-center">
              <span className="text-[7px] font-mono font-bold text-slate-900 -rotate-90">COSMORA</span>
            </div>
            <div className="flex gap-1">
              <div className="w-2.5 h-10 bg-slate-300 rounded-b-sm" />
              <div className="w-4 h-12 bg-amber-600 rounded-b-sm" />
              <div className="w-2.5 h-10 bg-slate-300 rounded-b-sm" />
            </div>
            {(stage === 'liftoff' || stage === 'orbit') && (
              <div className="w-6 h-14 bg-gradient-to-b from-amber-200 via-orange-500 to-transparent rounded-b-full animate-rocket-flame" />
            )}
          </div>

          <div className="absolute bottom-0 inset-x-0 h-8 bg-slate-900 border-t border-slate-700/60 flex items-center justify-center text-[10px] font-mono text-slate-400">
            Launch Pad 39A — Simulated Trajectory
          </div>
        </div>

        <div className="md:col-span-6 rounded-xl cosmos-panel p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono text-amber-300 uppercase">
              {stage === 'ready'
                ? 'Launch Vehicle Ready'
                : stage === 'countdown'
                  ? `T-Minus ${count} Seconds`
                  : stage === 'liftoff'
                    ? 'Main Engine Thrust Active'
                    : 'Low-Earth Orbit Inserted'}
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              Deep Space Heavy Ascent
            </h2>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              Experience a simplified gravity-turn ascent to 200 km parking orbit with simulated altitude and orbital velocity telemetry.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-[#050a18] border border-slate-700/40 p-4">
                <div className="text-[11px] font-mono text-slate-400 uppercase">Altitude</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-cyan-300 tabular-nums">
                  {altitudeKm} km
                </div>
              </div>
              <div className="rounded-lg bg-[#050a18] border border-slate-700/40 p-4">
                <div className="text-[11px] font-mono text-slate-400 uppercase">Velocity</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-amber-300 tabular-nums">
                  {velocityKmS.toFixed(2)} km/s
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={startLaunch}
            disabled={stage === 'countdown' || stage === 'liftoff'}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-sm hover:bg-cyan-300 disabled:opacity-50"
          >
            <Rocket className="w-4 h-4" />
            {stage === 'orbit' ? 'Relaunch Simulation' : stage === 'ready' ? 'Start Launch Sequence' : 'Launching…'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------- MY PROFILE & FIREBASE SYNC -------------------- */
export const ProfileView: React.FC<{
  user: { uid: string; displayName: string | null; email: string | null } | null;
  favorites: FavoriteRecord[];
  history: HistoryRecord[];
  quizProgress: QuizProgressRecord[];
  preferences: UserPreferences;
  onUpdatePreferences: (prefs: Partial<UserPreferences>) => void;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onSelectMission: (missionId: string) => void;
  onNavigate: (page: NavPage) => void;
}> = ({
  user,
  favorites,
  history,
  quizProgress,
  preferences,
  onUpdatePreferences,
  onGoogleSignIn,
  onSignOut,
  onSelectMission,
  onNavigate,
}) => {
  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-8 pt-24 pb-20">
      <div className="pb-6 border-b border-slate-700/35 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono tracking-[0.18em] text-cyan-300 uppercase">My Profile</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            {user ? user.displayName || 'COSMORA Explorer' : 'Explorer Account & Preferences'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {user
              ? `${user.email || ''} · Synced with Firebase Firestore`
              : 'Exploring as guest. Sign in with Google to save favorites, history, and badges across devices.'}
          </p>
        </div>
        {user ? (
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg cosmos-panel text-xs font-medium text-slate-200 hover:border-rose-400/60 hover:text-rose-200"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={onGoogleSignIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-400 text-slate-950 text-xs font-semibold hover:bg-cyan-300"
          >
            <LogIn className="w-4 h-4" />
            Sign In with Google
          </button>
        )}
      </div>

      {/* Preferences */}
      <div className="mt-6 rounded-xl cosmos-panel p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <div className="text-xs font-mono uppercase text-slate-400">Distance Unit</div>
          <div className="mt-2 flex gap-1.5">
            {(['km', 'au', 'ly'] as DistanceUnit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onUpdatePreferences({ distanceUnit: u })}
                className={`px-3 py-1.5 rounded-md text-xs font-mono uppercase ${
                  preferences.distanceUnit === u
                    ? 'bg-cyan-400 text-slate-950 font-semibold'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            Example: {formatDistance(24800000000, preferences.distanceUnit)}
          </div>
        </div>

        <div className="flex items-center justify-between md:flex-col md:items-start gap-2">
          <div className="text-xs font-mono uppercase text-slate-400">Performance Mode</div>
          <button
            type="button"
            onClick={() => onUpdatePreferences({ reducedEffects: !preferences.reducedEffects })}
            className="px-4 py-1.5 rounded-md bg-slate-800 border border-slate-600/50 text-xs text-slate-100 hover:border-cyan-400/60"
          >
            {preferences.reducedEffects ? 'Reduced Effects: On' : 'Full 3D Effects: On'}
          </button>
        </div>

        <div className="flex items-center justify-between md:flex-col md:items-start gap-2">
          <div className="text-xs font-mono uppercase text-slate-400">Space Audio</div>
          <button
            type="button"
            onClick={() => onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })}
            className="px-4 py-1.5 rounded-md bg-slate-800 border border-slate-600/50 text-xs text-slate-100 hover:border-cyan-400/60"
          >
            {preferences.soundEnabled ? 'Sound Effects: On' : 'Sound Effects: Muted'}
          </button>
        </div>
      </div>

      {/* Saved Favorites, Badges, History */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-xl cosmos-panel p-5">
          <h2 className="font-display text-base font-semibold text-white">My Favorites ({favorites.length})</h2>
          {favorites.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">Bookmark missions from the Mission Directory to see them here.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {favorites.map((f) => (
                <li key={f.missionId} className="flex items-center justify-between text-sm py-1.5 border-b border-slate-700/30 last:border-0">
                  <button
                    type="button"
                    onClick={() => onSelectMission(f.missionId)}
                    className="text-slate-100 hover:text-cyan-300 text-left"
                  >
                    {f.missionName}
                  </button>
                  <span className="text-[11px] font-mono text-slate-500">{f.agency}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl cosmos-panel p-5">
          <h2 className="font-display text-base font-semibold text-white">Earned Badges ({quizProgress.length})</h2>
          {quizProgress.length === 0 ? (
            <div className="mt-3">
              <p className="text-xs text-slate-400">Complete a Space Quiz to unlock explorer badges.</p>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="mt-3 text-xs font-semibold text-cyan-300 hover:underline"
              >
                Take a Quiz →
              </button>
            </div>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {quizProgress.map((q) => (
                <li key={q.quizId} className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 text-amber-300">
                    <CheckCircle2 className="w-4 h-4" />
                    {q.badgeName}
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {q.bestScore}/{q.totalQuestions}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl cosmos-panel p-5">
          <h2 className="font-display text-base font-semibold text-white">Exploration History ({history.length})</h2>
          {history.length === 0 ? (
            <p className="mt-3 text-xs text-slate-400">Visited missions and mind maps will be recorded here.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {history.slice(0, 8).map((h) => (
                <li key={h.id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-700/30 last:border-0">
                  <button
                    type="button"
                    onClick={() => onSelectMission(h.missionId)}
                    className="text-slate-200 hover:text-cyan-300 text-left"
                  >
                    {h.missionName}
                  </button>
                  <span className="font-mono text-slate-500">{h.section}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
