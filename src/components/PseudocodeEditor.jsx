import React, { useRef, useMemo } from 'react';
import {
  Play,
  StepForward,
  Square,
  RotateCcw,
  FileCode2,
  FlaskConical,
  FastForward,
} from 'lucide-react';
import { KEYWORDS, BUILTINS, DATA_TYPES } from '../engine/lexer.js';

const QUICK_INSERTS = [
  { label: '<-', text: ' <- ' },
  { label: '<>', text: ' <> ' },
  { label: '<=', text: ' <= ' },
  { label: '>=', text: ' >= ' },
  { label: 'DECLARE', text: 'DECLARE Name : INTEGER' },
  { label: 'OUTPUT', text: 'OUTPUT ' },
  { label: 'INPUT', text: 'INPUT ' },
];

const ALL_AUTOCOMPLETE = [
  ...Array.from(KEYWORDS),
  ...Array.from(BUILTINS).map((b) => `${b}()`),
].sort();

function highlightLine(lineText) {
  if (!lineText) return '\u00A0';

  const parts = [];
  let i = 0;
  const len = lineText.length;

  while (i < len) {
    // Comment
    if (lineText[i] === '/' && lineText[i + 1] === '/') {
      parts.push(
        <span key={i} className="text-slate-500 italic">
          {lineText.slice(i)}
        </span>
      );
      break;
    }

    // String literal
    if (lineText[i] === '"') {
      let j = i + 1;
      while (j < len && lineText[j] !== '"') {
        if (lineText[j] === '\\' && j + 1 < len) j++;
        j++;
      }
      if (j < len) j++;
      parts.push(
        <span key={i} className="text-emerald-300">
          {lineText.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    // Char literal
    if (lineText[i] === "'") {
      let j = i + 1;
      while (j < len && lineText[j] !== "'") j++;
      if (j < len) j++;
      parts.push(
        <span key={i} className="text-emerald-300">
          {lineText.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    // Multi-char operators
    const two = lineText.slice(i, i + 2);
    if (two === '<-' || two === '<>' || two === '<=' || two === '>=') {
      parts.push(
        <span key={i} className="text-sky-400 font-bold">
          {two}
        </span>
      );
      i += 2;
      continue;
    }

    // Unicode arrow
    if (lineText[i] === '←') {
      parts.push(
        <span key={i} className="text-sky-400 font-bold">
          ←
        </span>
      );
      i++;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(lineText[i]) && (i === 0 || !/[A-Za-z0-9_]/.test(lineText[i - 1]))) {
      let j = i;
      while (j < len && /[0-9.]/.test(lineText[j])) j++;
      parts.push(
        <span key={i} className="text-orange-300">
          {lineText.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    // Identifiers & Keywords
    if (/[A-Za-z_]/.test(lineText[i])) {
      let j = i;
      while (j < len && /[A-Za-z0-9_]/.test(lineText[j])) j++;
      const word = lineText.slice(i, j);

      if (DATA_TYPES.has(word) || word === 'ARRAY') {
        parts.push(
          <span key={i} className="text-cyan-300 font-semibold">
            {word}
          </span>
        );
      } else if (BUILTINS.has(word)) {
        parts.push(
          <span key={i} className="text-amber-300 font-semibold">
            {word}
          </span>
        );
      } else if (KEYWORDS.has(word)) {
        parts.push(
          <span key={i} className="text-violet-400 font-semibold">
            {word}
          </span>
        );
      } else {
        parts.push(
          <span key={i} className="text-slate-100">
            {word}
          </span>
        );
      }
      i = j;
      continue;
    }

    // Single-char punctuation/operators
    if (/[=<>+\-*/^:(),[\]&]/.test(lineText[i])) {
      parts.push(
        <span key={i} className="text-sky-300/90">
          {lineText[i]}
        </span>
      );
      i++;
      continue;
    }

    parts.push(lineText[i]);
    i++;
  }

  return parts;
}

export default function PseudocodeEditor({
  code,
  onChange,
  fontSize,
  activeLine,
  errorLine,
  isRunning,
  isWaitingInput,
  onRun,
  onStep,
  onContinue,
  onStop,
  onResetCode,
  examMode,
  mode,
  onSwitchMode,
  activeChallengeTitle,
}) {
  const textareaRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);

  const lines = useMemo(() => code.split('\n'), [code]);

  // Compute current word prefix for subtle autocomplete bar (hidden in Exam Mode)
  const suggestions = useMemo(() => {
    if (examMode) return [];
    const el = textareaRef.current;
    const cursor = el ? el.selectionStart : code.length;
    const before = code.slice(0, cursor);
    const match = before.match(/([A-Za-z]+)$/);
    if (!match || match[1].length < 2) return [];
    const prefix = match[1].toUpperCase();
    return ALL_AUTOCOMPLETE.filter((kw) => kw.startsWith(prefix) && kw !== prefix).slice(0, 6);
  }, [code, examMode]);

  const handleScroll = (e) => {
    const { scrollTop, scrollLeft } = e.target;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = scrollTop;
    }
  };

  const insertAtCursor = (snippet, replacePrefix = false) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    let actualStart = start;
    if (replacePrefix) {
      const before = code.slice(0, start);
      const match = before.match(/([A-Za-z]+)$/);
      if (match) actualStart = start - match[1].length;
    }

    const nextCode = code.slice(0, actualStart) + snippet + code.slice(end);
    onChange(nextCode);

    const newCursor = actualStart + snippet.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(newCursor, newCursor);
    });
  };

  const handleChange = (e) => {
    const val = e.target.value;
    const cursor = e.target.selectionStart;

    // Auto-convert `--` or `:=` typed right before cursor into `<-`
    const twoBefore = val.slice(Math.max(0, cursor - 2), cursor);
    if (twoBefore === '--' || twoBefore === ':=') {
      // Avoid converting inside comments `//`
      const lineStart = val.lastIndexOf('\n', cursor - 1) + 1;
      const linePrefix = val.slice(lineStart, cursor - 2);
      if (!linePrefix.includes('//')) {
        const converted = val.slice(0, cursor - 2) + '<-' + val.slice(cursor);
        onChange(converted);
        requestAnimationFrame(() => {
          if (textareaRef.current) {
            textareaRef.current.setSelectionRange(cursor, cursor);
          }
        });
        return;
      }
    }

    onChange(val);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      insertAtCursor('  ');
    }
  };

  const lineHeightPx = Math.round(fontSize * 1.6);

  return (
    <section className="flex h-full flex-col bg-[#0d1117] overflow-hidden">
      {/* Mode Tabs + Run Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2d333b] bg-[#161b22] px-3 py-2">
        {/* Tabs: Challenge vs Scratchpad */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onSwitchMode('challenge')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'challenge'
                ? 'bg-[#0d1117] text-sky-300 border border-[#2d333b]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d] border border-transparent'
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5" />
            <span className="max-w-[160px] truncate">{activeChallengeTitle}</span>
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('scratchpad')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'scratchpad'
                ? 'bg-[#0d1117] text-emerald-300 border border-[#2d333b]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d] border border-transparent'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Scratchpad</span>
          </button>
        </div>

        {/* Execution Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onRun}
            className="flex items-center gap-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors shadow-sm"
            title="Run program to completion"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Run</span>
          </button>

          <button
            type="button"
            onClick={onStep}
            disabled={isWaitingInput}
            className="flex items-center gap-1.5 rounded-md bg-sky-600/90 hover:bg-sky-500 disabled:opacity-40 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors"
            title="Step (Debug): Execute one AST statement at a time"
          >
            <StepForward className="h-3.5 w-3.5" />
            <span>Step</span>
          </button>

          {isRunning && !isWaitingInput && (
            <button
              type="button"
              onClick={onContinue}
              className="flex items-center gap-1 rounded-md bg-indigo-600/90 hover:bg-indigo-500 px-2.5 py-1.5 text-xs font-medium text-white transition-colors"
              title="Continue execution from current debug line"
            >
              <FastForward className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Continue</span>
            </button>
          )}

          {(isRunning || isWaitingInput) && (
            <button
              type="button"
              onClick={onStop}
              className="flex items-center gap-1 rounded-md bg-rose-600/90 hover:bg-rose-500 px-2.5 py-1.5 text-xs font-medium text-white transition-colors"
              title="Stop execution"
            >
              <Square className="h-3 w-3 fill-current" />
              <span className="hidden sm:inline">Stop</span>
            </button>
          )}

          <button
            type="button"
            onClick={onResetCode}
            className="flex items-center gap-1 rounded-md border border-[#2d333b] bg-[#0d1117] px-2 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-[#21262d] transition-colors"
            title="Reset editor to starter template"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Quick-Insert Symbol Bar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#2d333b] bg-[#0d1117] px-3 py-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mr-1">
          Quick Insert:
        </span>
        {QUICK_INSERTS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => insertAtCursor(item.text)}
            className="code-font rounded border border-[#2d333b] bg-[#161b22] px-2 py-0.5 text-xs font-semibold text-sky-300 hover:border-sky-500/50 hover:bg-sky-500/15 transition-colors"
          >
            {item.label}
          </button>
        ))}
        <span className="ml-auto hidden xl:inline text-[11px] text-slate-500">
          Tip: Typing <code className="text-slate-400">--</code> or{' '}
          <code className="text-slate-400">:=</code> auto-converts to{' '}
          <code className="text-sky-400">&lt;-</code>
        </span>
      </div>

      {/* Code Editor Surface */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="code-font select-none overflow-hidden border-r border-[#2d333b] bg-[#11161d] py-3 text-right text-slate-500 shrink-0"
          style={{ fontSize: `${fontSize}px`, lineHeight: `${lineHeightPx}px`, width: '3.25rem' }}
        >
          {lines.map((_, idx) => {
            const lineNum = idx + 1;
            const isActive = activeLine === lineNum;
            const isErr = errorLine === lineNum;
            return (
              <div
                key={lineNum}
                className={`pr-2.5 pl-1 ${
                  isErr
                    ? 'bg-rose-500/25 text-rose-300 font-bold'
                    : isActive
                    ? 'bg-amber-500/25 text-amber-300 font-bold'
                    : ''
                }`}
                style={{ height: `${lineHeightPx}px` }}
              >
                {isActive ? '▶' : ''} {lineNum}
              </div>
            );
          })}
        </div>

        {/* Highlighted Layer + Transparent Textarea */}
        <div className="relative flex-1 overflow-hidden">
          <pre
            ref={preRef}
            aria-hidden="true"
            className="code-font ide-scroller pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre py-3 px-4"
            style={{ fontSize: `${fontSize}px`, lineHeight: `${lineHeightPx}px` }}
          >
            {lines.map((lineText, idx) => {
              const lineNum = idx + 1;
              const isActive = activeLine === lineNum;
              const isErr = errorLine === lineNum;
              return (
                <div
                  key={lineNum}
                  className={
                    isErr
                      ? 'bg-rose-500/20 -mx-4 px-4 border-l-2 border-rose-400'
                      : isActive
                      ? 'bg-amber-500/20 -mx-4 px-4 border-l-2 border-amber-400'
                      : ''
                  }
                  style={{ minHeight: `${lineHeightPx}px` }}
                >
                  {highlightLine(lineText)}
                </div>
              );
            })}
          </pre>

          <textarea
            ref={textareaRef}
            value={code}
            onChange={handleChange}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            aria-label="Cambridge Pseudocode Editor"
            className="code-font ide-scroller absolute inset-0 h-full w-full resize-none bg-transparent py-3 px-4 text-transparent caret-sky-400 outline-none whitespace-pre overflow-auto selection:bg-sky-500/30"
            style={{ fontSize: `${fontSize}px`, lineHeight: `${lineHeightPx}px` }}
          />
        </div>
      </div>

      {/* Autocomplete Hint Bar (hidden in Exam Mode) */}
      {!examMode && suggestions.length > 0 && (
        <div className="flex items-center gap-1.5 border-t border-[#2d333b] bg-[#161b22] px-3 py-1.5 text-xs">
          <span className="text-[10px] uppercase tracking-wider text-slate-500">Suggestions:</span>
          {suggestions.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => insertAtCursor(kw, true)}
              className="code-font rounded bg-violet-500/15 border border-violet-500/30 px-2 py-0.5 text-[11px] font-semibold text-violet-300 hover:bg-violet-500/25"
            >
              {kw}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
