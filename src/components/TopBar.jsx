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
} from 'lucide-react';

export default function TopBar({
  fontSize,
  onDecreaseFont,
  onIncreaseFont,
  examMode,
  onToggleExamMode,
  onExportProgress,
  onResetProgress,
  completedCount,
  totalCount,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2d333b] bg-[#161b22] px-4 py-2.5 select-none">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-400">
          <Terminal className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-semibold tracking-tight text-slate-100">
              Cambridge IGCSE Pseudocode IDLE
            </h1>
            <span className="hidden sm:inline-flex items-center rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] font-medium text-sky-300 border border-sky-500/25">
              0478 / 0984 Paper 2
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden md:block">
            Strict 2026–2028 Syllabus AST Interpreter &amp; Interactive Challenge Platform
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Completion Pill */}
        <div className="hidden lg:flex items-center gap-1.5 rounded-md bg-[#0d1117] px-2.5 py-1.5 text-xs border border-[#2d333b] text-slate-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="font-medium text-emerald-300">{completedCount}</span>
          <span className="text-slate-500">/ {totalCount} Completed</span>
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
            className="px-2 py-1.5 text-slate-300 hover:bg-[#21262d] hover:text-white disabled:opacity-40 transition-colors"
            aria-label="Decrease font size"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="px-2 text-xs font-mono text-slate-300 border-x border-[#2d333b]">
            {fontSize}px
          </span>
          <button
            type="button"
            onClick={onIncreaseFont}
            disabled={fontSize >= 24}
            className="px-2 py-1.5 text-slate-300 hover:bg-[#21262d] hover:text-white disabled:opacity-40 transition-colors"
            aria-label="Increase font size"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Exam Mode Toggle */}
        <button
          type="button"
          onClick={onToggleExamMode}
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium border transition-colors ${
            examMode
              ? 'bg-amber-500/20 text-amber-200 border-amber-500/50 hover:bg-amber-500/30'
              : 'bg-[#0d1117] text-slate-300 border-[#2d333b] hover:bg-[#21262d] hover:text-white'
          }`}
          title="Exam Mode hides Examiner Tips and keyword autocomplete suggestions"
        >
          {examMode ? (
            <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
          )}
          <span>{examMode ? 'Exam Mode: ON' : 'Exam Mode'}</span>
        </button>

        {/* Export JSON */}
        <button
          type="button"
          onClick={onExportProgress}
          className="flex items-center gap-1.5 rounded-md bg-[#0d1117] px-2.5 py-1.5 text-xs font-medium text-slate-300 border border-[#2d333b] hover:bg-[#21262d] hover:text-white transition-colors"
          title="Export completed challenges and saved code drafts as JSON"
        >
          <Download className="h-3.5 w-3.5 text-sky-400" />
          <span className="hidden sm:inline">Export .json</span>
        </button>

        {/* Reset Progress */}
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1.5 rounded-md bg-[#0d1117] px-2.5 py-1.5 text-xs font-medium text-slate-300 border border-[#2d333b] hover:bg-rose-500/15 hover:text-rose-300 hover:border-rose-500/40 transition-colors"
            title="Reset all progress and saved drafts"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        ) : (
          <div className="flex items-center gap-1 rounded-md bg-rose-500/15 border border-rose-500/40 px-2 py-1 text-xs">
            <span className="text-rose-200 font-medium">Reset all?</span>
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
