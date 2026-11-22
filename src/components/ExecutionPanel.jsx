import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal as TerminalIcon,
  Table2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  CornerDownLeft,
  Sparkles,
  ArrowRight,
  Trash2,
  FlaskConical,
} from 'lucide-react';

function Array2DPreview({ arr }) {
  const d1 = arr.dims[0];
  const d2 = arr.dims[1];
  const rows = [];
  for (let r = d1.low; r <= d1.high; r++) {
    const cols = [];
    for (let c = d2.low; c <= d2.high; c++) {
      cols.push(arr.data.get(`${r},${c}`));
    }
    rows.push({ r, cols });
  }
  return (
    <div className="mt-1.5 overflow-x-auto">
      <table className="code-font text-[11px] border-collapse">
        <thead>
          <tr>
            <th className="px-1.5 py-0.5 text-slate-500 border border-[#2d333b] bg-[#0d1117]">
              r\c
            </th>
            {rows[0]?.cols.map((_, ci) => (
              <th
                key={ci}
                className="px-2 py-0.5 text-sky-400 border border-[#2d333b] bg-[#0d1117]"
              >
                {d2.low + ci}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ r, cols }) => (
            <tr key={r}>
              <th className="px-1.5 py-0.5 text-sky-400 border border-[#2d333b] bg-[#0d1117]">
                {r}
              </th>
              {cols.map((val, ci) => (
                <td
                  key={ci}
                  className="px-2 py-0.5 text-center text-emerald-300 border border-[#2d333b] bg-[#161b22]"
                >
                  {val === '' ? '·' : String(val)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ExecutionPanel({
  activeTab,
  onSelectTab,
  fontSize,
  sessionState,
  onSubmitInput,
  onClearConsole,
  isScratchpad,
  onSubmitAndCheck,
  testReport,
  hasNextChallenge,
  onGoNextChallenge,
}) {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef(null);
  const consoleEndRef = useRef(null);

  const isWaitingInput = sessionState.status === 'waiting_input';

  useEffect(() => {
    if (isWaitingInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isWaitingInput, sessionState.pendingInput]);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [sessionState.outputs.length, sessionState.error, isWaitingInput]);

  const handleInputSubmit = (e) => {
    e.preventDefault();
    onSubmitInput(inputValue);
    setInputValue('');
  };

  const statusBadge = () => {
    switch (sessionState.status) {
      case 'running':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
            Stepping · Line {sessionState.currentLine}
          </span>
        );
      case 'waiting_input':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 border border-sky-500/40 px-2 py-0.5 text-[10px] font-semibold text-sky-300 animate-pulse">
            Waiting for INPUT
          </span>
        );
      case 'finished':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
            Finished ({sessionState.steps} steps)
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
            Error
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 border border-[#2d333b] px-2 py-0.5 text-[10px] font-medium text-slate-400">
            Idle
          </span>
        );
    }
  };

  return (
    <aside className="flex h-full flex-col border-l border-[#2d333b] bg-[#161b22] overflow-hidden">
      {/* Tabs Header */}
      <div className="flex items-center justify-between border-b border-[#2d333b] px-2.5 py-2 gap-2">
        <div className="flex items-center gap-1" role="tablist" aria-label="Execution views">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'console'}
            onClick={() => onSelectTab('console')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'console'
                ? 'bg-[#0d1117] text-sky-300 border border-[#2d333b]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d] border border-transparent'
            }`}
          >
            <TerminalIcon className="h-3.5 w-3.5" />
            <span>Console &amp; Tests</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'trace'}
            onClick={() => onSelectTab('trace')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'trace'
                ? 'bg-[#0d1117] text-emerald-300 border border-[#2d333b]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d] border border-transparent'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            <span>Trace &amp; Watch</span>
            {sessionState.trace.length > 0 && (
              <span className="rounded-full bg-emerald-500/20 px-1.5 text-[10px] font-mono text-emerald-300">
                {sessionState.trace.length}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-1.5">{statusBadge()}</div>
      </div>

      {/* Tab 1: Console & Test Runner */}
      {activeTab === 'console' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Interactive Console */}
          <div className="flex flex-col flex-1 min-h-[180px] overflow-hidden border-b border-[#2d333b]">
            <div className="flex items-center justify-between bg-[#0d1117]/80 px-3 py-1.5 border-b border-[#2d333b]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Interactive Console
              </span>
              <button
                type="button"
                onClick={onClearConsole}
                className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-300"
                title="Clear console output"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            </div>

            <div
              className="ide-scroller code-font flex-1 overflow-y-auto bg-[#0d1117] p-3 space-y-1.5"
              style={{ fontSize: `${Math.max(12, fontSize - 1)}px` }}
            >
              {sessionState.outputs.length === 0 &&
                !sessionState.error &&
                !isWaitingInput &&
                sessionState.status === 'ready' && (
                  <div className="text-slate-500 text-xs font-sans">
                    Click <strong className="text-emerald-400">Run</strong> or{' '}
                    <strong className="text-sky-400">Step</strong> to execute your Cambridge
                    pseudocode.
                  </div>
                )}

              {sessionState.outputs.map((line, idx) => (
                <div key={idx} className="flex items-start gap-2 text-emerald-300 break-words">
                  <span className="select-none text-slate-600">&gt;</span>
                  <span className="whitespace-pre-wrap">{line}</span>
                </div>
              ))}

              {/* Inline INPUT prompt */}
              {isWaitingInput && sessionState.pendingInput && (
                <form
                  onSubmit={handleInputSubmit}
                  className="mt-2 rounded-md border border-sky-500/50 bg-sky-500/10 p-2.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-sans text-sky-200">
                    <span>
                      <strong className="code-font text-sky-300">INPUT</strong>{' '}
                      <span className="code-font font-semibold">
                        {sessionState.pendingInput.targetName}
                      </span>
                    </span>
                    <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-mono text-sky-300">
                      {sessionState.pendingInput.dataType}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder={`Enter ${sessionState.pendingInput.dataType} value...`}
                      className="code-font flex-1 rounded border border-sky-500/40 bg-[#0d1117] px-2.5 py-1.5 text-sm text-slate-100 outline-none focus:border-sky-400"
                    />
                    <button
                      type="submit"
                      className="flex items-center gap-1 rounded bg-sky-600 hover:bg-sky-500 px-3 py-1.5 text-xs font-sans font-semibold text-white transition-colors"
                    >
                      <CornerDownLeft className="h-3.5 w-3.5" />
                      Send
                    </button>
                  </div>
                </form>
              )}

              {/* Error Display */}
              {sessionState.error && (
                <div className="mt-2 rounded-md border border-rose-500/40 bg-rose-500/10 p-3 font-sans text-xs text-rose-200 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-rose-300">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      {sessionState.error.kind || 'Error'}
                      {sessionState.error.line ? ` (Line ${sessionState.error.line})` : ''}
                    </span>
                  </div>
                  <p className="leading-relaxed text-rose-100/90">{sessionState.error.message}</p>
                </div>
              )}

              <div ref={consoleEndRef} />
            </div>
          </div>

          {/* Automated Test Runner (Challenge Mode) */}
          {!isScratchpad ? (
            <div className="flex flex-col flex-[1.15] overflow-hidden bg-[#161b22]">
              <div className="flex items-center justify-between border-b border-[#2d333b] px-3 py-2">
                <span className="text-xs font-semibold text-slate-200">
                  Automated Test Suite (4 Cases)
                </span>
                <button
                  type="button"
                  onClick={onSubmitAndCheck}
                  className="flex items-center gap-1.5 rounded-md bg-sky-600 hover:bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors shadow-sm"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Submit &amp; Check</span>
                </button>
              </div>

              <div className="ide-scroller flex-1 overflow-y-auto p-3 space-y-2.5">
                {!testReport ? (
                  <div className="rounded-md border border-dashed border-[#2d333b] bg-[#0d1117]/50 p-4 text-center text-xs text-slate-400">
                    Click <strong className="text-sky-300">Submit &amp; Check</strong> to run 4
                    automated Cambridge test cases (Normal, Boundary &amp; Erroneous data) against
                    your solution.
                  </div>
                ) : (
                  <>
                    {/* Summary Banner */}
                    {testReport.passedAll ? (
                      <div className="rounded-md border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs text-emerald-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                          <div>
                            <div className="font-semibold text-emerald-300">
                              Challenge Passed! (4/4 Tests)
                            </div>
                            <div className="text-[11px] text-emerald-200/80">
                              All outputs &amp; Cambridge syntax constraints verified.
                            </div>
                          </div>
                        </div>
                        {hasNextChallenge && (
                          <button
                            type="button"
                            onClick={onGoNextChallenge}
                            className="flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1.5 text-xs font-semibold text-white shrink-0 transition-colors"
                          >
                            Next
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                        {testReport.syntaxError
                          ? `Syntax Error on Line ${testReport.syntaxError.line}: ${testReport.syntaxError.message}`
                          : 'Some test cases or constraints did not pass yet. Inspect the results below.'}
                      </div>
                    )}

                    {/* Individual Test Case Cards */}
                    <div className="space-y-2">
                      {testReport.testResults.map((tr, idx) => (
                        <div
                          key={idx}
                          className={`rounded-md border p-2.5 text-xs ${
                            tr.passed
                              ? 'border-emerald-500/30 bg-emerald-500/5'
                              : 'border-rose-500/30 bg-rose-500/5'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-1.5 font-medium text-slate-200">
                              {tr.passed ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                              ) : (
                                <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                              )}
                              <span>{tr.name}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="rounded bg-[#0d1117] border border-[#2d333b] px-1.5 py-0.5 text-[10px] text-slate-400">
                                {tr.category}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  tr.passed
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-rose-500/20 text-rose-300'
                                }`}
                              >
                                {tr.passed ? 'PASS' : 'FAIL'}
                              </span>
                            </div>
                          </div>

                          <div className="code-font text-[11px] space-y-1 text-slate-400">
                            <div>
                              <span className="text-slate-500">Input: </span>
                              <span className="text-slate-300">[{tr.inputs.join(', ')}]</span>
                            </div>
                            <div>
                              <span className="text-slate-500">Expected: </span>
                              <span className="text-emerald-300">{tr.expected.join(' | ')}</span>
                            </div>
                            {!tr.passed && (
                              <div>
                                <span className="text-slate-500">Actual: </span>
                                <span className="text-rose-300">
                                  {tr.error
                                    ? tr.error
                                    : tr.actual.length > 0
                                    ? tr.actual.join(' | ')
                                    : '(no output)'}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3 bg-[#161b22] text-xs text-slate-400 flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>
                Scratchpad Mode: Automated grading is disabled. Switch to any challenge tab to run
                test cases.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Live Trace Table & Variable Watch */}
      {activeTab === 'trace' && (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Variable Watch Section */}
          <div className="border-b border-[#2d333b] p-3 max-h-[42%] overflow-y-auto ide-scroller">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Variable Watch ({sessionState.variables.length})
            </div>

            {sessionState.variables.length === 0 ? (
              <div className="text-xs text-slate-500">
                Run or Step through your code to inspect live variable &amp; array values.
              </div>
            ) : (
              <div className="space-y-1.5">
                {sessionState.variables.map((v, idx) => (
                  <div
                    key={`${v.scope}-${v.name}-${idx}`}
                    className="rounded-md border border-[#2d333b] bg-[#0d1117] px-2.5 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="code-font font-semibold text-sky-300 truncate">
                          {v.name}
                        </span>
                        {v.isConst && (
                          <span className="rounded bg-violet-500/20 px-1 py-0.5 text-[9px] font-bold text-violet-300">
                            CONST
                          </span>
                        )}
                        {v.scope !== 'Global' && (
                          <span className="rounded bg-amber-500/15 px-1 py-0.5 text-[9px] font-mono text-amber-300">
                            {v.scope}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {v.dataType}
                      </span>
                    </div>
                    <div className="code-font mt-1 text-emerald-300 break-all text-[11px]">
                      {v.formatted}
                    </div>
                    {v.value &&
                      typeof v.value === 'object' &&
                      v.value.kind === 'array' &&
                      v.value.dims.length === 2 && <Array2DPreview arr={v.value} />}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cambridge-Style Auto Trace Table */}
          <div className="flex flex-1 flex-col overflow-hidden p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Auto Trace Table (Cambridge Paper 2 Style)
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                {sessionState.trace.length} rows
              </span>
            </div>

            {sessionState.trace.length === 0 ? (
              <div className="rounded-md border border-dashed border-[#2d333b] bg-[#0d1117]/50 p-4 text-center text-xs text-slate-500">
                Every assignment, INPUT, loop update, and OUTPUT is automatically recorded here.
              </div>
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-label="Live Cambridge Trace Table"
                className="trace-table-wrapper ide-scroller flex-1 rounded-md border border-[#2d333b] bg-[#0d1117]"
              >
                <table className="trace-table code-font text-[11px]">
                  <thead>
                    <tr className="bg-[#1f2631] text-slate-300">
                      <th
                        scope="col"
                        className="border-b border-r border-[#2d333b] px-2 py-1.5 text-left font-semibold text-slate-400"
                      >
                        Line
                      </th>
                      {sessionState.traceColumns.map((col) => (
                        <th
                          key={col}
                          scope="col"
                          className="border-b border-r border-[#2d333b] px-2 py-1.5 text-left font-semibold text-sky-300 whitespace-nowrap"
                        >
                          {col}
                        </th>
                      ))}
                      <th
                        scope="col"
                        className="border-b border-[#2d333b] px-2 py-1.5 text-left font-semibold text-emerald-300 whitespace-nowrap"
                      >
                        OUTPUT
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessionState.trace.map((row, idx) => (
                      <tr
                        key={idx}
                        className="hover:bg-[#161b22] border-b border-[#2d333b]/60"
                      >
                        <th
                          scope="row"
                          className="border-b border-r border-[#2d333b]/70 bg-[#11161d] px-2 py-1 text-left font-normal text-slate-400"
                        >
                          {row.line}
                        </th>
                        {sessionState.traceColumns.map((col) => {
                          const isChanged = row.changedVar === col;
                          const val = row.values[col];
                          return (
                            <td
                              key={col}
                              className={`border-b border-r border-[#2d333b]/70 px-2 py-1 whitespace-nowrap ${
                                isChanged
                                  ? 'bg-sky-500/20 text-sky-200 font-bold'
                                  : 'text-slate-300'
                              }`}
                            >
                              {val !== undefined ? val : ''}
                            </td>
                          );
                        })}
                        <td className="border-b border-[#2d333b]/70 px-2 py-1 whitespace-nowrap text-emerald-300">
                          {row.output ?? ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
