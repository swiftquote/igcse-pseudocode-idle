import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  StepForward,
  Square,
  RotateCcw,
  FileCode2,
  FastForward,
  IndentIncrease,
  Sparkles,
} from 'lucide-react';
import { KEYWORDS, BUILTINS, DATA_TYPES } from '../engine/lexer.js';
import { fitSnippet, measureTextareaInset, normalizeEditorInput } from './editorInput.js';

const INDENT = '  ';

// `select` is the [start, end] range to leave selected inside the inserted text.
const QUICK_INSERTS = [
  { label: '<-', text: ' <- ' },
  { label: '<>', text: ' <> ' },
  { label: '<=', text: ' <= ' },
  { label: '>=', text: ' >= ' },
  { label: '[ ]', text: '[]', select: [1, 1] },
  { label: ':', text: ' : ' },
  { label: 'DECLARE', text: 'DECLARE Name : INTEGER', select: [8, 12] },
  { label: 'OUTPUT', text: 'OUTPUT ' },
  { label: 'INPUT', text: 'INPUT ' },
  { label: 'IF', text: 'IF ' },
  { label: 'THEN', text: ' THEN' },
  { label: 'ENDIF', text: 'ENDIF' },
];

const ALL_AUTOCOMPLETE = [
  ...Array.from(KEYWORDS),
  ...Array.from(BUILTINS).map((b) => `${b}()`),
].sort();

// Keeps focus (and the iPad keyboard) in the editor while a toolbar key is tapped.
const keepEditorFocus = (e) => e.preventDefault();

