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
  BookOpen,
  Lightbulb,
  ClipboardList,
} from 'lucide-react';
import BriefPane, { listItemClass } from './BriefPane.jsx';

const SYLLABUS_FEATURES = [
  'DECLARE, CONSTANT, 1D & 2D ARRAY[1:N]',
  'IF/THEN/ELSE/ENDIF, CASE OF/OTHERWISE',
  'FOR/TO/STEP/NEXT, WHILE/DO, REPEAT/UNTIL',
  'PROCEDURE, FUNCTION, CALL, RETURN',
  'LENGTH, SUBSTRING (1-based), UCASE, LCASE, ROUND, RANDOM, DIV, MOD',
  'OPENFILE, READFILE, WRITEFILE, CLOSEFILE, EOF',
];

const QUICK_SYNTAX_SECTIONS = [
  {
    title: 'Declarations & Constants',
    code: `DECLARE Score : INTEGER
DECLARE Price : REAL
DECLARE Name : STRING
DECLARE Grade : CHAR
DECLARE Passed : BOOLEAN
CONSTANT MaxMarks <- 100
DECLARE List : ARRAY[1:5] OF STRING
DECLARE Grid : ARRAY[1:4, 1:4] OF CHAR`,
  },
  {
    title: 'Assignment, Input & Output',
    code: `Total <- 0
INPUT Name
OUTPUT "Hello, ", Name`,
  },
  {
    title: 'Arithmetic & Logic Operators',
    code: `+  -  *  /  ^  DIV  MOD
=  <>  <  <=  >  >=
AND  OR  NOT`,
  },
  {
    title: 'Selection (IF & CASE OF)',
    code: `IF Score >= 50
  THEN
    OUTPUT "Pass"
  ELSE
    OUTPUT "Fail"
ENDIF

CASE OF Grade
  'A' : OUTPUT "Distinction"
  'B' : OUTPUT "Merit"
  OTHERWISE OUTPUT "Other"
ENDCASE`,
  },
  {
    title: 'Iteration (FOR, WHILE, REPEAT)',
    code: `FOR i <- 1 TO 10 STEP 1
  OUTPUT i
NEXT i

WHILE Val <> -1 DO
  INPUT Val
ENDWHILE

REPEAT
  INPUT Age
UNTIL Age >= 0 AND Age <= 120`,
  },
  {
    title: 'String & Numeric Routines',
    code: `LENGTH(Str)
SUBSTRING(Str, StartPos, Length)  // 1-based
UCASE(Str)   LCASE(Str)
ROUND(RealVal, DecimalPlaces)
RANDOM()     DIV(a, b)   MOD(a, b)`,
  },
  {
    title: 'Procedures & Functions',
    code: `PROCEDURE Greet(User : STRING)
  OUTPUT "Hi, ", User
ENDPROCEDURE
CALL Greet("Ava")

FUNCTION Square(N : INTEGER) RETURNS INTEGER
  RETURN N * N
ENDFUNCTION`,
  },
  {
    title: 'File Handling',
    code: `OPENFILE "Data.txt" FOR WRITE
WRITEFILE "Data.txt", LineText
CLOSEFILE "Data.txt"

OPENFILE "Data.txt" FOR READ
WHILE NOT EOF("Data.txt") DO
  READFILE "Data.txt", LineText
ENDWHILE
CLOSEFILE "Data.txt"`,
  },
];

