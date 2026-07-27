import { StudySession, UserStats } from '../types';
import { SAMPLE_SESSIONS } from '../data/sampleMaterials';
import { 
  auth,
  db, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  deleteDoc,
  User 
} from './firebase';

export const FREE_CHAT_LIMIT = 5;
export const FREE_IMAGE_LIMIT = 3;

export const DEFAULT_USER_STATS: UserStats = {
  studyStreakDays: 0,
  lastStudyDate: new Date().toISOString().split('T')[0],
  totalMaterialsProcessed: 0,
  totalCardsMastered: 0,
  totalQuizzesCompleted: 0,
  totalMinutesStudied: 0,
  isPro: false,
  dailyChatCount: 0,
  dailyImageCount: 0,
  lastUsageDate: new Date().toISOString().split('T')[0],
};

// Helper to determine the active user ID (passed or currently logged in)
function getActiveUserId(providedUserId?: string): string | undefined {
  return providedUserId || auth.currentUser?.uid || undefined;
}

// --- ERROR HANDLING HELPER ---
function handleFirestoreError(error: unknown, opName: string) {
  console.error(`Firestore [${opName}] error:`, error);
}

// --- USER PROFILE FIRESTORE API ---

/**
 * Saves user account profile details in Firestore under `users/{userId}`
 */
export async function saveUserProfileInFirestore(user: User): Promise<void> {
  if (!user || !user.uid) return;
  try {
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, {
      uid: user.uid,
      email: user.email || null,
      displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'User'),
      photoURL: user.photoURL || null,
      isAnonymous: user.isAnonymous || false,
      lastLoginAt: new Date().toISOString(),
    }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, 'saveUserProfileInFirestore');
  }
}

// --- LOCAL STORAGE HELPERS ---

export function getSavedSessions(userId?: string): StudySession[] {
  try {
    const uid = getActiveUserId(userId);
    const key = uid ? `keyflow_ai_sessions_${uid}` : 'keyflow_ai_guest_sessions';
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed;
  } catch (err) {
    console.error('Error loading sessions from localStorage:', err);
    return [];
  }
}

export function checkAndResetDailyUsage(stats: UserStats): UserStats {
  const today = new Date().toISOString().split('T')[0];
  if (stats.lastUsageDate !== today) {
    stats.dailyChatCount = 0;
    stats.dailyImageCount = 0;
    stats.lastUsageDate = today;
  }
  return stats;
}

export function getUserStats(userId?: string): UserStats {
  try {
    const uid = getActiveUserId(userId);
    const key = uid ? `keyflow_ai_stats_${uid}` : 'keyflow_ai_guest_stats';
    const raw = localStorage.getItem(key);
    let stats: UserStats = raw ? JSON.parse(raw) : { ...DEFAULT_USER_STATS };
    stats = checkAndResetDailyUsage(stats);
    return stats;
  } catch {
    return { ...DEFAULT_USER_STATS };
  }
}

// --- FIRESTORE / HYBRID STORAGE API ---

/**
 * Loads all sessions for a specific user from Firestore.
 * Migrates local guest sessions if user has no Firestore records yet.
 */
export async function loadUserSessionsFromFirestore(userId?: string): Promise<StudySession[]> {
  const uid = getActiveUserId(userId);
  if (!uid) {
    return getSavedSessions();
  }

  try {
    const sessionsCol = collection(db, 'users', uid, 'sessions');
    const snapshot = await getDocs(sessionsCol);
    const sessions: StudySession[] = [];
    
    snapshot.forEach((docSnap) => {
      sessions.push(docSnap.data() as StudySession);
    });

    if (sessions.length > 0) {
      // Sort by lastStudiedAt or createdAt descending
      sessions.sort((a, b) => new Date(b.lastStudiedAt || b.createdAt).getTime() - new Date(a.lastStudiedAt || a.createdAt).getTime());
      
      // Cache in local storage specifically for this user account
      localStorage.setItem(`keyflow_ai_sessions_${uid}`, JSON.stringify(sessions));
      return sessions;
    } else {
      // Check if there are local guest sessions to migrate into newly signed up user's account
      const guestSessions = getSavedSessions(undefined);
      if (guestSessions.length > 0) {
        // Upload local guest sessions to Firestore for this account
        for (const sess of guestSessions) {
          const sessionRef = doc(db, 'users', uid, 'sessions', sess.id);
          await setDoc(sessionRef, sess, { merge: true });
        }
        localStorage.setItem(`keyflow_ai_sessions_${uid}`, JSON.stringify(guestSessions));
        localStorage.removeItem('keyflow_ai_guest_sessions');
        return guestSessions;
      }

      localStorage.setItem(`keyflow_ai_sessions_${uid}`, JSON.stringify([]));
      return [];
    }
  } catch (err) {
    handleFirestoreError(err, 'loadUserSessionsFromFirestore');
    return getSavedSessions(uid);
  }
}

