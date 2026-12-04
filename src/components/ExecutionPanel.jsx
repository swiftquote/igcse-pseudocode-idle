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
} from 'lucide-react';
import ExaminerReportCard from './ExaminerReportCard.jsx';

function Array2DPreview({ arr }) {
  const d1 = arr.dims[0];
  const d2 = arr.dims[1];
  const rows = [];
  const maxRows = Math.min(d1.high, d1.low + 9);
  const maxCols = Math.min(d2.high, d2.low + 9);
  for (let r = d1.low; r <= maxRows; r++) {
    const cols = [];
    for (let c = d2.low; c <= maxCols; c++) {
      cols.push(arr.data.get(`${r},${c}`));
    }
    rows.push({ r, cols });
  }
  return (
    <div className="mt-1.5 overflow-x-auto">
      <table className="code-font text-xs border-collapse">
        <thead>
          <tr>
            <th className="px-1.5 py-0.5 text-faint border border-line bg-canvas">
              r\c
            </th>
            {rows[0]?.cols.map((_, ci) => (
              <th
                key={ci}
                className="px-2 py-0.5 text-accent border border-line bg-canvas"
              >
                {d2.low + ci}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ r, cols }) => (
            <tr key={r}>
              <th className="px-1.5 py-0.5 text-accent border border-line bg-canvas">
                {r}
              </th>
              {cols.map((val, ci) => (
                <td
                  key={ci}
                  className="px-2 py-0.5 text-center text-fg border border-line bg-panel"
                >
                  {val === '' ? '·' : typeof val === 'boolean' ? (val ? 'T' : 'F') : String(val)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const STATUS = {
  ready: { label: 'Ready', tone: 'text-faint' },
  running: { label: 'Paused', tone: 'text-amber-300' },
  waiting_input: { label: 'Waiting for INPUT', tone: 'text-accent' },
  finished: { label: 'Finished', tone: 'text-emerald-300' },
  error: { label: 'Error', tone: 'text-rose-300' },
};

function TestResult({ result }) {
  return (
    <li className="p-3 text-sm">
      <div className="flex items-start gap-2">
        {result.passed ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-label="Passed" />
        ) : (
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-label="Failed" />
        )}
        <span className="flex-1 font-medium">{result.name}</span>
        <span className="text-xs text-faint">{result.category}</span>
      </div>
      <dl className="code-font mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 pl-6 text-xs">
        <dt className="text-faint">Input</dt>
        <dd className="break-words">{result.inputs.join(', ') || '(none)'}</dd>
        <dt className="text-faint">Expected</dt>
        <dd className="break-words">{result.expected.join(' | ')}</dd>
        {!result.passed && (
          <>
            <dt className="text-faint">Actual</dt>
            <dd className="break-words text-rose-300">
              {result.error || result.actual.join(' | ') || '(no output)'}
            </dd>
          </>
        )}
      </dl>
    </li>
  );
}

function TestSuite({ report, onSubmit, hasNext, onGoNext }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3 py-1.5">
        <h2 className="text-sm font-semibold">Tests</h2>
        <button type="button" onClick={onSubmit} className="btn btn-primary">
          <Sparkles className="h-4 w-4" />
          Submit &amp; check
        </button>
      </div>

      <div className="ide-scroller min-h-0 flex-1 overflow-y-auto p-4" aria-live="polite">
        {!report ? (
          <p className="text-sm leading-relaxed text-muted">
            <strong className="font-semibold text-fg">Submit &amp; check</strong> runs your program
            against 4 tests covering normal, boundary and erroneous data.
          </p>
        ) : (
          <div className="mx-auto max-w-3xl space-y-4">
            {report.passedAll ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-400/40 bg-emerald-500/10 p-3">
                <p className="font-semibold text-emerald-200">Challenge passed</p>
                {hasNext && (
                  <button type="button" onClick={onGoNext} className="btn btn-run">
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            ) : (
              <p className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 text-sm leading-relaxed text-amber-100">
                {report.syntaxError
                  ? `Syntax error on line ${report.syntaxError.line}: ${report.syntaxError.message}`
                  : 'Not there yet. Check the failed tests below and the requirements in the brief.'}
              </p>
            )}
            {report.testResults.length > 0 && (
              <ul className="card divide-y divide-line">
                {report.testResults.map((result, idx) => (
                  <TestResult key={idx} result={result} />
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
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
  isFifteenMarkerMode,
  onSubmitAndCheck,
  testReport,
  fifteenReport,
  requirements,
  onGradeFifteenMarker,
  onRunSampleScenario,
  hasNextChallenge,
  onGoNextChallenge,
}) {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef(null);
  const consoleRef = useRef(null);

  const isWaitingInput = sessionState.status === 'waiting_input';
  const isIdle = sessionState.status === 'ready';
  const status = STATUS[sessionState.status] ?? STATUS.ready;

  // A finished report gets the room until the program is run again.
  const hasReport = isFifteenMarkerMode ? fifteenReport : !isScratchpad && testReport;
  const consoleSize = isScratchpad
    ? 'flex-1'
    : hasReport && isIdle
    ? 'h-24 shrink-0'
    : 'h-[45%] shrink-0';

  useEffect(() => {
    if (isWaitingInput) inputRef.current?.focus();
  }, [isWaitingInput, sessionState.pendingInput]);

  useEffect(() => {
    const el = consoleRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [sessionState.outputs.length, sessionState.error, isWaitingInput]);

  const handleInputSubmit = (e) => {
    e.preventDefault();
    onSubmitInput(inputValue);
    setInputValue('');
  };

  return (
    <aside aria-label="Console and marking" className="flex h-full flex-col bg-panel">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-2">
        <div className="flex" role="tablist" aria-label="Execution views">
          <button
            type="button"
            id="exec-console-tab"
            role="tab"
            aria-selected={activeTab === 'console'}
            onClick={() => onSelectTab('console')}
            className="ide-tab flex min-h-11 items-center whitespace-nowrap gap-1.5 px-2.5 text-sm font-medium"
          >
            <TerminalIcon className="h-4 w-4" aria-hidden="true" />
            Console
          </button>
          <button
            type="button"
            id="exec-trace-tab"
            role="tab"
            aria-selected={activeTab === 'trace'}
            onClick={() => onSelectTab('trace')}
            className="ide-tab flex min-h-11 items-center whitespace-nowrap gap-1.5 px-2.5 text-sm font-medium"
          >
            <Table2 className="h-4 w-4" aria-hidden="true" />
            Trace table
          </button>
        </div>
        <span className={`truncate pr-1 text-sm font-medium ${status.tone}`} role="status">
          {status.label}
          {sessionState.status === 'running' && ` at line ${sessionState.currentLine}`}
        </span>
      </div>

      {/* Tab Panel 1: Console & Grader */}
      <div
        role="tabpanel"
        aria-labelledby="exec-console-tab"
        hidden={activeTab !== 'console'}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className={`relative flex min-h-0 flex-col border-b border-line ${consoleSize}`}>
          <div
            ref={consoleRef}
            className="ide-scroller code-font flex-1 space-y-1 overflow-y-auto bg-canvas p-3 pr-14"
            style={{ fontSize: `${fontSize}px` }}
          >
            {isIdle && !sessionState.error && (
              <p className="font-sans text-sm text-faint">Program output appears here.</p>
            )}

            {sessionState.warnings?.map((w, idx) => (
              <p key={`warn-${idx}`} className="font-sans text-sm text-amber-200">
                Note: {w}
              </p>
            ))}

            {sessionState.outputs.map((line, idx) => (
              <div key={idx} className="whitespace-pre-wrap break-words">
                {line}
              </div>
            ))}

            {isWaitingInput && sessionState.pendingInput && (
              <form
                onSubmit={handleInputSubmit}
                className="-mr-11 mt-2 space-y-2 rounded-lg border border-accent/60 bg-accent/10 p-3"
              >
                <label
                  htmlFor="program-input"
                  className="flex items-baseline justify-between gap-2 text-sm"
                >
                  <span>
                    <span className="text-accent">INPUT</span> {sessionState.pendingInput.targetName}
                  </span>
                  <span className="text-xs text-muted">{sessionState.pendingInput.dataType}</span>
                </label>
                <div className="flex gap-2">
                  <input
                    id="program-input"
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="send"
                    className="h-11 min-w-0 flex-1 rounded-md border border-line-strong bg-canvas px-3"
                  />
                  <button type="submit" className="btn btn-primary h-11 font-sans">
                    <CornerDownLeft className="h-4 w-4" />
                    Enter
                  </button>
                </div>
              </form>
            )}

            {sessionState.error && (
              <div
                role="alert"
                className="-mr-11 mt-2 rounded-lg border border-rose-400/50 bg-rose-500/10 p-3 font-sans text-sm"
              >
                <p className="flex items-center gap-1.5 font-semibold text-rose-200">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {sessionState.error.kind || 'Error'}
                  {sessionState.error.line ? ` on line ${sessionState.error.line}` : ''}
                </p>
                <p className="mt-1 leading-relaxed">{sessionState.error.message}</p>
              </div>
            )}
          </div>

          {!isIdle && !isWaitingInput && !sessionState.error && (
            <button
              type="button"
              onClick={onClearConsole}
              className="btn btn-quiet absolute right-1 top-1 px-2"
              title="Clear console"
              aria-label="Clear console"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        {isFifteenMarkerMode ? (
          <ExaminerReportCard
            report={fifteenReport}
            requirements={requirements}
            onGrade={onGradeFifteenMarker}
            onRunSampleScenario={onRunSampleScenario}
            hasNext={hasNextChallenge}
            onGoNext={onGoNextChallenge}
          />
        ) : (
          !isScratchpad && (
            <TestSuite
              report={testReport}
              onSubmit={onSubmitAndCheck}
              hasNext={hasNextChallenge}
              onGoNext={onGoNextChallenge}
            />
          )
        )}
      </div>

      {/* Tab Panel 2: Live Trace Table & Variable Watch */}
      <div
        role="tabpanel"
        aria-labelledby="exec-trace-tab"
        hidden={activeTab !== 'trace'}
        className="flex flex-1 flex-col overflow-hidden"
      >
        <div className="border-b border-line p-3 max-h-[42%] overflow-y-auto ide-scroller">
          <div className="section-label mb-2">
            Variable Watch ({sessionState.variables.length})
          </div>

          {sessionState.variables.length === 0 ? (
            <div className="text-sm text-muted">
              Run or Step through your code to inspect live variable &amp; array values.
            </div>
          ) : (
            <div className="space-y-1.5">
              {sessionState.variables.map((v, idx) => (
                <div
                  key={`${v.scope}-${v.name}-${idx}`}
                  className="rounded-md border border-line bg-canvas px-2.5 py-2 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="code-font font-semibold text-accent truncate">
                        {v.name}
                      </span>
                      {v.isConst && (
                        <span className="rounded bg-violet-500/20 px-1 py-0.5 text-xs font-bold text-violet-300">
                          CONST
                        </span>
                      )}
                      {v.scope !== 'Global' && (
                        <span className="rounded bg-amber-500/15 px-1 py-0.5 text-xs font-mono text-amber-300">
                          {v.scope}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono text-faint shrink-0">
                      {v.dataType}
                    </span>
                  </div>
                  <div className="code-font mt-1 text-fg break-all text-sm">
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

        <div className="flex flex-1 flex-col overflow-hidden p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="section-label">
              Auto Trace Table
            </span>
            <span className="text-xs font-mono text-faint">
              {sessionState.trace.length} rows
            </span>
          </div>

          {sessionState.trace.length === 0 ? (
            <div className="text-sm text-muted">
              Every assignment, INPUT, loop update, and OUTPUT is automatically recorded here.
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-label="Live Cambridge Trace Table"
              className="trace-table-wrapper ide-scroller flex-1 rounded-md border border-line bg-canvas"
            >
              <table className="trace-table code-font text-sm">
                <thead>
                  <tr className="bg-hover text-fg">
                    <th
                      scope="col"
                      className="border-b border-r border-line px-2 py-1.5 text-left font-semibold text-muted"
                    >
                      Line
                    </th>
                    {sessionState.traceColumns.map((col) => (
                      <th
                        key={col}
                        scope="col"
                        className="border-b border-r border-line px-2 py-1.5 text-left font-semibold text-accent whitespace-nowrap"
                      >
                        {col}
                      </th>
                    ))}
                    <th
                      scope="col"
                      className="border-b border-line px-2 py-1.5 text-left font-semibold text-fg whitespace-nowrap"
                    >
                      OUTPUT
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sessionState.trace.slice(0, 400).map((row, idx) => (
                    <tr key={idx} className="hover:bg-panel border-b border-line">
                      <th
                        scope="row"
                        className="border-b border-r border-line bg-panel px-2 py-1 text-left font-normal text-muted"
                      >
                        {row.line}
                      </th>
                      {sessionState.traceColumns.map((col) => {
                        const isChanged = row.changedVar === col;
                        const val = row.values[col];
                        return (
                          <td
                            key={col}
                            className={`border-b border-r border-line px-2 py-1 whitespace-nowrap ${
                              isChanged
                                ? 'bg-accent/20 text-accent font-bold'
                                : 'text-fg'
                            }`}
                          >
                            {val !== undefined ? val : ''}
                          </td>
                        );
                      })}
                      <td className="border-b border-line px-2 py-1 whitespace-nowrap text-fg">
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
    </aside>
  );
}
