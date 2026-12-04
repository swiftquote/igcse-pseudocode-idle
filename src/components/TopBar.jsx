import React, { useState } from 'react';
import {
  Terminal,
  ShieldAlert,
  ShieldCheck,
  Download,
  RotateCcw,
  MoreHorizontal,
  LogOut,
  UserRound,
  ArrowLeftRight,
} from 'lucide-react';

const tabs = (core, fifteen, isTeacher) => {
  const base = [
    { id: 'core', short: 'Challenges', long: 'Challenges', count: `${core.done}/${core.total}` },
    {
      id: 'fifteen',
      short: '15-Marker Lab',
      long: `15-Marker Past Paper Lab (${fifteen.total})`,
      count: `${fifteen.done}/${fifteen.total}`,
    },
    { id: 'scratchpad', short: 'Scratchpad', long: 'Scratchpad' },
  ];

  if (isTeacher) {
    base.push(
      { id: 'leaderboard', short: 'Leaderboard', long: 'Live Leaderboard' },
      { id: 'dashboard', short: 'Dashboard', long: 'Teacher Dashboard' }
    );
  }

  return base;
};

export default function TopBar({
  workspace,
  onSelectWorkspace,
  currentUser,
  onSwitchUser,
  onLogout,
  fontSize,
  minFont,
  maxFont,
  onDecreaseFont,
  onIncreaseFont,
  examMode,
  onToggleExamMode,
  onExportProgress,
  onResetProgress,
  completedCoreCount,
  totalCoreCount,
  completedFifteenCount,
  totalFifteenCount,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const isTeacher = currentUser?.role === 'teacher';

  const closeMenu = () => {
    setMenuOpen(false);
    setConfirmReset(false);
  };

  const items = tabs(
    { done: completedCoreCount, total: totalCoreCount },
    { done: completedFifteenCount, total: totalFifteenCount },
    isTeacher
  );

  return (
    <header
      onKeyDown={(e) => e.key === 'Escape' && closeMenu()}
      className={`hide-when-cramped @container relative z-30 select-none border-b bg-panel ${
        examMode ? 'border-amber-400/60' : 'border-line'
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-1.5 @5xl:flex-nowrap">
        <div className="flex shrink-0 items-center gap-2">
          <Terminal className="h-5 w-5 text-accent" aria-hidden="true" />
          <h1 className="sr-only text-sm font-semibold @lg:not-sr-only @5xl:sr-only @[100rem]:not-sr-only">
            IGCSE Pseudocode IDLE
          </h1>
        </div>

        {/* Own row on iPad portrait, inline from landscape up */}
        <nav
          aria-label="Workspace navigation"
          className="no-scrollbar order-last flex w-full min-w-0 gap-0.5 overflow-x-auto @5xl:order-none @5xl:w-auto @5xl:flex-1"
        >
          {items.map((item) => {
            const current = workspace === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={current ? 'page' : undefined}
                onClick={() => onSelectWorkspace(item.id)}
                className={`flex min-h-9 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors touch:min-h-11 ${
                  current ? 'bg-hover text-fg' : 'text-muted hover:bg-raised hover:text-fg'
                }`}
              >
                <span className="@[88rem]:hidden">{item.short}</span>
                <span className="hidden @[88rem]:inline">{item.long}</span>
                {item.count && (
                  <span
                    className="hidden font-mono text-xs text-faint @[76rem]:inline"
                    title="Completed"
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {currentUser && (
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium ${
                  isTeacher
                    ? 'border-indigo-400/40 bg-indigo-500/15 text-indigo-200'
                    : 'border-line-strong bg-raised text-fg/90'
                }`}
                title={isTeacher ? 'Signed in as Teacher' : `Signed in as ${currentUser.username}`}
              >
                <UserRound className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                <span className="max-w-[10rem] truncate font-mono">{currentUser.username}</span>
                {isTeacher && <span className="hidden text-indigo-300 @2xl:inline">• Teacher</span>}
              </span>

              {isTeacher ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="btn border-rose-500/30 text-rose-200 hover:bg-rose-500/15"
                  title="Log out of Teacher session"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden @xl:inline">Log Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSwitchUser}
                  className="btn"
                  title="Switch signed-in user"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden @xl:inline">Switch User</span>
                </button>
              )}
            </div>
          )}

          <div role="group" aria-label="Text size" className="flex items-center">
            <button
              type="button"
              onClick={onDecreaseFont}
              disabled={fontSize <= minFont}
              className="btn rounded-r-none text-xs"
              aria-label="Smaller text"
              title="Smaller text"
            >
              A-
            </button>
            <span className="hidden min-w-9 text-center font-mono text-xs text-muted @3xl:inline">
              {fontSize}
            </span>
            <button
              type="button"
              onClick={onIncreaseFont}
              disabled={fontSize >= maxFont}
              className="btn rounded-l-none text-base"
              aria-label="Larger text"
              title="Larger text, for projecting to a class"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            aria-pressed={examMode}
            onClick={onToggleExamMode}
            className={`btn ${
              examMode ? 'border-amber-400/60 bg-amber-400/15 text-amber-200' : ''
            }`}
            title="Exam Mode hides tips, model solutions and keyword suggestions"
          >
            {examMode ? <ShieldAlert className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
            <span className="hidden @2xl:inline">{examMode ? 'Exam Mode on' : 'Exam Mode'}</span>
            <span className="@2xl:hidden">Exam</span>
          </button>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Progress menu"
            onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
            className="btn px-2"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <>
          <div className="fixed inset-0" onClick={closeMenu} aria-hidden="true" />
          <div className="absolute right-3 top-full mt-1 w-64 space-y-1 rounded-lg border border-line-strong bg-raised p-2 shadow-xl shadow-black/40">
            <button
              type="button"
              onClick={() => {
                onExportProgress();
                closeMenu();
              }}
              className="flex min-h-11 w-full items-center gap-2 rounded-md px-2 text-sm hover:bg-hover"
            >
              <Download className="h-4 w-4 text-muted" />
              Export progress (.json)
            </button>
            <button
              type="button"
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  return;
                }
                onResetProgress();
                closeMenu();
              }}
              className={`flex min-h-11 w-full items-center gap-2 rounded-md px-2 text-left text-sm ${
                confirmReset ? 'bg-rose-500/20 font-semibold text-rose-200' : 'hover:bg-hover'
              }`}
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              {confirmReset ? 'Delete all work and scores?' : 'Reset all progress'}
            </button>
          </div>
        </>
      )}
    </header>
  );
}
