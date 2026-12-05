import { collection, doc, getDoc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import {
  TEACHER_USERNAME,
  normalizeUsername,
  isValidUsername,
  isTeacherUsername,
} from '../config/teacherAuth.js';
import { db, isFirestoreEnabled, ensureTeacherFirebaseAuth } from '../config/firebase.js';

const STUDENTS_COLLECTION = 'students';
const USER_PREFIX = 'igcse_progress_v1:';
const INDEX_KEY = 'igcse_progress_v1:__index__';
const DRAFT_DEBOUNCE_MS = 800;

const subscribers = new Set();
const draftSyncTimers = new Map();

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

function canSyncToFirestore(username) {
  return (
    isFirestoreEnabled() &&
    Boolean(username) &&
    isValidUsername(username) &&
    !isTeacherUsername(username)
  );
}

/**
 * Ensures the document payload strictly matches the Firestore schema and size limits.
 */
function toFirestoreDoc(username, record) {
  const clean = normalizeUsername(username);
  const completedChallenges = Array.isArray(record.completedChallenges)
    ? Array.from(new Set(record.completedChallenges.map(String))).slice(0, 30)
    : [];

  const fifteenMarkerScores =
    record.fifteenMarkerScores && typeof record.fifteenMarkerScores === 'object'
      ? record.fifteenMarkerScores
      : {};

  const drafts =
    record.drafts && typeof record.drafts === 'object' ? record.drafts : {};

  const fifteenDrafts =
    record.fifteenDrafts && typeof record.fifteenDrafts === 'object'
      ? record.fifteenDrafts
      : {};

  const fifteenTicks =
    record.fifteenTicks && typeof record.fifteenTicks === 'object'
      ? record.fifteenTicks
      : {};

  const scratchpadCode =
    typeof record.scratchpadCode === 'string'
      ? record.scratchpadCode.slice(0, 20000)
      : null;

  const activeChallengeId =
    typeof record.activeChallengeId === 'string'
      ? record.activeChallengeId.slice(0, 40)
      : null;

  const activeFifteenId =
    typeof record.activeFifteenId === 'string'
      ? record.activeFifteenId.slice(0, 40)
      : null;

  const lastActive =
    typeof record.lastActive === 'string'
      ? record.lastActive.slice(0, 64)
      : new Date().toISOString();

  return {
    username: clean,
    completedChallenges,
    fifteenMarkerScores,
    drafts,
    fifteenDrafts,
    fifteenTicks,
    scratchpadCode,
    activeChallengeId,
    activeFifteenId,
    lastActive,
  };
}

function formatForTeacherView(rec) {
  const completedChallenges = Array.isArray(rec.completedChallenges)
    ? rec.completedChallenges
    : [];
  return {
    id: `student:${rec.username}`,
    studentName: rec.username,
    completedCoreCount: completedChallenges.length,
    completedChallenges,
    drafts: rec.drafts && typeof rec.drafts === 'object' ? rec.drafts : {},
    fifteenDrafts:
      rec.fifteenDrafts && typeof rec.fifteenDrafts === 'object' ? rec.fifteenDrafts : {},
    fifteenScores:
      rec.fifteenMarkerScores && typeof rec.fifteenMarkerScores === 'object'
        ? rec.fifteenMarkerScores
        : {},
    lastActive: rec.lastActive || null,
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

function readLocalRecord(username) {
  const clean = normalizeUsername(username);
  if (!clean) return emptyProgress('');
  try {
    const raw = localStorage.getItem(`${USER_PREFIX}${clean}`);
    if (!raw) return emptyProgress(clean);
    const parsed = JSON.parse(raw);
    return toFirestoreDoc(clean, { ...emptyProgress(clean), ...parsed });
  } catch {
    return emptyProgress(clean);
  }
}

function writeLocalRecord(username, record) {
  const clean = normalizeUsername(username);
  if (!clean) return record;
  const payload = toFirestoreDoc(clean, {
    ...record,
    username: clean,
    lastActive: new Date().toISOString(),
  });
  try {
    localStorage.setItem(`${USER_PREFIX}${clean}`, JSON.stringify(payload));
    addToIndex(clean);
  } catch {
    // Ignore quota errors
  }
  notifyLocalSubscribers();
  return payload;
}

function listLocalStudentRecords() {
  const usernames = readIndex();
  return usernames
    .filter((u) => u && u !== TEACHER_USERNAME)
    .map((u) => formatForTeacherView(readLocalRecord(u)));
}

function notifyLocalSubscribers() {
  if (subscribers.size === 0) return;
  const snapshot = listLocalStudentRecords();
  subscribers.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // Ignore subscriber errors
    }
  });
}