/**
 * Loads user stats from Firestore.
 */
export async function loadUserStatsFromFirestore(userId?: string): Promise<UserStats> {
  const uid = getActiveUserId(userId);
  if (!uid) {
    return getUserStats();
  }

  try {
    const statsDocRef = doc(db, 'users', uid, 'userStats', 'stats');
    const snap = await getDoc(statsDocRef);
    if (snap.exists()) {
      const stats = snap.data() as UserStats;
      localStorage.setItem(`keyflow_ai_stats_${uid}`, JSON.stringify(stats));
      return stats;
    } else {
      // Check if guest stats exist
      const guestStats = getUserStats(undefined);
      const initialStats = (guestStats && guestStats.totalMaterialsProcessed > 0) ? guestStats : DEFAULT_USER_STATS;
      await setDoc(statsDocRef, initialStats);
      localStorage.setItem(`keyflow_ai_stats_${uid}`, JSON.stringify(initialStats));
      localStorage.removeItem('keyflow_ai_guest_stats');
      return initialStats;
    }
  } catch (err) {
    handleFirestoreError(err, 'loadUserStatsFromFirestore');
    return getUserStats(uid);
  }
}

/**
 * Save or update a study session.
 */
export async function saveSession(session: StudySession, userId?: string): Promise<void> {
  try {
    const uid = getActiveUserId(userId);
    const key = uid ? `keyflow_ai_sessions_${uid}` : 'keyflow_ai_guest_sessions';

    const sessions = getSavedSessions(uid);
    const existingIdx = sessions.findIndex(s => s.id === session.id);
    if (existingIdx >= 0) {
      sessions[existingIdx] = session;
    } else {
      sessions.unshift(session);
    }
    localStorage.setItem(key, JSON.stringify(sessions));

    if (uid) {
      const sessionRef = doc(db, 'users', uid, 'sessions', session.id);
      await setDoc(sessionRef, session, { merge: true });
    }

    await updateUserStatsOnActivity(uid);
  } catch (err) {
    handleFirestoreError(err, 'saveSession');
  }
}

/**
 * Delete a session.
 */
export async function deleteSession(id: string, userId?: string): Promise<StudySession[]> {
  try {
    const uid = getActiveUserId(userId);
    const key = uid ? `keyflow_ai_sessions_${uid}` : 'keyflow_ai_guest_sessions';
    const sessions = getSavedSessions(uid).filter(s => s.id !== id);
    localStorage.setItem(key, JSON.stringify(sessions));

    if (uid) {
      const sessionRef = doc(db, 'users', uid, 'sessions', id);
      await deleteDoc(sessionRef);
    }

    return sessions;
  } catch (err) {
    handleFirestoreError(err, 'deleteSession');
    return getSavedSessions(userId);
  }
}

/**
 * Update user stats on activity (streak, cards mastered, materials count).
 */
export async function updateUserStatsOnActivity(userId?: string): Promise<UserStats> {
  try {
    const uid = getActiveUserId(userId);
    const statsKey = uid ? `keyflow_ai_stats_${uid}` : 'keyflow_ai_guest_stats';
    const stats = getUserStats(uid);
    const today = new Date().toISOString().split('T')[0];
    const lastDate = stats.lastStudyDate;

    if (lastDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      if (lastDate === yesterday) {
        stats.studyStreakDays += 1;
      } else {
        stats.studyStreakDays = 1;
      }
      stats.lastStudyDate = today;
    }

    const sessions = getSavedSessions(uid);
    stats.totalMaterialsProcessed = sessions.length;
    
    let totalMastered = 0;
    sessions.forEach(s => {
      if (s.flashcards) {
        totalMastered += s.flashcards.filter(c => c.status === 'mastered').length;
      }
    });
    stats.totalCardsMastered = totalMastered;

    localStorage.setItem(statsKey, JSON.stringify(stats));

    if (uid) {
      const statsDocRef = doc(db, 'users', uid, 'userStats', 'stats');
      await setDoc(statsDocRef, stats, { merge: true });
    }

    return stats;
  } catch (err) {
    handleFirestoreError(err, 'updateUserStatsOnActivity');
    return getUserStats(userId);
  }
}

