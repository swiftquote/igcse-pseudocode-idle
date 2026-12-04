/** Colour band for a mark out of 15: strong (13+), middle (8+), developing. */
export function markTone(totalMarks) {
  if (totalMarks >= 13) return { text: 'text-emerald-300', cell: 'bg-emerald-500/20 text-emerald-200' };
  if (totalMarks >= 8) return { text: 'text-amber-300', cell: 'bg-amber-500/20 text-amber-200' };
  return { text: 'text-rose-300', cell: 'bg-rose-500/20 text-rose-200' };
}
