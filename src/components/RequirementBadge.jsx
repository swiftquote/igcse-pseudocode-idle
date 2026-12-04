import React from 'react';
import { Check, Minus, X } from 'lucide-react';

const STATUS = {
  SEEN: {
    Icon: Check,
    tone: 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300',
    title: 'Requirement met',
  },
  NE: {
    Icon: Minus,
    tone: 'bg-amber-500/15 border-amber-400/50 text-amber-300',
    title: 'Not enough: partially met',
  },
  CROSS: {
    Icon: X,
    tone: 'bg-rose-500/15 border-rose-400/50 text-rose-300',
    title: 'Requirement not met',
  },
};

/** Examiner annotation for R1–R3. Icon + word, so it never relies on colour alone. */
export default function RequirementBadge({ status }) {
  if (!status) return null;
  const code = STATUS[status] ? status : 'CROSS';
  const { Icon, tone, title } = STATUS[code];
  return (
    <span
      title={title}
      className={`inline-flex shrink-0 items-center gap-1 rounded border px-1.5 py-0.5 text-xs font-bold ${tone}`}
    >
      <Icon className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
      {code}
    </span>
  );
}
