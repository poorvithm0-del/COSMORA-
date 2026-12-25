export type DataAccuracyLabel = 'Live' | 'Latest available' | 'Calculated' | 'Predicted';

export type DistanceUnit = 'km' | 'au' | 'ly';

export type NavPage =
  | 'home'
  | 'explore'
  | 'missions'
  | 'mission-control'
  | 'tracking'
  | 'ai'
  | 'news'
  | 'profile'
  | 'planets'
  | 'gallery'
  | 'quiz'
  | 'launch'
  | 'view360';

export type MissionCategory =
  | 'Deep Space'
  | 'Planetary'
  | 'Moon'
  | 'Space Telescopes'
  | 'Earth Observation'
  | 'Spacecraft & Satellites';

export type MissionControlTab =
  | 'overview'
  | 'tracking'
  | 'mindmap'
  | 'timeline'
  | 'communication'
  | 'instruments'
  | 'gallery';

export interface MindMapChildNode {
  id: string;
  title: string;
  summary: string;
  detail: string;
  keyFacts: string[];
  metric?: { label: string; value: string };
}

export interface MindMapBranch {
  id: string;
  title: string;
  shortLabel: string;
  angleDeg: number;
  color: string;
  summary: string;
  detail: string;
  image?: string;
  keyFacts: string[];
  metric?: { label: string; value: string };
  children: MindMapChildNode[];
}

export interface MissionTimelineEvent {
  year: number;
  dateLabel: string;
  title: string;
  description: string;
  type: 'Historical' | 'Calculated' | 'Predicted';
}

export interface MissionInstrument {
  name: string;
  acronym: string;
  purpose: string;
  status: 'Active' | 'Standby' | 'Completed';
}

export interface MissionAnalyticsPoint {
  year: number;
  distanceAu: number;
  speedKmS: number;
  oneWayDelayMin: number;
  type: 'Historical' | 'Calculated' | 'Predicted';
}

export interface MissionRecord {
  id: string;
  name: string;
  agency: string;
  category: MissionCategory;
  destination: string;
  launchYear: number;
  launchDate: string;
  status: 'Active' | 'Interstellar' | 'Completed' | 'Operational' | 'En Route';
  shortDescription: string;
  overview: string;
  image?: string;
  schematicType: 'voyager' | 'jwst' | 'rover' | 'capsule' | 'orbiter' | 'station' | 'telescope';
  distanceFromEarthKm: number;
  distanceFromSunAu: number;
  speedKmS: number;
  powerSource: string;
  massKg: number;
  frequencyBand: string;
  dataLabel: DataAccuracyLabel;
  source: string;
  orbitFocusId: string;
  objectives: string[];
  achievements: string[];
  timeline: MissionTimelineEvent[];
  instruments: MissionInstrument[];
  mindMap: MindMapBranch[];
  analytics: MissionAnalyticsPoint[];
  galleryIds: string[];
}

export interface PlanetInfo {
  id: string;
  name: string;
  classification: string;
  distanceFromSunAu: number;
  orbitalPeriodDays: number;
  rotationHours: number;
  diameterKm: number;
  massEarths: number;
  gravityMs2: number;
  meanTempC: number;
  moonsCount: number;
  axialTiltDeg: number;
  color: string;
  atmosphere: string;
  summary: string;
  highlights: string[];
  sceneOrbitRadius: number;
  sceneRadius: number;
  sceneSpeed: number;
  hasRings?: boolean;
  image?: string;
}

export interface EphemerisSnapshot {
  missionId: string;
  dataLabel: DataAccuracyLabel;
  source: string;
  timestamp: string;
  epochYear: number;
  distanceFromEarthKm: number;
  distanceFromEarthAu: number;
  distanceFromSunAu: number;
  speedKmS: number;
  oneWayLightSeconds: number;
  roundTripLightSeconds: number;
  vectorKm: { x: number; y: number; z: number };
}

export interface SatelliteState {
  id: string;
  name: string;
  noradId: number;
  agency: string;
  purpose: string;
  latitudeDeg: number;
  longitudeDeg: number;
  altitudeKm: number;
  velocityKmS: number;
  dataLabel: DataAccuracyLabel;
  source: string;
  timestamp: string;
}

export interface SpaceNewsItem {
  id: string;
  title: string;
  url: string;
  sourceName: string;
  summary: string;
  publishedAt: string;
  dataLabel: DataAccuracyLabel;
}

export interface GalleryDiscovery {
  id: string;
  title: string;
  missionId: string;
  missionName: string;
  year: string;
  image?: string;
  accentColor: string;
  category: string;
  description: string;
  scienceTakeaway: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MissionQuiz {
  id: string;
  missionId: string;
  title: string;
  badgeName: string;
  description: string;
  questions: QuizQuestion[];
}

export interface FavoriteRecord {
  ownerId: string;
  missionId: string;
  missionName: string;
  agency: string;
  category: string;
  createdAt?: string;
}

export interface HistoryRecord {
  id: string;
  ownerId: string;
  missionId: string;
  missionName: string;
  section: string;
  visitedAt?: string;
}

export interface QuizProgressRecord {
  ownerId: string;
  quizId: string;
  missionId: string;
  bestScore: number;
  totalQuestions: number;
  badgeName: string;
  completedAt?: string;
}

export interface UserPreferences {
  reducedEffects: boolean;
  soundEnabled: boolean;
  distanceUnit: DistanceUnit;
}

export type CosmicScale = 'solar-system' | 'interstellar' | 'galactic' | 'extragalactic';

export type CosmicMorphology =
  | 'planet'
  | 'exoplanet'
  | 'moon'
  | 'star'
  | 'black-hole'
  | 'quasar'
  | 'nebula'
  | 'galaxy'
  | 'pulsar'
  | 'cluster'
  | 'comet';

export interface CosmicObject {
  id: string;
  name: string;
  classification: string;
  scale: CosmicScale;
  morphology: CosmicMorphology;
  distanceLabel: string;
  distanceLightYears: number;
  locationLabel: string;
  color: string;
  secondaryColor?: string;
  summary: string;
  highlights: string[];
  specs: Array<{ label: string; value: string }>;
  sourceLabel: 'Catalog Reference' | 'AI-Resolved';
  hasRings?: boolean;
  missionId?: string;
  scenePos?: [number, number, number];
}