function buildPseudocodeSkeleton(challenge) {
  const baseLines = challenge.starterCode.trimEnd().split('\n');
  const cues = [];
  const has = (check, target) =>
    challenge.constraints?.some((c) => c.check === check && c.target === target);

  if (has('hasNode', 'CallStmt')) {
    return [
      ...baseLines,
      '',
      '// --- Structural Outline ---',
      'INPUT <Value>',
      'CALL <ProcedureName>(<Argument1>, <Argument2>)',
    ].join('\n');
  }

  if (has('hasNode', 'While') && has('hasNode', 'For')) {
    cues.push(
      'WHILE <Condition> DO',
      '  FOR <Counter> <- <Start> TO <End>',
      '    // Process each iteration',
      '  NEXT <Counter>',
      '  // Update the loop condition',
      'ENDWHILE'
    );
  } else if (has('hasArrayDim', 2)) {
    cues.push(
      'FOR <Row> <- <Start> TO <End>',
      '  FOR <Column> <- <Start> TO <End>',
      '    // Process <Array>[<Row>, <Column>]',
      '  NEXT <Column>',
      'NEXT <Row>'
    );
  } else if (has('hasNode', 'For') || has('hasArrayDim', 1)) {
    cues.push('FOR <Counter> <- <Start> TO <End>', '  // Process each iteration', 'NEXT <Counter>');
  } else if (has('hasNode', 'Repeat')) {
    cues.push('REPEAT', '  INPUT <Value>', '  // Update counter / check value', 'UNTIL <ExitCondition>');
  } else if (has('hasNode', 'While')) {
    cues.push('WHILE <Condition> DO', '  // Update totals or state', '  // Read next value if sentinel loop', 'ENDWHILE');
  } else if (has('hasNode', 'Case')) {
    cues.push('CASE OF <Variable>', '  <Value1> : OUTPUT <Result1>', '  OTHERWISE OUTPUT <DefaultResult>', 'ENDCASE');
  } else if (has('hasNode', 'If')) {
    cues.push('IF <Condition>', '  THEN', '    // True branch', '  ELSE', '    // False branch', 'ENDIF');
  }

  if (has('hasNode', 'Return') && !baseLines.some((l) => l.includes('RETURN'))) {
    cues.unshift('// Inside FUNCTION: RETURN <Result>');
  }

  if (cues.length === 0) {
    cues.push('// Perform calculation using <-', 'OUTPUT <Result>');
  } else {
    cues.push('OUTPUT <Result>');
  }

  return [...baseLines, '', '// --- Structural Outline ---', ...cues].join('\n');
}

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
  isTeacher = false,
  examMode,
  constraintResults,
  isScratchpad,
  compact,
}) {
  const [tipOpen, setTipOpen] = useState(false);
  const [detailTab, setDetailTab] = useState('task'); // 'task' | 'guide' | 'hints'
  const [quickRefOpen, setQuickRefOpen] = useState(false);
  const [step2Open, setStep2Open] = useState(false);
  const [listOpen, setListOpen] = useState(!compact);

  // However the challenge changes (list, Next button, reset), start on Task with the help closed
  const [shownChallengeId, setShownChallengeId] = useState(activeChallengeId);
  if (shownChallengeId !== activeChallengeId) {
    setShownChallengeId(activeChallengeId);
    setTipOpen(false);
    setStep2Open(false);
    setDetailTab('task');
  }

  const completedCount = completedIds.length;
  const totalCount = challenges.length;
  const activeChallenge = challenges.find((c) => c.id === activeChallengeId) || challenges[0];

  // Automatically fall back to Task if Exam Mode hides the Hints tab
  const effectiveTab = examMode && detailTab === 'hints' ? 'task' : detailTab;

  // Challenge 1 is always unlocked; Teacher Mode unlocks all 25 automatically
  const isUnlocked = (idx) => {
    if (isTeacher || unlockAll || idx === 0) return true;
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
      <span>
        {isTeacher
          ? `All ${totalCount} unlocked (Teacher)`
          : unlockAll
          ? `All ${totalCount} unlocked`
          : 'Unlocks in order'}
      </span>
      {!isTeacher && (
        <button
          type="button"
          onClick={onToggleUnlockAll}
          className="btn btn-quiet -mr-3"
          title="Unlock every challenge for classroom demos or revision"
        >
          {unlockAll ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
          {unlockAll ? 'Lock in order' : 'Unlock all'}
        </button>
      )}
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
          <div
            role="tablist"
            aria-label="Challenge help and guide tabs"
            className="inline-flex w-full rounded-md border border-line bg-canvas p-0.5 text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === 'task'}
              onClick={() => setDetailTab('task')}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-1.5 font-medium transition-colors ${
                effectiveTab === 'task'
                  ? 'bg-raised text-fg shadow-xs'
                  : 'text-muted hover:text-fg'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Task
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={effectiveTab === 'guide'}
              onClick={() => setDetailTab('guide')}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-1.5 font-medium transition-colors ${
                effectiveTab === 'guide'
                  ? 'bg-sky-400/15 text-sky-200 shadow-xs'
                  : 'text-muted hover:text-fg'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Syntax &amp; Guide
            </button>
            {!examMode && (
              <button
                type="button"
                role="tab"
                aria-selected={effectiveTab === 'hints'}
                onClick={() => setDetailTab('hints')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-1.5 font-medium transition-colors ${
                  effectiveTab === 'hints'
                    ? 'bg-amber-400/15 text-amber-200 shadow-xs'
                    : 'text-muted hover:text-fg'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Hints
              </button>
            )}
          </div>

          <header>
            <p className="text-sm text-faint">{activeChallenge.topic}</p>
            <h2 className="mt-1 text-lg font-semibold leading-snug text-balance">
              {activeChallenge.number}. {activeChallenge.title}
            </h2>
          </header>

          {effectiveTab === 'task' && (
            <>
              <p className="whitespace-pre-line text-sm leading-relaxed text-fg/90">
                {activeChallenge.scenario}
              </p>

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
                  Examiner tip and hints hidden in Exam Mode.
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

          {effectiveTab === 'guide' && (
            <div className="space-y-4">
              {examMode && (
                <p className="flex items-center gap-2 rounded-md bg-amber-400/10 px-3 py-2.5 text-sm text-amber-200">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Concept guide and example hidden in Exam Mode.
                </p>
              )}

              {activeChallenge.conceptGuide && !examMode && (
                <section className="card space-y-3 p-3">
                  <div className="space-y-1.5">
                    <h3 className="section-label text-sky-300">Concept explanation</h3>
                    <p className="text-sm leading-relaxed text-fg/90">
                      {activeChallenge.conceptGuide.explanation}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="section-label">Mini example</h4>
                    <pre className="code-font ide-scroller overflow-x-auto rounded border border-line bg-canvas p-2.5 text-xs leading-relaxed text-fg/90">
                      {activeChallenge.conceptGuide.syntaxExample}
                    </pre>
                  </div>
                </section>
              )}

              <section className="card overflow-hidden">
                <button
                  type="button"
                  aria-expanded={quickRefOpen}
                  onClick={() => setQuickRefOpen((prev) => !prev)}
                  className="flex min-h-11 w-full items-center justify-between px-3 text-left text-sm font-medium hover:bg-hover"
                >
                  Cambridge 0478 Quick Syntax Reference
                  {quickRefOpen ? (
                    <ChevronDown className="h-4 w-4 shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  )}
                </button>
                {quickRefOpen && (
                  <div className="divide-y divide-line border-t border-line">
                    {QUICK_SYNTAX_SECTIONS.map((sec) => (
                      <div key={sec.title} className="space-y-1.5 p-3">
                        <h4 className="text-xs font-semibold text-fg/90">{sec.title}</h4>
                        <pre className="code-font ide-scroller overflow-x-auto rounded border border-line bg-canvas p-2 text-xs leading-relaxed text-muted">
                          {sec.code}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {effectiveTab === 'hints' && !examMode && (
            <div className="space-y-3">
              <section className="rounded-lg border border-amber-400/30 bg-amber-400/5 p-3 space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-amber-200">
                  <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                  Step 1: Logic &amp; Variable Plan
                </h3>
                <p className="text-xs text-faint">Focus: {activeChallenge.topic}</p>
                <div className="space-y-1.5 text-sm leading-relaxed text-fg/90">
                  <p>{activeChallenge.examinerTip}</p>
                </div>
                <div className="space-y-1 border-t border-amber-400/20 pt-2">
                  <p className="section-label">Key checklist</p>
                  <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-muted">
                    {activeChallenge.constraints.map((c) => (
                      <li key={c.label}>{c.label}</li>
                    ))}
                  </ul>
                </div>
              </section>

              <section className="card overflow-hidden">
                <button
                  type="button"
                  aria-expanded={step2Open}
                  onClick={() => setStep2Open((prev) => !prev)}
                  className="flex min-h-11 w-full items-center justify-between px-3 text-left text-sm font-medium hover:bg-hover"
                >
                  <span>Step 2: Pseudocode Skeleton</span>
                  {step2Open ? (
                    <ChevronDown className="h-4 w-4 shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  )}
                </button>
                {step2Open && (
                  <div className="border-t border-line bg-canvas p-3">
                    <pre className="code-font ide-scroller overflow-x-auto whitespace-pre text-xs leading-relaxed text-muted">
                      {buildPseudocodeSkeleton(activeChallenge)}
                    </pre>
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}
    </BriefPane>
  );
}
