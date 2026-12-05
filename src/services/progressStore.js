import { TEACHER_USERNAME, normalizeUsername } from '../config/teacherAuth.js';

const USER_PREFIX = 'igcse_progress_v1:';
const INDEX_KEY = 'igcse_progress_v1:__index__';

const subscribers = new Set();

function emptyProgress(username) {
  return {
    username,
    completedChallenges: [],
    fifteenMarkerScores: {},
    drafts: {},
    fifteenDrafts: {},
    fifteenTicks: {},
    scratchpadCode: null,
    activeChallengeId: null,
    activeFifteenId: null,
    lastActive: new Date().toISOString(),
  };
}

function readIndex() {
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function addToIndex(username) {
  if (!username || username === TEACHER_USERNAME) return;
  try {
    const list = readIndex();
    if (!list.includes(username)) {
      list.push(username);
      localStorage.setItem(INDEX_KEY, JSON.stringify(list));
    }
  } catch {
    // Ignore quota errors
  }
}

function readUserRecord(username) {
  const clean = normalizeUsername(username);
  if (!clean) return emptyProgress('');
  try {
    const raw = localStorage.getItem(`${USER_PREFIX}${clean}`);
    if (!raw) return emptyProgress(clean);
    const parsed = JSON.parse(raw);
    return {
      ...emptyProgress(clean),
      ...parsed,
      username: clean,
      completedChallenges: Array.isArray(parsed.completedChallenges)
        ? parsed.completedChallenges
        : [],
      fifteenMarkerScores:
        parsed.fifteenMarkerScores && typeof parsed.fifteenMarkerScores === 'object'
          ? parsed.fifteenMarkerScores
          : {},
      drafts: parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {},
      fifteenDrafts:
        parsed.fifteenDrafts && typeof parsed.fifteenDrafts === 'object'
          ? parsed.fifteenDrafts
          : {},
      fifteenTicks:
        parsed.fifteenTicks && typeof parsed.fifteenTicks === 'object' ? parsed.fifteenTicks : {},
    };
  } catch {
    return emptyProgress(clean);
  }
}

function writeUserRecord(username, record) {
  const clean = normalizeUsername(username);
  if (!clean) return record;
  const payload = {
    ...record,
    username: clean,
    lastActive: new Date().toISOString(),
  };
  try {
    localStorage.setItem(`${USER_PREFIX}${clean}`, JSON.stringify(payload));
    addToIndex(clean);
  } catch {
    // Ignore quota errors
  }
  notifySubscribers();
  return payload;
}

function listAllStudentRecords() {
  const usernames = readIndex();
  return usernames
    .filter((u) => u && u !== TEACHER_USERNAME)
    .map((u) => {
      const rec = readUserRecord(u);
      return {
        id: `student:${rec.username}`,
        studentName: rec.username,
        completedCoreCount: rec.completedChallenges.length,
        completedChallenges: rec.completedChallenges,
        drafts: rec.drafts,
        fifteenScores: rec.fifteenMarkerScores,
        lastActive: rec.lastActive,
      };
    });
}

function notifySubscribers() {
  if (subscribers.size === 0) return;
  const snapshot = listAllStudentRecords();
  subscribers.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // Ignore subscriber errors
    }
  });
}

/**
 * Loads saved progress and code drafts for the signed-in user.
 * Async signature allows direct swap-in of Firebase Firestore without touching UI components.
 */
export async function loadProgress(username) {
  return readUserRecord(username);
}

/**
 * Persists code drafts and active editor selection for the signed-in user.
 */
export async function saveDraftsAndSelection(username, patch) {
  const current = readUserRecord(username);
  return writeUserRecord(username, {
    ...current,
    drafts: patch.drafts ?? current.drafts,
    fifteenDrafts: patch.fifteenDrafts ?? current.fifteenDrafts,
    scratchpadCode:
      patch.scratchpadCode !== undefined ? patch.scratchpadCode : current.scratchpadCode,
    activeChallengeId:
      patch.activeChallengeId !== undefined ? patch.activeChallengeId : current.activeChallengeId,
    activeFifteenId:
      patch.activeFifteenId !== undefined ? patch.activeFifteenId : current.activeFifteenId,
  });
}

/**
 * Marks a Core Challenge as completed for the signed-in user.
 */
export async function saveChallengeComplete(username, challengeId) {
  const current = readUserRecord(username);
  const completedChallenges = current.completedChallenges.includes(challengeId)
    ? current.completedChallenges
    : [...current.completedChallenges, challengeId];
  return writeUserRecord(username, {
    ...current,
    completedChallenges,
  });
}

/**
 * Saves a 15-Marker score record (preserving highest or latest equal/higher mark).
 */
export async function saveFifteenMarkerScore(username, questionId, scoreRecord) {
  const current = readUserRecord(username);
  const existing = current.fifteenMarkerScores[questionId];
  if (existing && scoreRecord.totalMarks < existing.totalMarks) {
    return current;
  }
  return writeUserRecord(username, {
    ...current,
    fifteenMarkerScores: {
      ...current.fifteenMarkerScores,
      [questionId]: {
        ...scoreRecord,
        updatedAt: scoreRecord.updatedAt || new Date().toISOString(),
      },
    },
  });
}

/**
 * Saves which requirement bullets the signed-in user has ticked off for a 15-Marker question.
 */
export async function saveFifteenMarkerTicks(username, questionId, ticked) {
  const current = readUserRecord(username);
  return writeUserRecord(username, {
    ...current,
    fifteenTicks: { ...current.fifteenTicks, [questionId]: ticked },
  });
}

/**
 * Clears all saved progress and drafts for the signed-in user.
 */
export async function resetUserProgress(username) {
  const clean = normalizeUsername(username);
  if (!clean) return emptyProgress('');
  return writeUserRecord(clean, emptyProgress(clean));
}

/**
 * Subscribes to live updates of all student progress records (for Teacher Dashboard & Live Leaderboard).
 * Returns an unsubscribe function matching Firestore's onSnapshot pattern.
 */
export function subscribeAllStudents(callback) {
  subscribers.add(callback);
  callback(listAllStudentRecords());

  const handleStorage = (event) => {
    if (!event.key || event.key === INDEX_KEY || event.key.startsWith(USER_PREFIX)) {
      callback(listAllStudentRecords());
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  return () => {
    subscribers.delete(callback);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}