/**
 * Increment quiz count.
 */
export async function incrementQuizCount(userId?: string): Promise<void> {
  try {
    const uid = getActiveUserId(userId);
    const statsKey = uid ? `keyflow_ai_stats_${uid}` : 'keyflow_ai_guest_stats';
    const stats = getUserStats(uid);
    stats.totalQuizzesCompleted = (stats.totalQuizzesCompleted || 0) + 1;
    localStorage.setItem(statsKey, JSON.stringify(stats));

    if (uid) {
      const statsDocRef = doc(db, 'users', uid, 'userStats', 'stats');
      await setDoc(statsDocRef, { totalQuizzesCompleted: stats.totalQuizzesCompleted }, { merge: true });
    }
  } catch (e) {
    handleFirestoreError(e, 'incrementQuizCount');
  }
}

/**
 * RESET ALL PROGRESS in the app.
 * Clears local storage and removes all sessions & resets userStats in Firestore for the given user.
 */
export async function resetAllAppProgress(userId?: string): Promise<void> {
  try {
    const uid = getActiveUserId(userId);
    if (uid) {
      localStorage.removeItem(`keyflow_ai_sessions_${uid}`);
      localStorage.setItem(`keyflow_ai_stats_${uid}`, JSON.stringify(DEFAULT_USER_STATS));

      const sessionsCol = collection(db, 'users', uid, 'sessions');
      const snapshot = await getDocs(sessionsCol);
      const deletePromises = snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref));
      await Promise.all(deletePromises);

      const statsDocRef = doc(db, 'users', uid, 'userStats', 'stats');
      await setDoc(statsDocRef, DEFAULT_USER_STATS);
    } else {
      localStorage.removeItem('keyflow_ai_guest_sessions');
      localStorage.setItem('keyflow_ai_guest_stats', JSON.stringify(DEFAULT_USER_STATS));
    }
  } catch (err) {
    handleFirestoreError(err, 'resetAllAppProgress');
    throw err;
  }
}

export function exportDataAsJSON(userId?: string): string {
  const sessions = getSavedSessions(userId);
  const stats = getUserStats(userId);
  return JSON.stringify({ sessions, stats }, null, 2);
}

export function importDataFromJSON(jsonStr: string, userId?: string): boolean {
  try {
    const uid = getActiveUserId(userId);
    const parsed = JSON.parse(jsonStr);
    if (parsed.sessions && Array.isArray(parsed.sessions)) {
      const sessKey = uid ? `keyflow_ai_sessions_${uid}` : 'keyflow_ai_guest_sessions';
      const statsKey = uid ? `keyflow_ai_stats_${uid}` : 'keyflow_ai_guest_stats';

      localStorage.setItem(sessKey, JSON.stringify(parsed.sessions));
      if (parsed.stats) {
        localStorage.setItem(statsKey, JSON.stringify(parsed.stats));
      }

      if (uid) {
        // Sync imported sessions to Firestore
        parsed.sessions.forEach(async (sess: StudySession) => {
          const sessionRef = doc(db, 'users', uid, 'sessions', sess.id);
          await setDoc(sessionRef, sess, { merge: true });
        });
        if (parsed.stats) {
          const statsDocRef = doc(db, 'users', uid, 'userStats', 'stats');
          setDoc(statsDocRef, parsed.stats, { merge: true });
        }
      }
      return true;
    }
    return false;
  } catch (err) {
    console.error('Import error:', err);
    return false;
  }
}

// --- PRO PLAN & USAGE TRACKING API ---

