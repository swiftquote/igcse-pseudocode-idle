import React from 'react';

const REQUIREMENTS_INTRO = 'Write a program that meets the following requirements:\n';
const BULLET = '• ';

/**
 * The exam question text, word for word, with a checkbox in place of each
 * requirement's bullet. Bullets above the requirements only state facts, so they stay as text.
 */
export default function QuestionBrief({ text, ticked, onToggle }) {
  const introAt = text.indexOf(REQUIREMENTS_INTRO);
  const listAt = introAt === -1 ? text.length : introAt + REQUIREMENTS_INTRO.length;
  const lines = text.slice(listAt).split('\n').filter(Boolean);
  let bulletCount = 0;

  return (
    <div className="text-sm leading-relaxed text-fg/90">
      <p className="whitespace-pre-line">{text.slice(0, listAt).trimEnd()}</p>
      {lines.map((line, i) => {
        // Numbered menu options belong to the requirement above them
        if (!line.startsWith(BULLET)) {
          return (
            <p key={i} className="pl-6.5">
              {line.trim()}
            </p>
          );
        }
        const index = bulletCount++;
        const checked = ticked.includes(index);
        return (
          <label
            key={i}
            className="flex cursor-pointer items-start gap-2.5 rounded py-0.5 hover:bg-hover/50 touch:min-h-11 touch:py-2.5"
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggle(index)}
              className="mt-[0.2rem] h-4 w-4 shrink-0 cursor-pointer accent-emerald-400"
            />
            <span className={checked ? 'text-muted line-through' : undefined}>
              {line.slice(BULLET.length)}
            </span>
          </label>
        );
      })}
    </div>
  );
}
