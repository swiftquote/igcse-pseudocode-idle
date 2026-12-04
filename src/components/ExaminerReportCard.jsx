import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight, ChevronDown, ChevronRight, Play, Sparkles } from 'lucide-react';
import RequirementBadge from './RequirementBadge.jsx';
import { markTone } from './marks.js';

function overallBand(total) {
  if (total === 15) return 'Full marks (A*)';
  if (total >= 12) return 'Top band';
  if (total >= 8) return 'Middle band';
  return 'Developing';
}

/** One segment per mark, so the bar can be counted as well as read. */
function MarkBar({ code, name, score, max, band }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold">
          {code} <span className="font-normal text-muted">{name}</span>
        </span>
        <span className="font-mono text-base font-semibold tabular-nums">
          {score}
          <span className="text-sm font-normal text-faint"> / {max}</span>
        </span>
      </div>
      <div
        role="meter"
        aria-label={`${code} ${name}`}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={score}
        className="mt-1.5 flex gap-0.5"
      >
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-sm ${i < score ? 'bg-accent' : 'bg-hover'}`} />
        ))}
      </div>
      <p className="mt-1 text-xs text-muted">{band}</p>
    </div>
  );
}

/** Some grader messages open with their own ✓ or ✗: use it as the bullet. */
function FeedbackItem({ text }) {
  const [, mark, message] = text.match(/^([✓✗]?)\s*([\s\S]*)$/);
  const tone = { '✓': 'text-emerald-400', '✗': 'text-rose-400' }[mark] ?? 'text-accent';
  return (
    <li className="flex gap-2">
      <span className={`w-3 shrink-0 text-center font-bold ${tone}`}>{mark || '•'}</span>
      <span>{message}</span>
    </li>
  );
}

function ScenarioResult({ result }) {
  const [open, setOpen] = useState(false);
  const Chevron = open ? ChevronDown : ChevronRight;

  return (
    <li className="p-3 text-sm">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-start gap-2 text-left touch:min-h-8"
      >
        {result.passed ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-label="Passed" />
        ) : (
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-label="Failed" />
        )}
        <span className="flex-1">
          <span className="block font-medium">{result.name}</span>
          <span className="block text-xs text-faint">{result.category}</span>
        </span>
        <Chevron className="mt-0.5 h-4 w-4 shrink-0 text-faint" aria-hidden="true" />
      </button>

      {!result.passed && (
        <div className="mt-2 space-y-1 pl-6 leading-relaxed">
          {result.error && <p className="text-rose-300">{result.error}</p>}
          {result.missingValues?.length > 0 && (
            <p className="text-amber-200">
              Missing from OUTPUT: <span className="code-font">{result.missingValues.join(', ')}</span>
            </p>
          )}
          {result.forbiddenTriggered?.length > 0 && (
            <p className="text-rose-300">
              Should not be output:{' '}
              <span className="code-font">{result.forbiddenTriggered.join(', ')}</span>
            </p>
          )}
        </div>
      )}

      {open && (
        <div className="mt-2 space-y-2 pl-6 text-muted">
          <p>
            Matched:{' '}
            <span className="code-font text-fg">
              {result.matchedValues?.length > 0 ? result.matchedValues.join(', ') : 'nothing'}
            </span>
          </p>
          <pre className="code-font ide-scroller max-h-48 overflow-y-auto whitespace-pre-wrap rounded-md bg-canvas p-2 text-xs text-fg">
            {result.outputs.length > 0 ? result.outputs.join('\n') : '(no output)'}
          </pre>
        </div>
      )}
    </li>
  );
}

export default function ExaminerReportCard({
  report,
  requirements,
  onGrade,
  onRunSampleScenario,
  hasNext,
  onGoNext,
}) {
  const passedScenarios = report?.scenarioResults?.filter((s) => s.passed).length ?? 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3 py-1.5">
        <h2 className="truncate text-sm font-semibold">Report</h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onRunSampleScenario}
            className="btn"
            title="Run scenario 1 with its sample inputs in the console"
          >
            <Play className="h-3.5 w-3.5" />
            Sample run
          </button>
          <button type="button" onClick={onGrade} className="btn btn-primary">
            <Sparkles className="h-4 w-4" />
            Grade /15
          </button>
        </div>
      </div>

      <div className="ide-scroller min-h-0 flex-1 overflow-y-auto p-4" aria-live="polite">
        {!report ? (
          <p className="text-sm leading-relaxed text-muted">
            <strong className="font-semibold text-fg">Grade /15</strong> runs your program against 3
            test scenarios, then marks it like an examiner: AO2 out of 9 and AO3 out of 6.
          </p>
        ) : (
          <div className="mx-auto max-w-3xl space-y-5">
            <section className="card p-4" aria-label="Estimated mark">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-3">
                  <span
                    className={`font-mono text-5xl font-bold leading-none tabular-nums ${
                      markTone(report.totalMarks).text
                    }`}
                  >
                    {report.totalMarks}
                  </span>
                  <span>
                    <span className="block text-lg font-semibold leading-tight">out of 15</span>
                    <span className="block text-sm text-muted">{overallBand(report.totalMarks)}</span>
                  </span>
                </div>
                {report.totalMarks >= 12 && hasNext && (
                  <button type="button" onClick={onGoNext} className="btn">
                    Next question
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="mt-4 space-y-3 border-t border-line pt-4">
                <MarkBar
                  code="AO2"
                  name="Techniques and data"
                  score={report.ao2}
                  max={9}
                  band={report.ao2Band}
                />
                <MarkBar
                  code="AO3"
                  name="Quality of solution"
                  score={report.ao3}
                  max={6}
                  band={report.ao3Band}
                />
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="section-label">Requirements</h3>
              <ul className="card divide-y divide-line">
                {['R1', 'R2', 'R3'].map((rk) => (
                  <li key={rk} className="flex items-start gap-3 p-3 text-sm">
                    <span className="font-mono font-semibold">{rk}</span>
                    <span className="flex-1 leading-relaxed text-muted">
                      {requirements?.[rk]?.summary}
                    </span>
                    <RequirementBadge status={report.requirementBadges?.[rk]} />
                  </li>
                ))}
              </ul>
            </section>

            {report.feedback?.length > 0 && (
              <section className="space-y-2">
                <h3 className="section-label">Examiner feedback</h3>
                <ul className="space-y-2 text-sm leading-relaxed">
                  {report.feedback.map((item, i) => (
                    <FeedbackItem key={i} text={item} />
                  ))}
                </ul>
                {typeof report.commentCount === 'number' && (
                  <p className="text-xs text-faint">
                    {report.commentCount} comments, {report.meaningfulIdRatio}% meaningful identifiers
                  </p>
                )}
              </section>
            )}

            {report.scenarioResults?.length > 0 && (
              <section className="space-y-2">
                <h3 className="section-label">
                  Test scenarios: {passedScenarios} of {report.scenarioResults.length} passed
                </h3>
                <ul className="card divide-y divide-line">
                  {report.scenarioResults.map((result, idx) => (
                    <ScenarioResult key={idx} result={result} />
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
