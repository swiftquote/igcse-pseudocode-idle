import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  Eye,
  FileSpreadsheet,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

function RequirementBadge({ status }) {
  if (!status) return null;
  if (status === 'SEEN') {
    return (
      <span className="rounded bg-emerald-500/20 border border-emerald-500/40 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
        SEEN
      </span>
    );
  }
  if (status === 'NE') {
    return (
      <span className="rounded bg-amber-500/20 border border-amber-500/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
        NE
      </span>
    );
  }
  return (
    <span className="rounded bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
      CROSS
    </span>
  );
}

export default function FifteenMarkerSidebar({
  questions,
  activeQuestionId,
  onSelectQuestion,
  scoresById,
  examMode,
  liveReport,
  onLoadModelSolution,
}) {
  const [showModel, setShowModel] = useState(false);

  const totalQuestions = questions.length; // 22
  const completedCount = questions.filter((q) => {
    const rec = scoresById[q.id];
    return rec && (rec.passedAllScenarios || rec.totalMarks >= 12);
  }).length;
  const totalEarnedMarks = questions.reduce(
    (sum, q) => sum + (scoresById[q.id]?.totalMarks ?? 0),
    0
  );
  const maxPossibleMarks = totalQuestions * 15;
  const pct = Math.round((completedCount / totalQuestions) * 100);

  const activeQ = questions.find((q) => q.id === activeQuestionId) || questions[0];
  const activeBadges =
    liveReport?.requirementBadges ?? scoresById[activeQ.id]?.requirementBadges ?? null;

  return (
    <aside className="flex h-full flex-col border-r border-[#2d333b] bg-[#161b22] overflow-hidden">
      {/* Progress Header (X / 22 Completed) */}
      <div className="border-b border-[#2d333b] p-3.5 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-amber-400" />
            15-Marker Exam Lab
          </span>
          <span className="font-mono font-semibold text-emerald-400">
            {completedCount} / {totalQuestions} Completed
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0d1117] border border-[#2d333b]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-sky-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>Authentic Past-Paper Scenarios</span>
          <span className="font-mono text-sky-300">
            {totalEarnedMarks} / {maxPossibleMarks} marks
          </span>
        </div>
      </div>

      {/* 22-Question Selector List */}
      <div className="ide-scroller flex-1 overflow-y-auto border-b border-[#2d333b] p-2 space-y-1 min-h-[170px]">
        {questions.map((q) => {
          const rec = scoresById[q.id];
          const isCompleted = rec && (rec.passedAllScenarios || rec.totalMarks >= 12);
          const selected = q.id === activeQ.id;

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                setShowModel(false);
                onSelectQuestion(q.id);
              }}
              className={`w-full flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                selected
                  ? 'bg-amber-500/15 text-amber-100 border border-amber-500/40 font-medium'
                  : 'text-slate-300 hover:bg-[#21262d] border border-transparent'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-slate-500" />
              )}
              <span className="font-mono text-[11px] text-slate-500 w-5 shrink-0">
                {String(q.number).padStart(2, '0')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate">{q.title}</div>
                <div className="text-[10px] font-mono text-slate-500 truncate">{q.paperRef}</div>
              </div>
              {rec && (
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    rec.totalMarks >= 13
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : rec.totalMarks >= 8
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {rec.totalMarks}/15
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Scenario Brief, Mandatory Structures, R1-R3 & Setup Viewer */}
      <div className="ide-scroller flex-[1.35] overflow-y-auto bg-[#0d1117]/60 p-3.5 space-y-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
              <FileSpreadsheet className="h-3 w-3" />
              {activeQ.paperRef}
            </span>
            <span className="font-mono text-[11px] font-bold text-slate-300">[15 marks]</span>
          </div>
          <h2 className="mt-1.5 text-sm font-semibold text-slate-100">
            #{activeQ.number}. {activeQ.title}
          </h2>
        </div>

        {/* Mandatory Underlined Data Structures */}
        {activeQ.mandatoryStructures?.length > 0 && (
          <div className="rounded-md border border-sky-500/30 bg-sky-500/10 p-2.5 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
              Mandatory Data Structures (Exact Names)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeQ.mandatoryStructures.map((name) => (
                <span
                  key={name}
                  className="code-font rounded bg-[#0d1117] border border-sky-500/40 px-2 py-0.5 text-[11px] font-semibold text-sky-200 underline decoration-sky-400/70 underline-offset-2"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Full Scenario Brief */}
        <div className="whitespace-pre-line text-xs leading-relaxed text-slate-300">
          {activeQ.scenarioBrief}
        </div>

        {/* Official R1, R2, R3 Mark Scheme Breakdown */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Official Mark Scheme Requirements
          </div>
          {['R1', 'R2', 'R3'].map((rk) => {
            const req = activeQ.requirements[rk];
            return (
              <div
                key={rk}
                className="rounded-md border border-[#2d333b] bg-[#161b22] p-2 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sky-300">{rk}</span>
                  <RequirementBadge status={activeBadges?.[rk]} />
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">{req.summary}</p>
              </div>
            );
          })}
        </div>

        {/* Official 15/15 Model Solution (Disabled in Exam Mode) */}
        {examMode ? (
          <div className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
            <span>15/15 Examiner Model Solution locked in Exam Mode.</span>
          </div>
        ) : (
          <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowModel((m) => !m)}
              className="flex w-full items-center justify-between px-2.5 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/10"
            >
              <span className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-emerald-400" />
                View 15/15 Examiner Model Solution
              </span>
              {showModel ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
            {showModel && (
              <div className="border-t border-emerald-500/20 p-2.5 space-y-2 bg-[#0d1117]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    Cleaned Cambridge 0478 Exemplar
                  </span>
                  <button
                    type="button"
                    onClick={() => onLoadModelSolution(activeQ.modelSolution)}
                    className="flex items-center gap-1 rounded bg-emerald-600 hover:bg-emerald-500 px-2 py-1 text-[10px] font-semibold text-white transition-colors"
                  >
                    <Sparkles className="h-3 w-3" />
                    Load into Editor
                  </button>
                </div>
                <pre className="code-font text-[11px] text-emerald-200 overflow-x-auto whitespace-pre">
                  {activeQ.modelSolution}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
