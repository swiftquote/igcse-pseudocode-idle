import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Play,
} from 'lucide-react';

function StatusBadge({ code }) {
  if (code === 'SEEN') {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
        ✓ SEEN
      </span>
    );
  }
  if (code === 'NE') {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-bold text-amber-300">
        ~ NE (Partially Met)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 border border-rose-500/40 px-2 py-0.5 text-[10px] font-bold text-rose-300">
      ✗ CROSS
    </span>
  );
}

export default function ExaminerReportCard({
  report,
  onGrade,
  onRunSampleScenario,
  hasNext,
  onGoNext,
}) {
  const [expandedIdx, setExpandedIdx] = useState(null);

  return (
    <div className="flex flex-col flex-[1.3] overflow-hidden bg-[#161b22]">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2d333b] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <Award className="h-4 w-4 text-amber-400" />
          <span className="text-xs font-semibold text-slate-100">
            AO2 / AO3 Examiner Grader
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onRunSampleScenario}
            className="flex items-center gap-1 rounded-md border border-[#2d333b] bg-[#0d1117] hover:bg-[#21262d] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors"
            title="Auto-run Scenario 1 inputs into the Console & Trace Table"
          >
            <Play className="h-3 w-3 text-emerald-400" />
            <span>Sample Run</span>
          </button>
          <button
            type="button"
            onClick={onGrade}
            className="flex items-center gap-1.5 rounded-md bg-amber-600 hover:bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Grade /15</span>
          </button>
        </div>
      </div>

      {/* Report Body */}
      <div className="ide-scroller flex-1 overflow-y-auto p-3 space-y-3">
        {!report ? (
          <div className="rounded-md border border-dashed border-[#2d333b] bg-[#0d1117]/50 p-4 text-center text-xs text-slate-400 space-y-1">
            <p>
              Click <strong className="text-amber-300">Grade /15</strong> to evaluate your
              solution with the two-layer Cambridge 0478 Examiner Engine:
            </p>
            <p className="text-[11px] text-slate-500">
              Layer A: 3 Behavioral &amp; Validation Test Cases · Layer B: Official AO2 (0–9) + AO3
              (0–6) Band Grader
            </p>
          </div>
        ) : (
          <>
            {/* Score Tiles: AO2, AO3, Total /15 */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-md border border-sky-500/30 bg-[#0d1117] p-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                  AO2 (Tech &amp; Data)
                </div>
                <div className="mt-0.5 font-mono text-lg font-bold text-slate-100">
                  {report.ao2} <span className="text-xs font-normal text-slate-500">/ 9</span>
                </div>
                <div className="text-[10px] text-slate-400 truncate" title={report.ao2Band}>
                  {report.ao2Band}
                </div>
              </div>

              <div className="rounded-md border border-violet-500/30 bg-[#0d1117] p-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-violet-400">
                  AO3 (Quality)
                </div>
                <div className="mt-0.5 font-mono text-lg font-bold text-slate-100">
                  {report.ao3} <span className="text-xs font-normal text-slate-500">/ 6</span>
                </div>
                <div className="text-[10px] text-slate-400 truncate" title={report.ao3Band}>
                  {report.ao3Band}
                </div>
              </div>

              <div
                className={`rounded-md border p-2.5 ${
                  report.totalMarks >= 13
                    ? 'border-emerald-500/50 bg-emerald-500/10'
                    : report.totalMarks >= 8
                    ? 'border-amber-500/50 bg-amber-500/10'
                    : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  Estimated Mark
                </div>
                <div className="mt-0.5 flex items-baseline justify-between">
                  <span className="font-mono text-xl font-bold text-white">
                    {report.totalMarks}
                    <span className="text-xs font-normal text-slate-400"> / 15</span>
                  </span>
                  {report.totalMarks >= 12 && hasNext && (
                    <button
                      type="button"
                      onClick={onGoNext}
                      className="rounded bg-emerald-600 hover:bg-emerald-500 p-1 text-white"
                      title="Next 15-Marker Scenario"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="text-[10px] text-slate-300">
                  {report.totalMarks === 15
                    ? 'Full Marks (A*)'
                    : report.totalMarks >= 12
                    ? 'Top Band'
                    : report.totalMarks >= 8
                    ? 'Mid Band'
                    : 'Developing'}
                </div>
              </div>
            </div>

            {/* Official R1, R2, R3 Status Strip */}
            <div className="rounded-md border border-[#2d333b] bg-[#0d1117] p-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Examiner Requirement Annotations
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {['R1', 'R2', 'R3'].map((rk) => (
                  <div
                    key={rk}
                    className="flex flex-col items-start gap-1 rounded border border-[#2d333b] bg-[#161b22] p-2"
                  >
                    <span className="font-mono text-[11px] font-bold text-slate-300">{rk}</span>
                    <StatusBadge code={report.requirementBadges?.[rk]} />
                  </div>
                ))}
              </div>
            </div>

            {/* Examiner Feedback Bullets */}
            {report.feedback?.length > 0 && (
              <div className="rounded-md border border-[#2d333b] bg-[#0d1117] p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <span>Examiner Report Feedback</span>
                  {typeof report.commentCount === 'number' && (
                    <span className="font-mono text-slate-500">
                      {report.commentCount} comments · {report.meaningfulIdRatio}% clear IDs
                    </span>
                  )}
                </div>
                <ul className="space-y-1 text-xs text-slate-200">
                  {report.feedback.map((item, i) => (
                    <li key={i} className="leading-relaxed flex items-start gap-1.5">
                      <span className="text-sky-400 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 3 Behavioral Test Scenarios */}
            {report.scenarioResults?.length > 0 && (
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Behavioral &amp; Validation Test Scenarios ({report.scenarioResults.filter((s) => s.passed).length}/
                  {report.scenarioResults.length} Passed)
                </div>

                {report.scenarioResults.map((sc, idx) => {
                  const isOpen = expandedIdx === idx;
                  return (
                    <div
                      key={idx}
                      className={`rounded-md border p-2.5 text-xs ${
                        sc.passed
                          ? 'border-emerald-500/30 bg-emerald-500/5'
                          : 'border-rose-500/30 bg-rose-500/5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedIdx(isOpen ? null : idx)}
                          className="flex items-center gap-1.5 font-medium text-slate-200 text-left"
                        >
                          {sc.passed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                          )}
                          <span>{sc.name}</span>
                          {isOpen ? (
                            <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          )}
                        </button>
                        <span className="rounded bg-[#0d1117] border border-[#2d333b] px-1.5 py-0.5 text-[10px] text-slate-400 shrink-0">
                          {sc.category}
                        </span>
                      </div>

                      {!sc.passed && (
                        <div className="code-font mt-1.5 space-y-1 text-[11px]">
                          {sc.error && <div className="text-rose-300">Error: {sc.error}</div>}
                          {sc.missingValues?.length > 0 && (
                            <div className="text-amber-200">
                              Missing expected values in OUTPUT: [{sc.missingValues.join(', ')}]
                            </div>
                          )}
                          {sc.forbiddenTriggered?.length > 0 && (
                            <div className="text-rose-300">
                              Unexpected output detected: [{sc.forbiddenTriggered.join(', ')}]
                            </div>
                          )}
                        </div>
                      )}

                      {isOpen && (
                        <div className="code-font mt-2 border-t border-[#2d333b] pt-2 text-[11px] space-y-1 text-slate-400">
                          <div>
                            <span className="text-slate-500">Matched Values: </span>
                            <span className="text-emerald-300">
                              {sc.matchedValues?.length > 0
                                ? sc.matchedValues.join(', ')
                                : '(none)'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500">Console Output ({sc.outputs.length} lines):</span>
                            <pre className="mt-1 max-h-28 overflow-y-auto rounded bg-[#0d1117] p-2 text-slate-300 whitespace-pre-wrap">
                              {sc.outputs.length > 0 ? sc.outputs.join('\n') : '(no output)'}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
