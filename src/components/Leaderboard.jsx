import React from 'react';

/** Ranked class list, sized to be read from the back of a classroom. */
export default function Leaderboard({ roster, maxTotal, questionCount }) {
  return (
    <ol className="card divide-y divide-line overflow-hidden">
      {roster.map((student, idx) => (
        <li
          key={student.id}
          className={`grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-4 sm:px-6 ${
            student.isCurrent ? 'bg-accent/10' : ''
          }`}
        >
          <span
            className={`text-center font-mono text-4xl font-bold tabular-nums ${
              idx === 0 ? 'text-amber-300' : idx < 3 ? 'text-fg' : 'text-faint'
            }`}
          >
            {idx + 1}
          </span>

          <div className="min-w-0">
            <p className="flex items-baseline gap-3 text-2xl font-semibold">
              <span className="truncate">{student.studentName}</span>
              {student.isCurrent && (
                <span className="shrink-0 text-base font-medium text-accent">This device</span>
              )}
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-hover">
              <div
                className="h-full rounded-full bg-emerald-400 transition-[width] duration-500"
                style={{ width: `${(student.total15 / maxTotal) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-base text-muted">
              {student.completed15} of {questionCount} complete, average {student.avg15} out of 15
            </p>
          </div>

          <p className="text-right font-mono text-4xl font-bold tabular-nums">
            {student.total15}
            <span className="block text-base font-normal text-muted">of {maxTotal}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}