async function pushToFirestoreNow(username, payload) {
  const clean = normalizeUsername(username);
  if (!canSyncToFirestore(clean)) return;
  const pending = draftSyncTimers.get(clean);
  if (pending) {
    clearTimeout(pending);
    draftSyncTimers.delete(clean);
  }
  try {
    await setDoc(doc(db, STUDENTS_COLLECTION, clean), toFirestoreDoc(clean, payload));
  } catch (err) {
    console.warn(`[progressStore] Firestore sync skipped for ${clean}:`, err?.message || err);
  }
}

function scheduleFirestoreDraftPush(username) {
  const clean = normalizeUsername(username);
  if (!canSyncToFirestore(clean)) return;
  const existingTimer = draftSyncTimers.get(clean);
  if (existingTimer) clearTimeout(existingTimer);

  const timer = setTimeout(() => {
    draftSyncTimers.delete(clean);
    const latest = readLocalRecord(clean);
    setDoc(doc(db, STUDENTS_COLLECTION, clean), toFirestoreDoc(clean, latest)).catch((err) => {
      console.warn(`[progressStore] Debounced draft sync failed for ${clean}:`, err?.message || err);
    });
  }, DRAFT_DEBOUNCE_MS);

  draftSyncTimers.set(clean, timer);
}

function mergeRecords(localRec, remoteRec) {
  const completedChallenges = Array.from(
    new Set([...(remoteRec.completedChallenges || []), ...(localRec.completedChallenges || [])])
  );

  const fifteenMarkerScores = { ...(remoteRec.fifteenMarkerScores || {}) };
  for (const [qId, localScore] of Object.entries(localRec.fifteenMarkerScores || {})) {
    const remoteScore = fifteenMarkerScores[qId];
    if (!remoteScore || (localScore?.totalMarks ?? 0) >= (remoteScore?.totalMarks ?? 0)) {
      fifteenMarkerScores[qId] = localScore;
    }
  }

  const remoteIsNewer =
    remoteRec.lastActive && (!localRec.lastActive || remoteRec.lastActive >= localRec.lastActive);

  return toFirestoreDoc(localRec.username, {
    username: localRec.username,
    completedChallenges,
    fifteenMarkerScores,
    drafts: remoteIsNewer
      ? { ...(localRec.drafts || {}), ...(remoteRec.drafts || {}) }
      : { ...(remoteRec.drafts || {}), ...(localRec.drafts || {}) },
    fifteenDrafts: remoteIsNewer
      ? { ...(localRec.fifteenDrafts || {}), ...(remoteRec.fifteenDrafts || {}) }
      : { ...(remoteRec.fifteenDrafts || {}), ...(localRec.fifteenDrafts || {}) },
    fifteenTicks: remoteIsNewer
      ? { ...(localRec.fifteenTicks || {}), ...(remoteRec.fifteenTicks || {}) }
      : { ...(remoteRec.fifteenTicks || {}), ...(localRec.fifteenTicks || {}) },
    scratchpadCode: remoteIsNewer
      ? remoteRec.scratchpadCode ?? localRec.scratchpadCode
      : localRec.scratchpadCode ?? remoteRec.scratchpadCode,
    activeChallengeId: remoteIsNewer
      ? remoteRec.activeChallengeId ?? localRec.activeChallengeId
      : localRec.activeChallengeId ?? remoteRec.activeChallengeId,
    activeFifteenId: remoteIsNewer
      ? remoteRec.activeFifteenId ?? localRec.activeFifteenId
      : localRec.activeFifteenId ?? remoteRec.activeFifteenId,
    lastActive: new Date().toISOString(),
  });
}

/**
 * Loads saved progress and code drafts for the signed-in user.
 * Hydrates from localStorage immediately and merges with Firestore when online.
 */
export async function loadProgress(username) {
  const clean = normalizeUsername(username);
  if (!clean) return emptyProgress('');

  const localRec = readLocalRecord(clean);
  if (!canSyncToFirestore(clean)) {
    return localRec;
  }

  try {
    const snap = await getDoc(doc(db, STUDENTS_COLLECTION, clean));
    if (snap.exists()) {
      const merged = mergeRecords(localRec, snap.data());
      writeLocalRecord(clean, merged);
      return merged;
    }
    // First login on Firestore: register the student document so they appear live on Teacher Dashboard
    const initial = writeLocalRecord(clean, localRec);
    await pushToFirestoreNow(clean, initial);
    return initial;
  } catch (err) {
    console.warn(`[progressStore] Falling back to localStorage for ${clean}:`, err?.message || err);
    return localRec;
  }
}

/**
 * Persists code drafts and active editor selection (instant localStorage + 800ms debounced Firestore sync).
 */
