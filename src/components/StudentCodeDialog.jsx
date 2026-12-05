import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { highlightLine } from './PseudocodeEditor.jsx';

/** Read-only view of one student's saved code for one Core Challenge. */
export default function StudentCodeDialog({ studentName, challenge, status, code, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const lines = code ? code.replace(/\s+$/, '').split('\n') : [];

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) dialogRef.current.close();
      }}
      aria-labelledby="student-code-title"
      className="m-auto w-[min(56rem,calc(100vw-2rem))] rounded-xl border border-line-strong bg-panel p-0 text-fg shadow-2xl shadow-black/60 backdrop:bg-black/75"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 id="student-code-title" className="text-lg font-semibold">
              {studentName}
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              C{challenge.number}. {challenge.title} ·{' '}
              <span className={status === 'complete' ? 'text-emerald-300' : 'text-amber-300'}>
                {status === 'complete' ? 'Completed' : 'In progress'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="btn btn-quiet"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        {lines.length > 0 ? (
          <pre className="code-font ide-scroller min-h-0 flex-1 overflow-auto bg-canvas py-3 text-sm leading-relaxed">
            {lines.map((line, i) => (
              <div key={i} className="flex">
                <span className="w-12 shrink-0 select-none pr-4 text-right text-faint">{i + 1}</span>
                <span className="whitespace-pre pr-4">{highlightLine(line)}</span>
              </div>
            ))}
          </pre>
        ) : (
          <p className="px-5 py-6 text-sm text-muted">No saved code for this challenge.</p>
        )}
      </div>
    </dialog>
  );
}
