import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  FavoriteRecord,
  HistoryRecord,
  QuizProgressRecord,
  UserPreferences,
} from '../types/cosmora';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity verification check
export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

function safeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
}

function timestampToIso(ts: unknown): string | undefined {
  if (!ts) return undefined;
  if (typeof ts === 'string') return ts;
  if (typeof (ts as Timestamp).toDate === 'function') {
    return (ts as Timestamp).toDate().toISOString();
  }
  return undefined;
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string | null,
  photoURL: string | null,
): Promise<UserPreferences> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        reducedEffects: Boolean(data.reducedEffects),
        soundEnabled: Boolean(data.soundEnabled),
        distanceUnit:
          data.distanceUnit === 'au' || data.distanceUnit === 'ly' ? data.distanceUnit : 'km',
      };
    }
    const payload: Record<string, unknown> = {
      uid,
      displayName: (displayName || 'Space Explorer').slice(0, 100),
      reducedEffects: false,
      soundEnabled: false,
      distanceUnit: 'km',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (email) payload.email = email.slice(0, 200);
    if (photoURL) payload.photoURL = photoURL.slice(0, 500);
    await setDoc(ref, payload);
    return { reducedEffects: false, soundEnabled: false, distanceUnit: 'km' };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveUserPreferences(
  uid: string,
  prefs: Partial<UserPreferences>,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const updateData: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (typeof prefs.reducedEffects === 'boolean') updateData.reducedEffects = prefs.reducedEffects;
    if (typeof prefs.soundEnabled === 'boolean') updateData.soundEnabled = prefs.soundEnabled;
    if (prefs.distanceUnit) updateData.distanceUnit = prefs.distanceUnit;
    await updateDoc(ref, updateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchFavorites(uid: string): Promise<FavoriteRecord[]> {
  const path = `users/${uid}/favorites`;
  try {
    const q = query(collection(db, 'users', uid, 'favorites'), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ownerId: String(data.ownerId),
        missionId: String(data.missionId),
        missionName: String(data.missionName),
        agency: String(data.agency),
        category: String(data.category),
        createdAt: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleFavoriteMission(
  uid: string,
  mission: { id: string; name: string; agency: string; category: string },
  currentlyFavorite: boolean,
): Promise<void> {
  const mId = safeId(mission.id);
  const path = `users/${uid}/favorites/${mId}`;
  try {
    const ref = doc(db, 'users', uid, 'favorites', mId);
    if (currentlyFavorite) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        missionId: mId,
        missionName: mission.name.slice(0, 120),
        agency: mission.agency.slice(0, 60),
        category: mission.category.slice(0, 60),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, currentlyFavorite ? OperationType.DELETE : OperationType.CREATE, path);
  }
}

export async function fetchHistory(uid: string): Promise<HistoryRecord[]> {
  const path = `users/${uid}/history`;
  try {
    const q = query(collection(db, 'users', uid, 'history'), where('ownerId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: String(data.ownerId),
          missionId: String(data.missionId),
          missionName: String(data.missionName),
          section: String(data.section),
          visitedAt: timestampToIso(data.visitedAt),
        };
      })
      .sort((a, b) => (b.visitedAt || '').localeCompare(a.visitedAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function logExplorationVisit(
  uid: string,
  missionId: string,
  missionName: string,
  section: string,
): Promise<void> {
  const entryId = safeId(`${missionId}_${Date.now()}`);
  const path = `users/${uid}/history/${entryId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'history', entryId), {
      ownerId: uid,
      missionId: safeId(missionId),
      missionName: missionName.slice(0, 120),
      section: section.slice(0, 60),
      visitedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchQuizProgress(uid: string): Promise<QuizProgressRecord[]> {
  const path = `users/${uid}/quizProgress`;
  try {
    const q = query(collection(db, 'users', uid, 'quizProgress'), where('ownerId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ownerId: String(data.ownerId),
        quizId: String(data.quizId),
        missionId: String(data.missionId),
        bestScore: Number(data.bestScore || 0),
        totalQuestions: Number(data.totalQuestions || 1),
        badgeName: String(data.badgeName),
        completedAt: timestampToIso(data.completedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveQuizResult(
  uid: string,
  quizId: string,
  missionId: string,
  score: number,
  totalQuestions: number,
  badgeName: string,
): Promise<void> {
  const qId = safeId(quizId);
  const path = `users/${uid}/quizProgress/${qId}`;
  try {
    const ref = doc(db, 'users', uid, 'quizProgress', qId);
    const snap = await getDoc(ref);
    const boundedScore = Math.max(0, Math.min(totalQuestions, Math.round(score)));
    if (snap.exists()) {
      const prev = Number(snap.data().bestScore || 0);
      if (boundedScore > prev) {
        await updateDoc(ref, {
          bestScore: boundedScore,
          badgeName: badgeName.slice(0, 80),
          updatedAt: serverTimestamp(),
        });
      }
      return;
    }
    await setDoc(ref, {
      ownerId: uid,
      quizId: qId,
      missionId: safeId(missionId),
      bestScore: boundedScore,
      totalQuestions: Math.max(1, Math.min(50, Math.round(totalQuestions))),
      badgeName: badgeName.slice(0, 80),
      completedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
