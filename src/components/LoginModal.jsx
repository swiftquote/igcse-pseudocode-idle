import React, { useState } from 'react';
import { Terminal, Lock, User, AlertCircle, X, ShieldCheck } from 'lucide-react';
import {
  normalizeUsername,
  isValidUsername,
  isTeacherUsername,
  verifyTeacherPin,
  saveStudentSession,
  saveTeacherSession,
} from '../config/teacherAuth.js';

export default function LoginModal({ onLogin, onCancel = null }) {
  const [usernameInput, setUsernameInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const normalized = normalizeUsername(usernameInput);
  const teacherDetected = isTeacherUsername(normalized);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidUsername(normalized)) {
      setError('Enter your name as firstname.surname (e.g. ahmad.al-thani).');
      return;
    }

    if (teacherDetected) {
      if (!pinInput.trim()) {
        setError('Enter the Teacher PIN to continue.');
        return;
      }
      setSubmitting(true);
      const valid = await verifyTeacherPin(pinInput);
      setSubmitting(false);
      if (!valid) {
        setError('Incorrect Teacher PIN.');
        setPinInput('');
        return;
      }
      const teacherUser = saveTeacherSession();
      onLogin(teacherUser);
      return;
    }

    const studentUser = saveStudentSession(normalized);
    onLogin(studentUser);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md rounded-xl border border-line-strong bg-panel p-6 shadow-2xl shadow-black/60">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close sign-in dialog"
            className="absolute right-4 top-4 rounded-md p-1.5 text-muted hover:bg-hover hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
            <Terminal className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="login-modal-title" className="text-base font-semibold text-fg">
              Cambridge IGCSE Pseudocode IDLE
            </h2>
            <p className="text-xs text-muted">
              Sign in with your school username to save your progress
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="igcse-username" className="block text-xs font-medium text-muted">
              Username (<span className="font-mono text-fg/80">firstname.surname</span>)
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
                aria-hidden="true"
              />
              <input
                id="igcse-username"
                type="text"
                autoFocus
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="firstname.surname"
                value={usernameInput}
                onChange={(e) => {
                  setUsernameInput(e.target.value);
                  if (error) setError('');
                }}
                className="h-11 w-full rounded-lg border border-line-strong bg-canvas pl-9 pr-3 font-mono text-sm text-fg placeholder:text-faint focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
              />
            </div>
          </div>

          {teacherDetected && (
            <div className="space-y-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-3">
              <label
                htmlFor="igcse-teacher-pin"
                className="flex items-center gap-1.5 text-xs font-medium text-indigo-200"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
                Teacher PIN
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-300/70"
                  aria-hidden="true"
                />
                <input
                  id="igcse-teacher-pin"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Enter Teacher PIN"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (error) setError('');
                  }}
                  className="h-10 w-full rounded-md border border-indigo-400/40 bg-canvas pl-9 pr-3 font-mono text-sm text-fg placeholder:text-faint focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
                />
              </div>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="flex items-center gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-400 disabled:opacity-60"
          >
            {submitting
              ? 'Verifying...'
              : teacherDetected
              ? 'Sign in as Teacher'
              : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