export function checkChatUsageAllowed(userId?: string): { allowed: boolean; remaining: number; isPro: boolean; currentCount: number } {
  const stats = getUserStats(userId);
  if (stats.isPro) {
    return { allowed: true, remaining: 9999, isPro: true, currentCount: stats.dailyChatCount || 0 };
  }
  const currentCount = stats.dailyChatCount || 0;
  const remaining = Math.max(0, FREE_CHAT_LIMIT - currentCount);
  return { allowed: currentCount < FREE_CHAT_LIMIT, remaining, isPro: false, currentCount };
}

export async function incrementChatUsage(userId?: string): Promise<{ allowed: boolean; remaining: number; isPro: boolean; currentCount: number; updatedStats: UserStats }> {
  const uid = getActiveUserId(userId);
  const statsKey = uid ? `keyflow_ai_stats_${uid}` : 'keyflow_ai_guest_stats';
  const stats = getUserStats(uid);

  if (!stats.isPro) {
    const currentCount = stats.dailyChatCount || 0;
    if (currentCount >= FREE_CHAT_LIMIT) {
      return { allowed: false, remaining: 0, isPro: false, currentCount, updatedStats: stats };
    }
    stats.dailyChatCount = currentCount + 1;
  }

  localStorage.setItem(statsKey, JSON.stringify(stats));

  if (uid) {
    try {
      const statsDocRef = doc(db, 'users', uid, 'userStats', 'stats');
      await setDoc(statsDocRef, { dailyChatCount: stats.dailyChatCount, lastUsageDate: stats.lastUsageDate }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, 'incrementChatUsage');
    }
  }

  const remaining = stats.isPro ? 9999 : Math.max(0, FREE_CHAT_LIMIT - (stats.dailyChatCount || 0));
  return { allowed: true, remaining, isPro: !!stats.isPro, currentCount: stats.dailyChatCount || 0, updatedStats: stats };
}

export function checkImageUsageAllowed(userId?: string): { allowed: boolean; remaining: number; isPro: boolean; currentCount: number } {
  const stats = getUserStats(userId);
  if (stats.isPro) {
    return { allowed: true, remaining: 9999, isPro: true, currentCount: stats.dailyImageCount || 0 };
  }
  const currentCount = stats.dailyImageCount || 0;
  const remaining = Math.max(0, FREE_IMAGE_LIMIT - currentCount);
  return { allowed: currentCount < FREE_IMAGE_LIMIT, remaining, isPro: false, currentCount };
}

export async function incrementImageUsage(userId?: string): Promise<{ allowed: boolean; remaining: number; isPro: boolean; currentCount: number; updatedStats: UserStats }> {
  const uid = getActiveUserId(userId);
  const statsKey = uid ? `keyflow_ai_stats_${uid}` : 'keyflow_ai_guest_stats';
  const stats = getUserStats(uid);

  if (!stats.isPro) {
    const currentCount = stats.dailyImageCount || 0;
    if (currentCount >= FREE_IMAGE_LIMIT) {
      return { allowed: false, remaining: 0, isPro: false, currentCount, updatedStats: stats };
    }
    stats.dailyImageCount = currentCount + 1;
  }

  localStorage.setItem(statsKey, JSON.stringify(stats));

  if (uid) {
    try {
      const statsDocRef = doc(db, 'users', uid, 'userStats', 'stats');
      await setDoc(statsDocRef, { dailyImageCount: stats.dailyImageCount, lastUsageDate: stats.lastUsageDate }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, 'incrementImageUsage');
    }
  }

  const remaining = stats.isPro ? 9999 : Math.max(0, FREE_IMAGE_LIMIT - (stats.dailyImageCount || 0));
  return { allowed: true, remaining, isPro: !!stats.isPro, currentCount: stats.dailyImageCount || 0, updatedStats: stats };
}

export async function activateProSubscription(userId?: string): Promise<UserStats> {
  const uid = getActiveUserId(userId);
  const statsKey = uid ? `keyflow_ai_stats_${uid}` : 'keyflow_ai_guest_stats';
  const stats = getUserStats(uid);

  stats.isPro = true;
  stats.proSubscriptionDate = new Date().toISOString();

  localStorage.setItem(statsKey, JSON.stringify(stats));

  if (uid) {
    try {
      const statsDocRef = doc(db, 'users', uid, 'userStats', 'stats');
      await setDoc(statsDocRef, { isPro: true, proSubscriptionDate: stats.proSubscriptionDate }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, 'activateProSubscription');
    }
  }

  return stats;
}


