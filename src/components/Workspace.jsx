import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Code2, SquareTerminal } from 'lucide-react';

const LAYOUT_KEY = 'cambridge_0478_layout_v1';
const DEFAULT_WIDTHS = { left: 340, right: 420 };
const MIN_PANE = 280;
const MIN_EDITOR = 440;

const PANES = [
  { id: 'brief', label: 'Problem Brief', Icon: BookOpen },
  { id: 'code', label: 'Code Editor', Icon: Code2 },
  { id: 'console', label: 'Console & Mark', Icon: SquareTerminal },
];

function loadWidths() {
  try {
    const saved = JSON.parse(localStorage.getItem(LAYOUT_KEY)) ?? {};
    return {
      left: Number(saved.left) || DEFAULT_WIDTHS.left,
      right: Number(saved.right) || DEFAULT_WIDTHS.right,
    };
  } catch {
    return DEFAULT_WIDTHS;
  }
}

function Divider({ column, label, width, max, direction, onResize, onReset }) {
  const drag = useRef(null);
  const clamp = (w) => Math.round(Math.max(MIN_PANE, Math.min(max, w)));

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={MIN_PANE}
      aria-valuemax={max}
      aria-valuenow={width}
      title="Drag to resize, double-click to reset"
      className="pane-divider"
      style={{ gridColumn: column, gridRow: 1 }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.dragging = '';
        drag.current = { x: e.clientX, width };
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        onResize(clamp(drag.current.width + (e.clientX - drag.current.x) * direction));
      }}
      onLostPointerCapture={(e) => {
        delete e.currentTarget.dataset.dragging;
        drag.current = null;
      }}
      onDoubleClick={onReset}
      onKeyDown={(e) => {
        const step = { ArrowLeft: -24, ArrowRight: 24 }[e.key];
        if (!step) return;
        e.preventDefault();
        onResize(clamp(width + step * direction));
      }}
    />
  );
}

/**
 * Arranges the three workspace panes for the screen:
 *   triple – brief | editor | console, both dividers draggable
 *   split  – (brief or console) | editor
 *   single – one pane at a time
 * Every pane stays mounted, so scroll positions and the caret survive a switch.
 */
export default function Workspace({ layout, pane, onSelectPane, brief, editor, console: output }) {
  const [widths, setWidths] = useState(loadWidths);
  const [viewport, setViewport] = useState(window.innerWidth);

  useEffect(() => {
    const update = () => setViewport(window.innerWidth);
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LAYOUT_KEY, JSON.stringify(widths));
    } catch {
      // Private browsing: widths simply reset next visit
    }
  }, [widths]);

  const isTriple = layout === 'triple';
  const isSplit = layout === 'split';
  // In split view the editor is always on screen, so the side pane is one of the other two.
  const activePane = isSplit && pane === 'code' ? 'brief' : pane;

  // Saved widths may come from a bigger screen: always leave the editor its minimum.
  const room = viewport - MIN_EDITOR;
  const left = Math.max(MIN_PANE, Math.min(widths.left, isTriple ? room - MIN_PANE : room));
  const right = Math.max(MIN_PANE, Math.min(widths.right, room - left));

  const columns = isTriple
    ? `${left}px 1px minmax(0,1fr) 1px ${right}px`
    : isSplit
    ? `${left}px 1px minmax(0,1fr)`
    : 'minmax(0,1fr)';

  const editorColumn = layout === 'single' ? 1 : 3;
  const paneProps = (id, column) => {
    const visible = isTriple || activePane === id || (isSplit && id === 'code');
    return {
      id: `pane-${id}`,
      className: `min-h-0 min-w-0 overflow-hidden ${visible ? '' : 'invisible'}`,
      style: { gridColumn: column, gridRow: 1 },
    };
  };

  const resizeLeft = (w) => setWidths((prev) => ({ ...prev, left: w }));
  const resizeRight = (w) => setWidths((prev) => ({ ...prev, right: w }));

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      {!isTriple && (
        <div className="hide-when-cramped border-b border-line bg-panel px-3 py-1.5">
          <div
            role="group"
            aria-label="Workspace panes"
            className={`flex gap-1 rounded-lg border border-line bg-canvas p-1 ${
              isSplit ? 'max-w-md' : ''
            }`}
          >
            {PANES.filter((p) => !isSplit || p.id !== 'code').map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={activePane === id}
                aria-controls={`pane-${id}`}
                onClick={() => onSelectPane(id)}
                className={`flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium transition-colors ${
                  activePane === id ? 'bg-hover text-fg' : 'text-muted hover:text-fg'
                }`}
              >
                <Icon className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        className="grid min-h-0 flex-1"
        style={{ gridTemplateColumns: columns, gridTemplateRows: 'minmax(0,1fr)' }}
      >
        <div {...paneProps('brief', 1)}>{brief}</div>
        {layout !== 'single' && (
          <Divider
            column={2}
            label="Resize side pane"
            width={left}
            max={isTriple ? room - right : room}
            direction={1}
            onResize={resizeLeft}
            onReset={() => resizeLeft(DEFAULT_WIDTHS.left)}
          />
        )}
        <div {...paneProps('code', editorColumn)}>{editor}</div>
        {isTriple && (
          <Divider
            column={4}
            label="Resize console pane"
            width={right}
            max={room - left}
            direction={-1}
            onResize={resizeRight}
            onReset={() => resizeRight(DEFAULT_WIDTHS.right)}
          />
        )}
        <div {...paneProps('console', isTriple ? 5 : 1)}>{output}</div>
      </div>
    </main>
  );
}
