import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import gsap from 'gsap';
import { ArrowRight, Compass, Globe, Rocket, Search, Sparkles } from 'lucide-react';
import { MISSIONS } from './data/missions';
import { PLANETS } from './data/planets';
import { COSMIC_CATALOG, findCosmicObjectById } from './data/universeCatalog';
import {
  IMG_ARTEMIS,
  IMG_MARS,
  IMG_NEBULA,
  IMG_SATURN,
} from './data/gallery';
import { spaceAudio } from './lib/audio';
import {
  auth,
  ensureUserProfile,
  fetchFavorites,
  fetchHistory,
  fetchQuizProgress,
  googleProvider,
  logExplorationVisit,
  saveQuizResult,
  saveUserPreferences,
  toggleFavoriteMission,
} from './lib/firebase';
import type {
  CosmicObject,
  CosmicScale,
  FavoriteRecord,
  HistoryRecord,
  MissionRecord,
  NavPage,
  QuizProgressRecord,
  UserPreferences,
} from './types/cosmora';
import { ErrorBoundary } from './components/ErrorBoundary';
import { UniverseScene } from './components/three/UniverseScene';
import { Navbar } from './components/Navbar';
import { LoginOverlay } from './components/LoginOverlay';
import { ExploreDock } from './components/ExploreDock';
import { CosmicInspector } from './components/CosmicInspector';
import { MissionDirectory } from './components/MissionDirectory';
import { MissionControl } from './components/MissionControl';
import { TrackingView } from './components/TrackingView';
import { AIAssistantPanel } from './components/AIAssistantPanel';
import {
  GalleryView,
  LaunchExperienceView,
  PlanetExplorerView,
  ProfileView,
  QuizView,
  SpaceNewsView,
} from './components/ToolsAndExploreViews';

