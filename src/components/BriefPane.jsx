import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Shared frame for both question sidebars: a progress header that opens the
 * question list, then the brief. On tablets an open list takes the whole pane;
 * on desktop it shares the pane with the brief.
 */
export default function BriefPane({
  heading,
  progress,
  percent,
  compact,
  listOpen,
  onToggleList,
  list,
  footer,
  children,
}) {
  const listFillsPane = listOpen && compact;
  const Chevron = listOpen ? ChevronUp : ChevronDown;

  return (
    <aside aria-label={heading} className="flex h-full flex-col bg-panel">
      <button
        type="button"
        aria-expanded={listOpen}
        onClick={onToggleList}
        className="shrink-0 border-b border-line px-4 py-2.5 text-left transition-colors hover:bg-raised"
      >
        <span className="flex items-center justify-between gap-3 text-sm">
          <span className="font-semibold">{heading}</span>
          <span className="flex items-center gap-2 text-muted">
            {progress}
            <Chevron className="h-4 w-4" aria-hidden="true" />
          </span>
        </span>
        <span className="mt-2 block h-1 overflow-hidden rounded-full bg-hover">
          <span
            className="block h-full rounded-full bg-emerald-400 transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </span>
      </button>

      {listOpen && (
        <div
          className={`ide-scroller overflow-y-auto p-2 ${
            compact ? 'flex-1' : 'h-[38%] shrink-0 border-b border-line'
          }`}
        >
          {list}
        </div>
      )}

      {!listFillsPane && (
        <div className="ide-scroller min-h-0 flex-1 overflow-y-auto">
          <div className="max-w-[46rem] space-y-4 p-4">{children}</div>
        </div>
      )}

      {footer}
    </aside>
  );
}

export function listItemClass(selected) {
  return `flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors touch:min-h-11 ${
    selected ? 'bg-hover font-medium text-fg' : 'text-muted hover:bg-raised hover:text-fg'
  }`;
}
