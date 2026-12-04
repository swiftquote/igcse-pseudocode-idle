import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Lock,
  Unlock,
  ChevronDown,
  ChevronRight,
  ShieldAlert,
  Check,
  X,
} from 'lucide-react';
import BriefPane, { listItemClass } from './BriefPane.jsx';

const SYLLABUS_FEATURES = [
  'DECLARE, CONSTANT, 1D & 2D ARRAY[1:N]',
  'IF/THEN/ELSE/ENDIF, CASE OF/OTHERWISE',
  'FOR/TO/STEP/NEXT, WHILE/DO, REPEAT/UNTIL',
  'PROCEDURE, FUNCTION, CALL, RETURN, BYVAL/BYREF',
  'LENGTH, SUBSTRING (1-based), UCASE, LCASE, ROUND, RANDOM, DIV, MOD',
  'OPENFILE, READFILE, WRITEFILE, CLOSEFILE',
];

function ConstraintIcon({ result }) {
  if (!result) return <Circle className="mt-1 h-3 w-3 shrink-0 text-line-strong" aria-hidden="true" />;
  return result.met ? (
    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-label="Met" />
  ) : (
    <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-label="Not met" />
  );
}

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
  compact,
}) {
  const [tipOpen, setTipOpen] = useState(false);
  const [listOpen, setListOpen] = useState(!compact);

  const completedCount = completedIds.length;
  const totalCount = challenges.length;
  const activeChallenge = challenges.find((c) => c.id === activeChallengeId) || challenges[0];

  // Challenge 1 is always unlocked; Challenge N unlocks when N-1 is completed (or unlockAll is enabled)
  const isUnlocked = (idx) => {
    if (unlockAll || idx === 0) return true;
    const prevId = challenges[idx - 1].id;
    return completedIds.includes(prevId) || completedIds.includes(challenges[idx].id);
  };

  const tiers = [];
  challenges.forEach((challenge, idx) => {
    let group = tiers.find((t) => t.name === challenge.tier);
    if (!group) {
      group = { name: challenge.tier, items: [] };
      tiers.push(group);
    }
    group.items.push({ challenge, idx });
  });

  const list = (
    <div className="space-y-3">
      {tiers.map((tier) => (
        <section key={tier.name}>
          <h3 className="px-2.5 py-1 text-xs font-semibold text-faint">{tier.name}</h3>
          <ul className="space-y-0.5">
            {tier.items.map(({ challenge: ch, idx }) => {
              const unlocked = isUnlocked(idx);
              const selected = !isScratchpad && ch.id === activeChallengeId;
              return (
                <li key={ch.id}>
                  <button
                    type="button"
                    disabled={!unlocked}
                    aria-current={selected ? 'true' : undefined}
                    onClick={() => {
                      setTipOpen(false);
                      if (compact) setListOpen(false);
                      onSelectChallenge(ch.id);
                    }}
                    className={`${listItemClass(selected)} disabled:pointer-events-none disabled:opacity-55`}
                  >
                    {completedIds.includes(ch.id) ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-label="Complete" />
                    ) : unlocked ? (
                      <Circle className="h-4 w-4 shrink-0 text-line-strong" aria-hidden="true" />
                    ) : (
                      <Lock className="h-4 w-4 shrink-0 text-faint" aria-label="Locked" />
                    )}
                    <span className="w-5 shrink-0 font-mono text-xs text-faint">{ch.number}</span>
                    <span className="flex-1 truncate">{ch.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );

  const footer = (
    <div className="flex shrink-0 items-center justify-between border-t border-line px-4 py-1 text-sm text-faint">
      <span>{unlockAll ? `All ${totalCount} unlocked` : 'Unlocks in order'}</span>
      <button
        type="button"
        onClick={onToggleUnlockAll}
        className="btn btn-quiet -mr-3"
        title="Unlock every challenge for classroom demos or revision"
      >
        {unlockAll ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
        {unlockAll ? 'Lock in order' : 'Unlock all'}
      </button>
    </div>
  );

  return (
    <BriefPane
      heading="Challenges"
      progress={`${completedCount} of ${totalCount} complete`}
      percent={(completedCount / totalCount) * 100}
      compact={compact}
      listOpen={listOpen}
      onToggleList={() => setListOpen((open) => !open)}
      list={list}
      footer={footer}
    >
      {isScratchpad ? (
        <>
          <h2 className="text-lg font-semibold">Scratchpad</h2>
          <p className="text-sm leading-relaxed text-fg/90">
            Write and run any Cambridge IGCSE pseudocode. The step debugger, variable watch, trace
            table and virtual files all work here. Nothing is marked.
          </p>
          <section className="space-y-2">
            <h3 className="section-label">Supported syllabus features</h3>
            <ul className="card divide-y divide-line text-sm text-muted">
              {SYLLABUS_FEATURES.map((feature) => (
                <li key={feature} className="px-3 py-2">
                  {feature}
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <>
          <header>
            <p className="text-sm text-faint">{activeChallenge.topic}</p>
            <h2 className="mt-1 text-lg font-semibold leading-snug text-balance">
              {activeChallenge.number}. {activeChallenge.title}
            </h2>
          </header>

          <p className="text-sm leading-relaxed text-fg/90">{activeChallenge.scenario}</p>

          <dl className="card divide-y divide-line text-sm">
            <div className="p-3">
              <dt className="section-label mb-1">Expected input</dt>
              <dd className="code-font whitespace-pre-wrap">{activeChallenge.ioFormat.input}</dd>
            </div>
            <div className="p-3">
              <dt className="section-label mb-1">Expected output</dt>
              <dd className="code-font whitespace-pre-wrap">{activeChallenge.ioFormat.output}</dd>
            </div>
          </dl>

          <section className="space-y-2">
            <h3 className="section-label">Your program must</h3>
            <ul className="space-y-1.5">
              {activeChallenge.constraints.map((c, i) => (
                <li key={c.label} className="flex items-start gap-2 text-sm leading-relaxed">
                  <ConstraintIcon result={constraintResults?.[i]} />
                  <span>{c.label}</span>
                </li>
              ))}
            </ul>
          </section>

          {examMode ? (
            <p className="flex items-center gap-2 rounded-md bg-amber-400/10 px-3 py-2.5 text-sm text-amber-200">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              Examiner tip hidden in Exam Mode.
            </p>
          ) : (
            <section className="card overflow-hidden">
              <button
                type="button"
                aria-expanded={tipOpen}
                onClick={() => setTipOpen((prev) => !prev)}
                className="flex min-h-11 w-full items-center justify-between px-3 text-sm font-medium hover:bg-hover"
              >
                Examiner tip
                {tipOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
              {tipOpen && (
                <p className="border-t border-line p-3 text-sm leading-relaxed text-muted">
                  {activeChallenge.examinerTip}
                </p>
              )}
            </section>
          )}
        </>
      )}
    </BriefPane>
  );
}
