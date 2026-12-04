import React, { useState } from 'react';
import { CheckCircle2, Circle, ChevronDown, ChevronRight, Lightbulb, ShieldAlert } from 'lucide-react';
import BriefPane, { listItemClass } from './BriefPane.jsx';
import QuestionBrief from './QuestionBrief.jsx';
import RequirementBadge from './RequirementBadge.jsx';
import { markTone } from './marks.js';

export default function FifteenMarkerSidebar({
  questions,
  activeQuestionId,
  onSelectQuestion,
  scoresById,
  examMode,
  liveReport,
  onLoadModelSolution,
  tickedRequirements,
  onToggleRequirement,
  compact,
}) {
  const [showModel, setShowModel] = useState(false);
  const [briefMode, setBriefMode] = useState('exam'); // 'exam' | 'scaffold'
  const [scaffoldOpen, setScaffoldOpen] = useState(true);
  const [listOpen, setListOpen] = useState(!compact);

  const isComplete = (rec) => rec && (rec.passedAllScenarios || rec.totalMarks >= 12);
  const completedCount = questions.filter((q) => isComplete(scoresById[q.id])).length;

  const activeQ = questions.find((q) => q.id === activeQuestionId) || questions[0];
  const activeBadges =
    liveReport?.requirementBadges ?? scoresById[activeQ.id]?.requirementBadges ?? null;

  const list = (
    <ul className="space-y-0.5">
      {questions.map((q) => {
        const rec = scoresById[q.id];
        return (
          <li key={q.id}>
            <button
              type="button"
              aria-current={q.id === activeQ.id ? 'true' : undefined}
              onClick={() => {
                setShowModel(false);
                if (compact) setListOpen(false);
                onSelectQuestion(q.id);
              }}
              className={listItemClass(q.id === activeQ.id)}
            >
              {isComplete(rec) ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-label="Complete" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-line-strong" aria-hidden="true" />
              )}
              <span className="w-5 shrink-0 font-mono text-xs text-faint">{q.number}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{q.title}</span>
                <span className="block truncate text-xs font-normal text-faint">{q.paperRef}</span>
              </span>
              {rec && (
                <span className={`shrink-0 font-mono text-sm font-semibold ${markTone(rec.totalMarks).text}`}>
                  {rec.totalMarks}/15
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <BriefPane
      heading="Past-paper questions"
      progress={`${completedCount} of ${questions.length} complete`}
      percent={(completedCount / questions.length) * 100}
      compact={compact}
      listOpen={listOpen}
      onToggleList={() => setListOpen((open) => !open)}
      list={list}
    >
      <header className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-faint">{activeQ.paperRef} · 15 marks</p>
          {!examMode && activeQ.scaffoldHints && (
            <div
              role="group"
              aria-label="Problem brief view mode"
              className="inline-flex rounded-md border border-line bg-canvas p-0.5 text-xs"
            >
              <button
                type="button"
                aria-pressed={briefMode === 'exam'}
                onClick={() => setBriefMode('exam')}
                className={`rounded px-2 py-1 font-medium transition-colors touch:min-h-11 ${
                  briefMode === 'exam'
                    ? 'bg-raised text-fg shadow-xs'
                    : 'text-muted hover:text-fg'
                }`}
              >
                Exam View
              </button>
              <button
                type="button"
                aria-pressed={briefMode === 'scaffold'}
                onClick={() => {
                  setBriefMode('scaffold');
                  setScaffoldOpen(true);
                }}
                className={`rounded px-2 py-1 font-medium transition-colors touch:min-h-11 ${
                  briefMode === 'scaffold'
                    ? 'bg-amber-400/15 text-amber-200 shadow-xs'
                    : 'text-muted hover:text-fg'
                }`}
              >
                Scaffolded Hints
              </button>
            </div>
          )}
        </div>
        <h2 className="text-lg font-semibold leading-snug text-balance">
          {activeQ.number}. {activeQ.title}
        </h2>
      </header>

      <QuestionBrief
        text={activeQ.scenarioBrief}
        ticked={tickedRequirements}
        onToggle={onToggleRequirement}
      />

      {!examMode && briefMode === 'scaffold' && activeQ.scaffoldHints && (
        <section className="overflow-hidden rounded-lg border border-amber-400/30 bg-amber-400/5">
          <button
            type="button"
            aria-expanded={scaffoldOpen}
            onClick={() => setScaffoldOpen((o) => !o)}
            className="flex min-h-10 w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold tracking-wide text-amber-200 hover:bg-amber-400/10"
          >
            <span className="flex items-center gap-2">
              <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
              Teacher Scaffold &amp; Data Structure Hints
            </span>
            {scaffoldOpen ? (
              <ChevronDown className="h-4 w-4 shrink-0" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0" />
            )}
          </button>
          {scaffoldOpen && (
            <div className="border-t border-amber-400/20 px-3 py-2.5">
              <p className="whitespace-pre-line text-xs leading-relaxed text-fg/85">
                {activeQ.scaffoldHints}
              </p>
            </div>
          )}
        </section>
      )}

      {activeQ.mandatoryStructures?.length > 0 && (
        <section className="space-y-2">
          <h3 className="section-label">Use these exact names</h3>
          <div className="flex flex-wrap gap-1.5">
            {activeQ.mandatoryStructures.map((name) => (
              <code
                key={name}
                className="code-font rounded border border-line-strong bg-raised px-2 py-0.5 text-sm text-fg"
              >
                {name}
              </code>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-2">
        <h3 className="section-label">Mark scheme requirements</h3>
        <ul className="card divide-y divide-line">
          {['R1', 'R2', 'R3'].map((rk) => (
            <li key={rk} className="flex items-start gap-3 p-3 text-sm">
              <span className="font-mono font-semibold">{rk}</span>
              <span className="flex-1 leading-relaxed text-muted">
                {activeQ.requirements[rk].summary}
              </span>
              <RequirementBadge status={activeBadges?.[rk]} />
            </li>
          ))}
        </ul>
      </section>

      {examMode ? (
        <p className="flex items-center gap-2 rounded-md bg-amber-400/10 px-3 py-2.5 text-sm text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          Model solution and scaffold hints locked in Exam Mode.
        </p>
      ) : (
        <section className="card overflow-hidden">
          <button
            type="button"
            aria-expanded={showModel}
            onClick={() => setShowModel((m) => !m)}
            className="flex min-h-11 w-full items-center justify-between px-3 text-sm font-medium hover:bg-hover"
          >
            15/15 model solution
            {showModel ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
          {showModel && (
            <div className="space-y-3 border-t border-line bg-canvas p-3">
              <button
                type="button"
                onClick={() => onLoadModelSolution(activeQ.modelSolution)}
                className="btn"
              >
                Load into editor
              </button>
              <pre className="code-font ide-scroller overflow-x-auto whitespace-pre text-xs leading-relaxed text-muted">
                {activeQ.modelSolution}
              </pre>
            </div>
          )}
        </section>
      )}
    </BriefPane>
  );
}
