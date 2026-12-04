import React, { useState } from 'react';
import {
  Terminal,
  ShieldAlert,
  ShieldCheck,
  Minus,
  Plus,
  Download,
  RotateCcw,
  Check,
  X,
  BookOpen,
  Award,
  BarChart3,
  User,
} from 'lucide-react';

export default function TopBar({
  workspace,
  onSelectWorkspace,
  studentName,
  onChangeStudentName,
  fontSize,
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
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <header className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#2d333b] bg-[#161b22] px-3.5 py-2 select-none">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-400 shrink-0">
          <Terminal className="h-4 w-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold tracking-tight text-slate-100">
              IGCSE 0478 / 0984 Pseudocode IDLE
            </h1>
          </div>
          <p className="text-[10px] text-slate-400 hidden xl:block">
            2026–2028 AST Interpreter &amp; Paper 2 Exam Platform
          </p>
        </div>
      </div>

      {/* Primary Workspace Navigation (Semantic <nav> per modern-web-guidance) */}
      <nav
        aria-label="Workspace navigation"
        className="flex items-center gap-1 rounded-lg border border-[#2d333b] bg-[#0d1117] p-1"
      >
        <button
          type="button"
          aria-current={workspace === 'core' ? 'page' : undefined}
          onClick={() => onSelectWorkspace('core')}
          className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            workspace === 'core'
              ? 'bg-sky-500/20 text-sky-200 border border-sky-500/40'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5 text-sky-400" />
          <span>Core Skills</span>
          <span className="rounded bg-[#161b22] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            {completedCoreCount}/{totalCoreCount}
          </span>
        </button>

        <button
          type="button"
          aria-current={workspace === 'fifteen' ? 'page' : undefined}
          onClick={() => onSelectWorkspace('fifteen')}
          className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            workspace === 'fifteen'
              ? 'bg-amber-500/20 text-amber-100 border border-amber-500/40'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Award className="h-3.5 w-3.5 text-amber-400" />
          <span>Paper 2: 15-Marker Lab</span>
          <span className="rounded bg-[#161b22] px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
            {completedFifteenCount}/{totalFifteenCount}
          </span>
        </button>

        <button
          type="button"
          aria-current={workspace === 'dashboard' ? 'page' : undefined}
          onClick={() => onSelectWorkspace('dashboard')}
          className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            workspace === 'dashboard'
              ? 'bg-emerald-500/20 text-emerald-100 border border-emerald-500/40'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
          <span className="hidden sm:inline">Teacher &amp; Leaderboard</span>
          <span className="sm:hidden">Board</span>
        </button>
      </nav>

      {/* Right Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Student / Candidate Name Input */}
        <div
          className="hidden md:flex items-center gap-1.5 rounded-md border border-[#2d333b] bg-[#0d1117] px-2 py-1"
          title="Student name synced with Leaderboard and Export .json"
        >
          <User className="h-3.5 w-3.5 text-sky-400 shrink-0" />
          <input
            type="text"
            value={studentName}
            onChange={(e) => onChangeStudentName(e.target.value)}
            placeholder="Student Name"
            aria-label="Student name"
            className="w-28 bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-500"
          />
        </div>

        {/* Font Size Toggle */}
        <div
          className="flex items-center rounded-md border border-[#2d333b] bg-[#0d1117] overflow-hidden"
          title="Adjust editor & console font size for classroom projection"
        >
          <button
            type="button"
            onClick={onDecreaseFont}
            disabled={fontSize <= 12}
            className="px-1.5 py-1.5 text-slate-300 hover:bg-[#21262d] hover:text-white disabled:opacity-40 transition-colors"
            aria-label="Decrease font size"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="px-1.5 text-[11px] font-mono text-slate-300 border-x border-[#2d333b]">
            {fontSize}px
          </span>
          <button
            type="button"
            onClick={onIncreaseFont}
            disabled={fontSize >= 24}
            className="px-1.5 py-1.5 text-slate-300 hover:bg-[#21262d] hover:text-white disabled:opacity-40 transition-colors"
            aria-label="Increase font size"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Exam Mode Toggle */}
        <button
          type="button"
          onClick={onToggleExamMode}
          className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium border transition-colors ${
            examMode
              ? 'bg-amber-500/20 text-amber-200 border-amber-500/50 hover:bg-amber-500/30'
              : 'bg-[#0d1117] text-slate-300 border-[#2d333b] hover:bg-[#21262d] hover:text-white'
          }`}
          title="Exam Mode hides Examiner Tips, Model Solutions, and keyword autocomplete"
        >
          {examMode ? (
            <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
          )}
          <span className="hidden sm:inline">{examMode ? 'Exam Mode: ON' : 'Exam Mode'}</span>
        </button>

        {/* Export JSON */}
        <button
          type="button"
          onClick={onExportProgress}
          className="flex items-center gap-1 rounded-md bg-[#0d1117] px-2.5 py-1.5 text-xs font-medium text-slate-300 border border-[#2d333b] hover:bg-[#21262d] hover:text-white transition-colors"
          title="Export completed challenges, 15-marker scores, and drafts as JSON"
        >
          <Download className="h-3.5 w-3.5 text-sky-400" />
          <span className="hidden lg:inline">Export .json</span>
        </button>

        {/* Reset Progress */}
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1 rounded-md bg-[#0d1117] px-2 py-1.5 text-xs font-medium text-slate-300 border border-[#2d333b] hover:bg-rose-500/15 hover:text-rose-300 hover:border-rose-500/40 transition-colors"
            title="Reset all progress and saved drafts"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        ) : (
          <div className="flex items-center gap-1 rounded-md bg-rose-500/15 border border-rose-500/40 px-2 py-1 text-xs">
            <span className="text-rose-200 font-medium">Reset?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="rounded p-0.5 text-emerald-300 hover:bg-emerald-500/20"
              title="Confirm reset"
              aria-label="Confirm reset progress"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded p-0.5 text-slate-300 hover:bg-slate-700"
              title="Cancel reset"
              aria-label="Cancel reset progress"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
