export const TEACHER_USERNAME = 'mohammed.ismail';

// SHA-256 hex digest of the teacher PIN (plaintext PIN is never stored in source)
export const TEACHER_PIN_HASH =
  '200d129e9bd029552fc9db89e36dc8d590267db3db36cb79474af7975c50621c';

export const USERNAME_REGEX = /^[a-z]+([-'a-z]*)\.[a-z]+([-'a-z]*)$/;

export const STUDENT_SESSION_KEY = 'igcse_active_user';
export const TEACHER_SESSION_KEY = 'igcse_teacher_session';

export function normalizeUsername(raw) {
  return String(raw ?? '').trim().toLowerCase();
}

export function isValidUsername(raw) {
  return USERNAME_REGEX.test(normalizeUsername(raw));
}

export function isTeacherUsername(raw) {
  return normalizeUsername(raw) === TEACHER_USERNAME;
}

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyTeacherPin(pin) {
  const clean = String(pin ?? '').trim();
  if (!clean) return false;
  try {
    const hash = await sha256Hex(clean);
    return hash === TEACHER_PIN_HASH;
  } catch {
    return false;
  }
}

export function loadActiveUser() {
  try {
    const teacherRaw = sessionStorage.getItem(TEACHER_SESSION_KEY);
    if (teacherRaw) {
      const parsed = JSON.parse(teacherRaw);
      if (parsed?.username === TEACHER_USERNAME && parsed?.role === 'teacher') {
        return { username: TEACHER_USERNAME, role: 'teacher' };
      }
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const studentRaw = localStorage.getItem(STUDENT_SESSION_KEY);
    if (studentRaw) {
      const parsed = JSON.parse(studentRaw);
      const clean = normalizeUsername(parsed?.username);
      if (clean && parsed?.role === 'student' && isValidUsername(clean) && !isTeacherUsername(clean)) {
        return { username: clean, role: 'student' };
      }
    }
  } catch {
    // Ignore storage errors
  }

  return null;
}

export function saveStudentSession(username) {
  const clean = normalizeUsername(username);
  const user = { username: clean, role: 'student' };
  try {
    sessionStorage.removeItem(TEACHER_SESSION_KEY);
    localStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(user));
  } catch {
    // Ignore quota errors
  }
  return user;
}

export function saveTeacherSession() {
  const user = { username: TEACHER_USERNAME, role: 'teacher' };
  try {
    sessionStorage.setItem(TEACHER_SESSION_KEY, JSON.stringify(user));
  } catch {
    // Ignore quota errors
  }
  return user;
}

export function clearActiveUser() {
  try {
    sessionStorage.removeItem(TEACHER_SESSION_KEY);
    localStorage.removeItem(STUDENT_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