export async function saveDraftsAndSelection(username, patch) {
  const clean = normalizeUsername(username);
  const current = readLocalRecord(clean);
  const updated = writeLocalRecord(clean, {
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
  scheduleFirestoreDraftPush(clean);
  return updated;
}

/**
 * Marks a Core Challenge as completed and syncs immediately to Firestore.
 */
export async function saveChallengeComplete(username, challengeId) {
  const clean = normalizeUsername(username);
  const current = readLocalRecord(clean);
  const completedChallenges = current.completedChallenges.includes(challengeId)
    ? current.completedChallenges
    : [...current.completedChallenges, challengeId];
  const updated = writeLocalRecord(clean, {
    ...current,
    completedChallenges,
  });
  await pushToFirestoreNow(clean, updated);
  return updated;
}

/**
 * Saves a 15-Marker score record (preserving highest or latest equal/higher mark) and syncs immediately.
 */
export async function saveFifteenMarkerScore(username, questionId, scoreRecord) {
  const clean = normalizeUsername(username);
  const current = readLocalRecord(clean);
  const existing = current.fifteenMarkerScores[questionId];
  if (existing && scoreRecord.totalMarks < existing.totalMarks) {
    return current;
  }
  const updated = writeLocalRecord(clean, {
    ...current,
    fifteenMarkerScores: {
      ...current.fifteenMarkerScores,
      [questionId]: {
        ...scoreRecord,
        updatedAt: scoreRecord.updatedAt || new Date().toISOString(),
      },
    },
  });
  await pushToFirestoreNow(clean, updated);
  return updated;
}

/**
 * Saves which requirement bullets the signed-in user has ticked off for a 15-Marker question.
 */
export async function saveFifteenMarkerTicks(username, questionId, ticked) {
  const clean = normalizeUsername(username);
  const current = readLocalRecord(clean);
  const updated = writeLocalRecord(clean, {
    ...current,
    fifteenTicks: { ...current.fifteenTicks, [questionId]: ticked },
  });
  scheduleFirestoreDraftPush(clean);
  return updated;
}

/**
 * Deletes a student's record from Firestore (teacher-authenticated) and localStorage cache.
 */
export async function deleteStudentRecord(username) {
  const clean = normalizeUsername(username);
  if (!clean || isTeacherUsername(clean)) return false;

  const pending = draftSyncTimers.get(clean);
  if (pending) {
    clearTimeout(pending);
    draftSyncTimers.delete(clean);
  }

  try {
    localStorage.removeItem(`${USER_PREFIX}${clean}`);
    const nextIndex = readIndex().filter((u) => u !== clean);
    localStorage.setItem(INDEX_KEY, JSON.stringify(nextIndex));
  } catch {
    // Ignore storage errors
  }

  if (canSyncToFirestore(clean)) {
    try {
      await ensureTeacherFirebaseAuth();
      await deleteDoc(doc(db, STUDENTS_COLLECTION, clean));
    } catch (err) {
      console.warn(`[progressStore] Firestore delete failed for ${clean}:`, err?.message || err);
    }
  }

  notifyLocalSubscribers();
  return true;
}

/**
 * Clears all saved progress and drafts for the signed-in user (localStorage + Firestore).
 */
export async function resetUserProgress(username) {
  const clean = normalizeUsername(username);
  if (!clean) return emptyProgress('');
  const cleared = writeLocalRecord(clean, emptyProgress(clean));
  await pushToFirestoreNow(clean, cleared);
  return cleared;
}

/**
 * Subscribes to real-time updates of all student progress records for Teacher Dashboard & Live Leaderboard.
 * Combines live Firestore onSnapshot updates with localStorage fallback.
 */
export function subscribeAllStudents(callback) {
  let remoteByName = new Map();
  let localList = listLocalStudentRecords();

  const emitMerged = () => {
    const merged = new Map();
    for (const s of localList) {
      merged.set(s.studentName.toLowerCase(), s);
    }
    for (const [key, s] of remoteByName.entries()) {
      merged.set(key, s);
    }
    callback(Array.from(merged.values()));
  };

  const localSub = (nextLocal) => {
    localList = nextLocal;
    emitMerged();
  };

  subscribers.add(localSub);
  emitMerged();

  const handleStorage = (event) => {
    if (!event.key || event.key === INDEX_KEY || event.key.startsWith(USER_PREFIX)) {
      localList = listLocalStudentRecords();
      emitMerged();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  let unsubFirestore = null;
  if (isFirestoreEnabled()) {
    try {
      unsubFirestore = onSnapshot(
        collection(db, STUDENTS_COLLECTION),
        (snapshot) => {
          const nextRemote = new Map();
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const uname = normalizeUsername(data?.username || docSnap.id);
            if (!uname || uname === TEACHER_USERNAME) return;
            nextRemote.set(uname, formatForTeacherView({ ...data, username: uname }));
          });
          remoteByName = nextRemote;
          emitMerged();
        },
        (err) => {
          console.warn('[progressStore] Firestore live listener error (using local fallback):', err?.message || err);
        }
      );
    } catch (err) {
      console.warn('[progressStore] Could not attach Firestore listener:', err?.message || err);
    }
  }

  return () => {
    subscribers.delete(localSub);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
    if (unsubFirestore) {
      unsubFirestore();
    }
  };
}
