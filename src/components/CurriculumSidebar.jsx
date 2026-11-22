import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Lock,
  Unlock,
  Lightbulb,
  ChevronDown,
  ChevronRight,
  BookOpen,
  ListChecks,
  ShieldAlert,
} from 'lucide-react';

export default function CurriculumSidebar({
  challenges,
  activeChallengeId,
  onSelectChallenge,
  completedIds,
  unlockAll,
  onToggleUnlockAll,
  examMode,
  constraintResults,
  isScratchpad,
}) {
  const [tipOpen, setTipOpen] = useState(false);

  const completedCount = completedIds.length;
  const totalCount = challenges.length;
  const pct = Math.round((completedCount / totalCount) * 100);

  const activeChallenge = challenges.find((c) => c.id === activeChallengeId) || challenges[0];

  // Determine unlocked status: Challenge 1 is always unlocked; Challenge N unlocks when N-1 is completed (or unlockAll is enabled)
  const isUnlocked = (idx) => {
    if (unlockAll || idx === 0) return true;
    const prevId = challenges[idx - 1].id;
    return completedIds.includes(prevId) || completedIds.includes(challenges[idx].id);
  };

  // Group challenges by tier
  const tiers = [];
  for (const ch of challenges) {
    let group = tiers.find((t) => t.name === ch.tier);
    if (!group) {
      group = { name: ch.tier, items: [] };
      tiers.push(group);
    }
    group.items.push(ch);
  }

  return (
    <aside className="flex h-full flex-col border-r border-[#2d333b] bg-[#161b22] overflow-hidden">
      {/* Progress Header */}
      <div className="border-b border-[#2d333b] p-3.5">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-sky-400" />
            Curriculum
          </span>
          <span className="font-mono font-semibold text-emerald-400">
            {completedCount} / {totalCount} Completed
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0d1117] border border-[#2d333b]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Challenge List */}
      <div className="ide-scroller flex-1 overflow-y-auto border-b border-[#2d333b] p-2 space-y-3 min-h-[180px]">
        {tiers.map((tier) => (
          <div key={tier.name}>
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {tier.name}
            </div>
            <ul className="space-y-0.5">
              {tier.items.map((ch) => {
                const idx = challenges.findIndex((c) => c.id === ch.id);
                const done = completedIds.includes(ch.id);
                const unlocked = isUnlocked(idx);
                const selected = !isScratchpad && ch.id === activeChallengeId;

                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        setTipOpen(false);
                        onSelectChallenge(ch.id);
                      }}
                      className={`w-full flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                        selected
                          ? 'bg-sky-500/15 text-sky-200 border border-sky-500/40 font-medium'
                          : unlocked
                          ? 'text-slate-300 hover:bg-[#21262d] border border-transparent'
                          : 'text-slate-600 cursor-not-allowed border border-transparent'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      ) : unlocked ? (
                        <Circle className="h-4 w-4 shrink-0 text-slate-500" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                      )}
                      <span className="font-mono text-[11px] text-slate-500 w-4 shrink-0">
                        {String(ch.number).padStart(2, '0')}
                      </span>
                      <span className="truncate flex-1">{ch.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Active Challenge Brief */}
      <div className="ide-scroller flex-[1.2] overflow-y-auto bg-[#0d1117]/60 p-3.5 space-y-3">
        {isScratchpad ? (
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              Scratchpad / Sandbox Mode
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Write and test any Cambridge IGCSE 0478 / 0984 pseudocode program freely. Full AST
              syntax checking, Step-by-Step Debugger, Variable Watch, Trace Table, and Virtual File
              I/O are enabled.
            </p>
            <div className="rounded-md border border-[#2d333b] bg-[#161b22] p-2.5 text-[11px] text-slate-400 space-y-1">
              <div className="font-semibold text-slate-300">Supported Syllabus Features:</div>
              <div>• DECLARE, CONSTANT, 1D &amp; 2D ARRAY[1:N]</div>
              <div>• IF/THEN/ELSE/ENDIF, CASE OF/OTHERWISE</div>
              <div>• FOR/TO/STEP/NEXT, WHILE/DO, REPEAT/UNTIL</div>
              <div>• PROCEDURE, FUNCTION, CALL, RETURN, BYVAL/BYREF</div>
              <div>• LENGTH, SUBSTRING (1-based), UCASE, LCASE, ROUND, RANDOM, DIV, MOD</div>
              <div>• OPENFILE, READFILE, WRITEFILE, CLOSEFILE</div>
            </div>
          </div>
        ) : (
          <>
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-sky-400">
                  Challenge {activeChallenge.number} · {activeChallenge.topic}
                </span>
              </div>
              <h2 className="mt-0.5 text-sm font-semibold text-slate-100">
                {activeChallenge.title}
              </h2>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">{activeChallenge.scenario}</p>

            {/* Expected I/O */}
            <div className="rounded-md border border-[#2d333b] bg-[#161b22] p-2.5 space-y-2 text-[11px]">
              <div>
                <div className="font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
                  Expected Input
                </div>
                <pre className="code-font whitespace-pre-wrap text-slate-200">
                  {activeChallenge.ioFormat.input}
                </pre>
              </div>
              <div className="border-t border-[#2d333b] pt-2">
                <div className="font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
                  Expected Output
                </div>
                <pre className="code-font whitespace-pre-wrap text-emerald-300">
                  {activeChallenge.ioFormat.output}
                </pre>
              </div>
            </div>

            {/* Constraints */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <ListChecks className="h-3.5 w-3.5 text-sky-400" />
                Constraints
              </div>
              <ul className="space-y-1">
                {activeChallenge.constraints.map((c, i) => {
                  const res = constraintResults?.[i];
                  return (
                    <li
                      key={c.label}
                      className={`flex items-start gap-1.5 text-xs rounded px-2 py-1 border ${
                        res
                          ? res.met
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                          : 'bg-[#161b22] border-[#2d333b] text-slate-300'
                      }`}
                    >
                      <span className="mt-0.5 text-[10px] font-bold">
                        {res ? (res.met ? '✓' : '✗') : '•'}
                      </span>
                      <span>{c.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Collapsible Examiner Tip (disabled in Exam Mode) */}
            {examMode ? (
              <div className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-200">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Examiner Tip hidden while Exam Mode is active.</span>
              </div>
            ) : (
              <div className="rounded-md border border-amber-500/30 bg-amber-500/5 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setTipOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between px-2.5 py-2 text-xs font-medium text-amber-300 hover:bg-amber-500/10 transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                    Examiner Tip
                  </span>
                  {tipOpen ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </button>
                {tipOpen && (
                  <div className="border-t border-amber-500/20 px-2.5 py-2 text-xs leading-relaxed text-amber-100/90">
                    {activeChallenge.examinerTip}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer: Classroom / Teacher Unlock All Toggle */}
      <div className="border-t border-[#2d333b] bg-[#161b22] px-3 py-2 flex items-center justify-between">
        <span className="text-[11px] text-slate-500">
          {unlockAll ? `All ${totalCount} unlocked` : 'Sequential unlock'}
        </span>
        <button
          type="button"
          onClick={onToggleUnlockAll}
          className="flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-slate-400 hover:bg-[#21262d] hover:text-slate-200 transition-colors"
          title="Unlock all challenges immediately for classroom demos or revision"
        >
          {unlockAll ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
          <span>{unlockAll ? 'Lock Sequential' : 'Unlock All'}</span>
        </button>
      </div>
    </aside>
  );
}