const PANORAMAS = [
  { id: 'nebula', label: 'Deep Space Nebula', src: IMG_NEBULA },
  { id: 'saturn', label: 'Saturn Ring Plane', src: IMG_SATURN },
  { id: 'mars', label: 'Jezero Crater Horizon', src: IMG_MARS },
  { id: 'moon', label: 'Lunar Orbit Earthrise', src: IMG_ARTEMIS },
];

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [enteredUniverse, setEnteredUniverse] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const [page, setPage] = useState<NavPage>('home');
  const [selectedMissionId, setSelectedMissionId] = useState<string>('voyager-1');
  const [cosmicScale, setCosmicScale] = useState<CosmicScale>('solar-system');
  const [inspectedObject, setInspectedObject] = useState<CosmicObject | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [timeYear, setTimeYear] = useState<number>(2026);
  const [paused, setPaused] = useState(false);
  const [showOrbits, setShowOrbits] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [resolvingObject, setResolvingObject] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [panoId, setPanoId] = useState('nebula');
  const [aiPrompt, setAiPrompt] = useState<{ topic: string; context: string } | null>(null);

  const [preferences, setPreferences] = useState<UserPreferences>({
    reducedEffects: false,
    soundEnabled: false,
    distanceUnit: 'km',
  });
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [quizProgress, setQuizProgress] = useState<QuizProgressRecord[]>([]);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((f) => f.missionId)),
    [favorites],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        setEnteredUniverse(true);
        try {
          const [prefs, favs, hist, qz] = await Promise.all([
            ensureUserProfile(fbUser.uid, fbUser.displayName || 'Explorer', fbUser.email, fbUser.photoURL),
            fetchFavorites(fbUser.uid),
            fetchHistory(fbUser.uid),
            fetchQuizProgress(fbUser.uid),
          ]);
          setPreferences(prefs);
          setFavorites(favs);
          setHistory(hist);
          setQuizProgress(qz);
        } catch (err) {
          console.error('[COSMORA Sync]', err);
        }
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    spaceAudio.setEnabled(preferences.soundEnabled);
    document.documentElement.classList.toggle('reduced-effects', preferences.reducedEffects);
  }, [preferences.soundEnabled, preferences.reducedEffects]);

  useEffect(() => {
    if (!enteredUniverse || preferences.reducedEffects) return;
    gsap.fromTo(
      '#cosmora-stage',
      { opacity: 0.72, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform' },
    );
  }, [page, enteredUniverse, preferences.reducedEffects]);

  const navigateWithTransition = useCallback((target: NavPage) => {
    spaceAudio.playSelect();
    setPage(target);
    if (target === 'explore' || target === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setTransitioning(true);
      window.setTimeout(() => {
        setEnteredUniverse(true);
        setPage('explore');
        setTransitioning(false);
      }, 650);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGuestExplore = () => {
    spaceAudio.playSelect();
    setTransitioning(true);
    window.setTimeout(() => {
      setEnteredUniverse(true);
      setPage('explore');
      setTransitioning(false);
    }, 550);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setFavorites([]);
    setHistory([]);
    setQuizProgress([]);
    setPage('home');
    setEnteredUniverse(false);
  };

  const handleUpdatePreferences = async (patch: Partial<UserPreferences>) => {
    const next = { ...preferences, ...patch };
    setPreferences(next);
    if (user) {
      try {
        await saveUserPreferences(user.uid, patch);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleFavorite = async (mission: MissionRecord) => {
    spaceAudio.playSelect();
    const isFav = favoriteIds.has(mission.id);
    setFavorites((prev) =>
      isFav
        ? prev.filter((f) => f.missionId !== mission.id)
        : [
            ...prev,
            {
              ownerId: user?.uid || 'guest',
              missionId: mission.id,
              missionName: mission.name,
              agency: mission.agency,
              category: mission.category,
            },
          ],
    );
    if (user) {
      try {
        await toggleFavoriteMission(user.uid, mission, isFav);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSelectMission = async (missionId: string) => {
    const mission = MISSIONS.find((m) => m.id === missionId);
    if (!mission) return;
    setSelectedMissionId(mission.id);
    setInspectedObject(null);
    navigateWithTransition('mission-control');
    setHistory((prev) => [
      {
        id: `${mission.id}_${Date.now()}`,
        ownerId: user?.uid || 'guest',
        missionId: mission.id,
        missionName: mission.name,
        section: 'Mission Control',
        visitedAt: new Date().toISOString(),
      },
      ...prev.filter((h) => h.missionId !== mission.id).slice(0, 19),
    ]);
    if (user) {
      try {
        await logExplorationVisit(user.uid, mission.id, mission.name, 'Mission Control');
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleCompleteQuiz = async (
    quizId: string,
    missionId: string,
    score: number,
    totalQuestions: number,
    badgeName: string,
  ) => {
    setQuizProgress((prev) => {
      const existing = prev.find((q) => q.quizId === quizId);
      if (existing && existing.bestScore >= score) return prev;
      return [
        ...prev.filter((q) => q.quizId !== quizId),
        {
          ownerId: user?.uid || 'guest',
          quizId,
          missionId,
          bestScore: score,
          totalQuestions,
          badgeName,
          completedAt: new Date().toISOString(),
        },
      ];
    });
    if (user) {
      try {
        await saveQuizResult(user.uid, quizId, missionId, score, totalQuestions, badgeName);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAskAI = (topic: string, context: string) => {
    setAiPrompt({ topic, context });
    navigateWithTransition('ai');
  };

  const handleInspectCosmicObject = (obj: CosmicObject | null) => {
    spaceAudio.playSelect();
    setResolveError(null);
    setInspectedObject(obj);
    if (obj) {
      setCosmicScale(obj.scale);
      setFocusId(null);
    }
  };

  // Universal live AI search for ANY astronomical object beyond our built-in catalog
  const handleResolveUnknownObject = async (queryText: string) => {
    const q = queryText.trim();
    if (!q || resolvingObject) return;
    setResolvingObject(true);
    setResolveError(null);
    try {
      const resp = await fetch('/api/universe/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const json = (await resp.json()) as { object?: CosmicObject; error?: string };
      if (!resp.ok || !json.object) {
        throw new Error(json.error || `Could not resolve "${q}".`);
      }
      setSearchTerm('');
      handleInspectCosmicObject(json.object);
    } catch (err) {
      setResolveError(err instanceof Error ? err.message : 'Unable to look up that object.');
    } finally {
      setResolvingObject(false);
    }
  };

  const handleSceneSelect = (id: string, type: 'planet' | 'spacecraft' | 'cosmic') => {
    spaceAudio.playSelect();
    if (type === 'cosmic') {
      const found = findCosmicObjectById(id);
      if (found) handleInspectCosmicObject(found);
      return;
    }
    if (id === 'sun' && cosmicScale === 'interstellar') {
      setCosmicScale('solar-system');
      setFocusId('sun');
      return;
    }
    setInspectedObject(null);
    setFocusId(id);
    if (type === 'spacecraft') {
      setSelectedMissionId(id);
    }
  };

  // Universal search across Solar System planets, missions, moons, exoplanets, stars, nebulae, black holes, galaxies & quasars
  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    const cHits = COSMIC_CATALOG.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.classification.toLowerCase().includes(q) ||
        c.locationLabel.toLowerCase().includes(q),
    )
      .slice(0, 5)
      .map((c) => ({
        id: c.id,
        label: c.name,
        sub: `${c.distanceLabel} · ${c.classification}`,
        kind: 'cosmic' as const,
        cosmic: c,
      }));
    const pHits = PLANETS.filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map((p) => ({
        id: p.id,
        label: p.name,
        sub: `${p.classification} · Solar System`,
        kind: 'planet' as const,
      }));
    const mHits = MISSIONS.filter((m) => m.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map((m) => ({
        id: m.id,
        label: m.name,
        sub: `${m.agency} · Mission`,
        kind: 'mission' as const,
      }));
    return [...cHits, ...pHits, ...mHits].slice(0, 7);
  }, [searchTerm]);

  const activeMission = MISSIONS.find((m) => m.id === selectedMissionId) || MISSIONS[0];
  const sceneMode = !enteredUniverse
    ? 'login'
    : page === 'explore' || page === 'home'
      ? 'explore'
      : page === 'view360'
        ? 'view360'
        : 'background';

  const activePano = PANORAMAS.find((p) => p.id === panoId) || PANORAMAS[0];

  return (
    <ErrorBoundary>
      <div className="relative min-h-screen text-slate-100">
        <UniverseScene
          mode={sceneMode}
          cosmicScale={cosmicScale}
          inspectedObject={inspectedObject}
          focusId={focusId}
          timeYear={timeYear}
          paused={paused}
          showOrbits={showOrbits}
          reducedEffects={preferences.reducedEffects}
          panoramaImage={activePano.src}
          onSelectObject={handleSceneSelect}
          onFocusCleared={() => setFocusId(null)}
        />

        {transitioning && (
          <div className="fixed inset-0 z-50 bg-[#04070f]/95 flex flex-col items-center justify-center gap-4">
            <Rocket className="w-8 h-8 text-cyan-300 animate-bounce" />
            <div className="font-display text-lg tracking-widest text-white">
              Entering the COSMORA Universe…
            </div>
          </div>
        )}

        {!authReady && (
          <div className="fixed inset-0 z-50 bg-[#04070f] flex items-center justify-center">
            <div className="font-mono text-xs text-cyan-300 tracking-widest uppercase">
              Initializing Deep Space Telemetry…
            </div>
          </div>
        )}

        {authReady && !enteredUniverse && (
          <LoginOverlay
            authLoading={authLoading}
            authError={authError}
            onGoogleSignIn={handleGoogleSignIn}
            onGuestExplore={handleGuestExplore}
          />
        )}

        {authReady && enteredUniverse && (
          <>
            <Navbar
              currentPage={page}
              onNavigate={navigateWithTransition}
              userDisplayName={user?.displayName || null}
            />

            <main id="cosmora-stage" className="relative z-10 min-h-screen">
              {(page === 'home' || page === 'explore') && (
                <>
                  {/* Top-left universal search for ANY object in the known universe */}
                  <div className="fixed top-20 left-5 lg:left-8 z-20 w-[min(360px,calc(100vw-40px))]">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (searchResults.length > 0 && searchResults[0].kind === 'cosmic' && searchResults[0].cosmic) {
                          setSearchTerm('');
                          handleInspectCosmicObject(searchResults[0].cosmic);
                        } else if (searchResults.length > 0 && searchResults[0].kind === 'planet') {
                          setSearchTerm('');
                          setInspectedObject(null);
                          setCosmicScale('solar-system');
                          setFocusId(searchResults[0].id);
                        } else if (searchResults.length > 0 && searchResults[0].kind === 'mission') {
                          setSearchTerm('');
                          handleSelectMission(searchResults[0].id);
                        } else {
                          handleResolveUnknownObject(searchTerm);
                        }
                      }}
                      className="relative"
                    >
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => {
                          setSearchTerm(e.target.value);
                          setResolveError(null);
                        }}
                        placeholder="Search ANY star, exoplanet, galaxy, nebula, black hole…"
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg cosmos-panel text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
                      />

                      {searchTerm.trim().length > 0 && (
                        <div className="absolute mt-1.5 inset-x-0 rounded-lg cosmos-panel-elevated overflow-hidden">
                          {searchResults.map((hit) => (
                            <button
                              key={`${hit.kind}-${hit.id}`}
                              type="button"
                              onClick={() => {
                                setSearchTerm('');
                                if (hit.kind === 'cosmic' && hit.cosmic) {
                                  handleInspectCosmicObject(hit.cosmic);
                                } else if (hit.kind === 'planet') {
                                  setInspectedObject(null);
                                  setCosmicScale('solar-system');
                                  setFocusId(hit.id);
                                } else {
                                  handleSelectMission(hit.id);
                                }
                              }}
                              className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-cyan-500/15 flex items-center justify-between gap-3 border-b border-slate-700/30 last:border-0"
                            >
                              <span className="font-medium text-white truncate">{hit.label}</span>
                              <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap shrink-0 max-w-[160px] truncate">
                                {hit.sub}
                              </span>
                            </button>
                          ))}

                          {/* Dynamic live AI resolver button for ANYTHING beyond the built-in catalog */}
                          <button
                            type="button"
                            disabled={resolvingObject}
                            onClick={() => handleResolveUnknownObject(searchTerm)}
                            className="w-full text-left px-3.5 py-2.5 text-xs bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 flex items-center gap-2 font-medium disabled:opacity-60"
                          >
                            <Sparkles className={`w-3.5 h-3.5 shrink-0 ${resolvingObject ? 'animate-spin' : ''}`} />
                            <span className="truncate">
                              {resolvingObject
                                ? `Locating “${searchTerm}” in the universe…`
                                : `Find anywhere in universe: “${searchTerm}” (AI Lookup)`}
                            </span>
                          </button>
                        </div>
                      )}
                    </form>

                    {resolveError && (
                      <div className="mt-2 rounded-lg bg-rose-950/75 border border-rose-500/40 px-3 py-2 text-[11px] text-rose-200">
                        {resolveError}
                      </div>
                    )}

                    {/* Quick hint tags under search when no object is selected */}
                    {!inspectedObject && !focusId && !searchTerm && (
                      <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-mono text-slate-400">
                        <span>Try:</span>
                        {['TON 618', 'TRAPPIST-1e', 'Betelgeuse', 'Andromeda', 'Pillars of Creation'].map((sample) => (
                          <button
                            key={sample}
                            type="button"
                            onClick={() => {
                              const match = COSMIC_CATALOG.find((c) => c.name.toLowerCase().includes(sample.toLowerCase()));
                              if (match) handleInspectCosmicObject(match);
                              else setSearchTerm(sample);
                            }}
                            className="text-cyan-300/90 hover:text-cyan-200 hover:underline"
                          >
                            {sample}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Contextual quick-open card for clicked 3D spacecraft */}
                    {!inspectedObject && focusId && MISSIONS.some((m) => m.id === focusId) && (
                      <div className="mt-2.5 rounded-lg cosmos-panel-elevated p-3.5">
                        <div className="text-[11px] font-mono text-cyan-300">Selected Spacecraft</div>
                        <div className="font-display text-sm font-semibold text-white mt-0.5">
                          {MISSIONS.find((m) => m.id === focusId)?.name}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectMission(focusId)}
                          className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                        >
                          Open Mission Control
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Top-right Browse Missions button (only when Cosmic Inspector isn't open) */}
                  {!inspectedObject && (
                    <div className="hidden md:flex fixed top-20 right-8 z-20 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigateWithTransition('missions')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg cosmos-panel text-xs font-medium text-slate-100 hover:border-cyan-400/60"
                      >
                        <Compass className="w-3.5 h-3.5 text-cyan-300" />
                        Browse Missions
                      </button>
                    </div>
                  )}

                  {/* Dynamic 3D Cosmic Object Inspector */}
                  {inspectedObject && (
                    <CosmicInspector
                      object={inspectedObject}
                      onClose={() => setInspectedObject(null)}
                      onAskAI={handleAskAI}
                      onOpenMission={handleSelectMission}
                    />
                  )}

                  <ExploreDock
                    cosmicScale={cosmicScale}
                    inspectedObject={inspectedObject}
                    focusId={focusId}
                    timeYear={timeYear}
                    paused={paused}
                    showOrbits={showOrbits}
                    soundEnabled={preferences.soundEnabled}
                    reducedEffects={preferences.reducedEffects}
                    onChangeScale={setCosmicScale}
                    onInspectCosmic={handleInspectCosmicObject}
                    onFocus={setFocusId}
                    onChangeTimeYear={setTimeYear}
                    onTogglePause={() => setPaused((p) => !p)}
                    onToggleOrbits={() => setShowOrbits((o) => !o)}
                    onToggleSound={() => handleUpdatePreferences({ soundEnabled: !preferences.soundEnabled })}
                    onToggleReducedEffects={() =>
                      handleUpdatePreferences({ reducedEffects: !preferences.reducedEffects })
                    }
                    onNavigate={navigateWithTransition}
                  />
                </>
              )}

              {page === 'view360' && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 w-[min(680px,94vw)] rounded-xl cosmos-panel-elevated p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-300">
                      <Globe className="w-3.5 h-3.5" />
                      360° Panoramic Space View — Drag to look around
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PANORAMAS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPanoId(p.id)}
                          className={`px-3 py-1.5 rounded-md text-xs ${
                            panoId === p.id
                              ? 'bg-cyan-400 text-slate-950 font-semibold'
                              : 'bg-slate-800 text-slate-200 hover:text-white'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateWithTransition('explore')}
                    className="px-4 py-2 rounded-lg border border-slate-600/60 text-xs text-slate-200 hover:border-cyan-400/60 whitespace-nowrap shrink-0"
                  >
                    Exit 360°
                  </button>
                </div>
              )}

              {page === 'missions' && (
                <MissionDirectory
                  favoriteIds={favoriteIds}
                  onToggleFavorite={handleToggleFavorite}
                  onSelectMission={handleSelectMission}
                />
              )}

              {page === 'mission-control' && (
                <MissionControl
                  mission={activeMission}
                  distanceUnit={preferences.distanceUnit}
                  isFavorite={favoriteIds.has(activeMission.id)}
                  onToggleFavorite={() => handleToggleFavorite(activeMission)}
                  onBackToMissions={() => navigateWithTransition('missions')}
                  onFocusIn3D={(fid) => {
                    setInspectedObject(null);
                    setCosmicScale('solar-system');
                    setFocusId(fid);
                    navigateWithTransition('explore');
                  }}
                  onAskAI={handleAskAI}
                  onLogSection={(section) => {
                    if (user) {
                      logExplorationVisit(user.uid, activeMission.id, activeMission.name, section).catch(() => {});
                    }
                  }}
                />
              )}

              {page === 'tracking' && (
                <TrackingView
                  timeYear={timeYear}
                  onChangeTimeYear={setTimeYear}
                  distanceUnit={preferences.distanceUnit}
                  onSelectMission={handleSelectMission}
                />
              )}

              {page === 'ai' && (
                <AIAssistantPanel
                  initialMissionId={selectedMissionId}
                  initialPrompt={aiPrompt}
                  onClearInitialPrompt={() => setAiPrompt(null)}
                />
              )}

              {page === 'news' && <SpaceNewsView />}

              {page === 'planets' && (
                <PlanetExplorerView
                  onFocusIn3D={(pid) => {
                    setInspectedObject(null);
                    setCosmicScale('solar-system');
                    setFocusId(pid);
                    navigateWithTransition('explore');
                  }}
                />
              )}

              {page === 'gallery' && <GalleryView onSelectMission={handleSelectMission} />}

              {page === 'quiz' && (
                <QuizView progress={quizProgress} onCompleteQuiz={handleCompleteQuiz} />
              )}

              {page === 'launch' && <LaunchExperienceView />}

              {page === 'profile' && (
                <ProfileView
                  user={
                    user
                      ? { uid: user.uid, displayName: user.displayName, email: user.email }
                      : null
                  }
                  favorites={favorites}
                  history={history}
                  quizProgress={quizProgress}
                  preferences={preferences}
                  onUpdatePreferences={handleUpdatePreferences}
                  onGoogleSignIn={handleGoogleSignIn}
                  onSignOut={handleSignOut}
                  onSelectMission={handleSelectMission}
                  onNavigate={navigateWithTransition}
                />
              )}
            </main>
          </>
        )}
      </div>
    </ErrorBoundary>
  );
}
