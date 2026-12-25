import type { DistanceUnit } from '../types/cosmora';

export const AU_IN_KM = 149597870.7;
export const LIGHT_YEAR_IN_KM = 9460730472580.8;
export const SPEED_OF_LIGHT_KM_S = 299792.458;

export function formatDistance(km: number, unit: DistanceUnit): string {
  if (!Number.isFinite(km)) return '—';
  if (unit === 'au') {
    const au = km / AU_IN_KM;
    return `${au >= 1 ? au.toFixed(2) : au.toFixed(4)} AU`;
  }
  if (unit === 'ly') {
    const ly = km / LIGHT_YEAR_IN_KM;
    if (ly < 0.0001) {
      return `${(km / SPEED_OF_LIGHT_KM_S).toFixed(1)} lt-s`;
    }
    return `${ly.toFixed(6)} ly`;
  }
  if (km >= 1e9) return `${(km / 1e9).toFixed(3)} B km`;
  if (km >= 1e6) return `${(km / 1e6).toFixed(2)} M km`;
  return `${Math.round(km).toLocaleString()} km`;
}

export function formatLightTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '—';
  if (seconds < 60) return `${seconds.toFixed(2)} sec`;
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function calculateLightDelay(distanceKm: number): {
  oneWaySeconds: number;
  roundTripSeconds: number;
} {
  const oneWaySeconds = distanceKm / SPEED_OF_LIGHT_KM_S;
  return {
    oneWaySeconds,
    roundTripSeconds: oneWaySeconds * 2,
  };
}

export function calculateMissionDuration(launchDateIso: string, referenceYear?: number): string {
  const start = new Date(launchDateIso);
  const end = referenceYear
    ? new Date(Date.UTC(Math.floor(referenceYear), Math.floor((referenceYear % 1) * 12), 15))
    : new Date();
  if (end.getTime() < start.getTime()) return 'Pre-launch';
  const diffDays = Math.floor((end.getTime() - start.getTime()) / 86400000);
  const years = Math.floor(diffDays / 365.25);
  const months = Math.floor((diffDays % 365.25) / 30.4375);
  if (years === 0) return `${months} mo`;
  return `${years} yr ${months} mo`;
}