export function highlightLine(lineText) {
  if (!lineText) return '\u00A0';

  const parts = [];
  let i = 0;
  const len = lineText.length;

  while (i < len) {
    // Comment
    if (lineText[i] === '/' && lineText[i + 1] === '/') {
      parts.push(
        <span key={i} className="text-[#8b98ab] italic">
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
        <span key={i} className="text-[#9fe0a8]">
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
        <span key={i} className="text-[#9fe0a8]">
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
        <span key={i} className="text-[#7cc4ff] font-bold">
          {two}
        </span>
      );
      i += 2;
      continue;
    }

    // Unicode arrow
    if (lineText[i] === '←') {
      parts.push(
        <span key={i} className="text-[#7cc4ff] font-bold">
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
        <span key={i} className="text-[#ffb77a]">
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
          <span key={i} className="text-[#6fdcd6] font-semibold">
            {word}
          </span>
        );
      } else if (BUILTINS.has(word)) {
        parts.push(
          <span key={i} className="text-[#f5d67b] font-semibold">
            {word}
          </span>
        );
      } else if (KEYWORDS.has(word)) {
        parts.push(
          <span key={i} className="text-[#c9a6ff] font-semibold">
            {word}
          </span>
        );
      } else {
        parts.push(
          <span key={i} className="text-fg">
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
        <span key={i} className="text-[#9fc3ea]">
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
  onLoadModelSolution = null,
  examMode,
  title,
  submitLabel,
  onSubmit,
}) {
  const textareaRef = useRef(null);
  const codeLayerRef = useRef(null);
  const gutterLayerRef = useRef(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const lines = useMemo(() => code.split('\n'), [code]);
  const lineHeightPx = Math.round(fontSize * 1.6);

  // Compute current word prefix for keyword suggestions (hidden in Exam Mode)
  const suggestions = useMemo(() => {
    if (examMode) return [];
    const el = textareaRef.current;
    const cursor = el ? el.selectionStart : code.length;
    const before = code.slice(0, cursor);
    const match = before.match(/([A-Za-z]+)$/);
    if (!match || match[1].length < 2) return [];
    const prefix = match[1].toUpperCase();
    return ALL_AUTOCOMPLETE.filter((kw) => kw.startsWith(prefix) && kw !== prefix).slice(0, 4);
  }, [code, examMode]);

  // Moving the layers by transform (not scrollTop) keeps them aligned with the
  // textarea even when its scrollbars change the scrollable range.
  const syncLayers = () => {
    const el = textareaRef.current;
    if (!el) return;
    codeLayerRef.current.style.transform = `translate(${-el.scrollLeft}px, ${-el.scrollTop}px)`;
    gutterLayerRef.current.style.transform = `translateY(${-el.scrollTop}px)`;
  };

  useLayoutEffect(() => {
    syncLayers();
  }, [code, fontSize]);

  // Keep the caret's line in view when the on-screen keyboard shrinks the editor.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(() => {
      if (document.activeElement !== el) return;
      const line = el.value.slice(0, el.selectionStart).split('\n').length;
      const bottom = line * lineHeightPx + 24;
      if (bottom > el.scrollTop + el.clientHeight) el.scrollTop = bottom - el.clientHeight;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [lineHeightPx]);

  // Follow the debugger and errors to lines that are scrolled out of view.
  const focusLine = activeLine ?? errorLine;
  useEffect(() => {
    const el = textareaRef.current;
    if (!focusLine || !el) return;
    const top = (focusLine - 1) * lineHeightPx;
    if (top < el.scrollTop || top + lineHeightPx * 2 > el.scrollTop + el.clientHeight) {
      el.scrollTop = Math.max(0, top - el.clientHeight / 3);
    }
  }, [focusLine, lineHeightPx]);

  useEffect(() => {
    if (!confirmReset) return undefined;
    const timer = setTimeout(() => setConfirmReset(false), 4000);
    return () => clearTimeout(timer);
  }, [confirmReset]);

  const handleChange = (e) => {
    const el = e.target;
    const { text, caret } = normalizeEditorInput(el.value, el.selectionStart);
    if (text !== el.value) {
      // Write it here: React would replace the value and send the caret to the end.
      el.value = text;
      el.setSelectionRange(caret, caret);
    }
    onChange(text);
  };

  /** Replace a range as if it had been typed, so Undo still works. */
  const replaceRange = (start, end, text, select = [text.length, text.length]) => {
    const el = textareaRef.current;
    el.focus({ preventScroll: true });
    el.setSelectionRange(start, end);
    if (!document.execCommand('insertText', false, text)) {
      el.setRangeText(text, start, end, 'end');
      onChange(el.value);
    }
    el.setSelectionRange(start + select[0], start + select[1]);
  };

  const insertSnippet = ({ text, select }) => {
    const { selectionStart, selectionEnd } = textareaRef.current;
    const fitted = fitSnippet(code, selectionStart, text);
    replaceRange(selectionStart, selectionEnd, fitted, select);
  };

  const acceptSuggestion = (keyword) => {
    const { selectionStart, selectionEnd } = textareaRef.current;
    const prefix = code.slice(0, selectionStart).match(/[A-Za-z]*$/)[0];
    replaceRange(selectionStart - prefix.length, selectionEnd, keyword);
  };

  const indent = () => {
    const { selectionStart, selectionEnd } = textareaRef.current;
    if (!code.slice(selectionStart, selectionEnd).includes('\n')) {
      replaceRange(selectionStart, selectionEnd, INDENT);
      return;
    }
    const blockStart = code.lastIndexOf('\n', selectionStart - 1) + 1;
    const block = code.slice(blockStart, selectionEnd).replace(/^(?=.)/gm, INDENT);
    replaceRange(blockStart, selectionEnd, block, [0, block.length]);
  };

  const handleKeyDown = (e) => {
    // Shift+Tab is left alone so keyboard users can leave the editor.
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      indent();
    }
  };

  const lineTone = (lineNum) => {
    if (errorLine === lineNum) return 'error';
    if (activeLine === lineNum) return 'active';
    return null;
  };

  const [textareaInset] = useState(measureTextareaInset);
  const typeStyle = { fontSize: `${fontSize}px`, lineHeight: `${lineHeightPx}px` };
  const isPaused = isRunning && !isWaitingInput;

  return (
    <section aria-label="Code editor" className="flex h-full flex-col bg-canvas">
      {/* File name + run controls */}
      <div className="flex items-center justify-between gap-2 border-b border-line bg-panel px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-fg">
          <FileCode2 className="hidden h-4 w-4 shrink-0 text-faint sm:block" aria-hidden="true" />
          <span className="truncate" title={title}>
            {title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onLoadModelSolution && (
            <button
              type="button"
              onClick={onLoadModelSolution}
              className="btn border-indigo-400/40 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25"
              title="Load official Cambridge model solution into editor"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">Load Model Solution</span>
              <span className="lg:hidden">Model</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (confirmReset) onResetCode();
              setConfirmReset(!confirmReset);
            }}
            className={`btn ${
              confirmReset ? 'border-rose-400/60 bg-rose-500/15 text-rose-200' : 'btn-quiet'
            }`}
            title="Reset editor to the starter template"
            aria-label={confirmReset ? 'Confirm: discard my code' : 'Reset code'}
          >
            {confirmReset ? 'Discard code?' : <RotateCcw className="h-4 w-4" />}
          </button>

          {(isRunning || isWaitingInput) && (
            <button
              type="button"
              onClick={onStop}
              className="btn text-rose-300"
              title="Stop execution"
              aria-label="Stop"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          )}

          <button
            type="button"
            onClick={onStep}
            disabled={isWaitingInput}
            className="btn"
            title="Debug: run one statement at a time"
          >
            <StepForward className="h-4 w-4" />
            <span className="hidden sm:inline">Step</span>
          </button>

          <button
            type="button"
            onClick={isPaused ? onContinue : onRun}
            className="btn btn-run"
            title={isPaused ? 'Continue from the current line' : 'Run the program'}
          >
            {isPaused ? (
              <FastForward className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current" />
            )}
            {isPaused ? 'Continue' : 'Run'}
          </button>

          {onSubmit && (
            <button type="button" onClick={onSubmit} className="btn btn-primary">
              <Sparkles className="hidden h-4 w-4 sm:block" />
              {submitLabel}
            </button>
          )}
        </div>
      </div>

      {/* Code surface */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <div
          aria-hidden="true"
          className="code-font shrink-0 select-none overflow-hidden border-r border-line text-right text-faint"
          style={{ ...typeStyle, width: 'calc(4ch + 1rem)' }}
        >
          <div ref={gutterLayerRef} className="py-3">
            {lines.map((_, idx) => {
              const tone = lineTone(idx + 1);
              return (
                <div
                  key={idx}
                  className={`pr-2 ${
                    tone === 'error'
                      ? 'bg-rose-500/30 font-bold text-rose-200'
                      : tone === 'active'
                      ? 'bg-amber-400/25 font-bold text-amber-200'
                      : ''
                  }`}
                  style={{ height: `${lineHeightPx}px` }}
                >
                  {tone === 'active' ? '▸' : ''}
                  {idx + 1}
                </div>
              );
            })}
          </div>
        </div>

        {/* Highlighted layer under a transparent textarea */}
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <pre
            aria-hidden="true"
            className="code-font pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre"
            style={typeStyle}
          >
            <div ref={codeLayerRef} className="w-max min-w-full py-3">
              {lines.map((lineText, idx) => {
                const tone = lineTone(idx + 1);
                return (
                  <div
                    key={idx}
                    className={`px-4 ${
                      tone === 'error'
                        ? 'bg-rose-500/20'
                        : tone === 'active'
                        ? 'bg-amber-400/15'
                        : ''
                    }`}
                    style={{ height: `${lineHeightPx}px` }}
                  >
                    {highlightLine(lineText)}
                  </div>
                );
              })}
            </div>
          </pre>

          <textarea
            ref={textareaRef}
            value={code}
            onChange={handleChange}
            onScroll={syncLayers}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            wrap="off"
            aria-label="Cambridge Pseudocode Editor"
            className="code-font ide-scroller absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent px-4 pt-3 pb-16 text-transparent caret-accent outline-none selection:bg-accent/30"
            style={{ ...typeStyle, marginLeft: -textareaInset }}
          />
        </div>

        {/* Floats over the editor so keys below never move while typing */}
        {suggestions.length > 0 && (
          <div
            role="group"
            aria-label="Keyword suggestions"
            className="absolute bottom-2 right-3 flex max-w-[calc(100%-1.5rem)] gap-1 overflow-x-auto rounded-lg border border-line-strong bg-raised p-1 no-scrollbar"
          >
            {suggestions.map((kw) => (
              <button
                key={kw}
                type="button"
                onMouseDown={keepEditorFocus}
                onClick={() => acceptSuggestion(kw)}
                className="code-font min-h-8 shrink-0 rounded-md px-2.5 text-sm font-semibold text-[#c9a6ff] hover:bg-hover touch:min-h-11"
              >
                {kw}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick-insert keys: last in the column, so they sit directly above the iPad keyboard */}
      <div
        role="toolbar"
        aria-label="Quick insert"
        className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto overscroll-x-contain border-t border-line bg-panel px-3 py-1.5"
      >
        <button
          type="button"
          onMouseDown={keepEditorFocus}
          onClick={indent}
          className="flex h-11 min-w-11 shrink-0 items-center gap-1.5 rounded-md border border-line bg-raised px-3 text-sm font-medium text-fg transition-colors hover:bg-hover active:bg-line-strong"
          title="Indent (Tab)"
        >
          <IndentIncrease className="h-4 w-4" aria-hidden="true" />
          Indent
        </button>
        {QUICK_INSERTS.map((item) => (
          <button
            key={item.label}
            type="button"
            onMouseDown={keepEditorFocus}
            onClick={() => insertSnippet(item)}
            className="code-font h-11 min-w-11 shrink-0 rounded-md border border-line bg-raised px-3 text-sm font-semibold text-fg transition-colors hover:bg-hover active:bg-line-strong"
          >
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );
}
