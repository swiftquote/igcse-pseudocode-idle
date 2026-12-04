// Text clean-up for the code editor. Pure functions: no DOM, no React.

/** Curly quotes and no-break spaces become ASCII. Always length-preserving, so the caret stays put. */
export function straightenPunctuation(text) {
  return text
    .replace(/[“”„‟]/g, '"')
    .replace(/[‘’‚‛]/g, "'")
    .replace(/ /g, ' ');
}

function isInsideCommentOrString(linePrefix) {
  if (linePrefix.includes('//')) return true;
  return (linePrefix.match(/"/g) || []).length % 2 === 1;
}

/**
 * Clean the editor's text after a keystroke or paste.
 * `--` and `:=` typed just before the caret become `<-`. iOS Smart Punctuation
 * delivers `--` as a single em dash, so that counts too. Only the text at the
 * caret is converted: exam briefs in the starter code contain real em dashes.
 */
export function normalizeEditorInput(rawText, caret) {
  const text = straightenPunctuation(rawText);
  const before = text.slice(0, caret);
  const typed = ['--', ':=', '—'].find((t) => before.endsWith(t));
  if (!typed) return { text, caret };

  let start = caret - typed.length;
  const linePrefix = text.slice(text.lastIndexOf('\n', start - 1) + 1, start);
  if (isInsideCommentOrString(linePrefix)) return { text, caret };

  if (text[start - 1] === '<') start -= 1; // `<--` is still one arrow
  return { text: `${text.slice(0, start)}<-${text.slice(caret)}`, caret: start + 2 };
}

/** Drop a snippet's leading space where the code already has whitespace. */
export function fitSnippet(code, position, snippet) {
  const previous = code[position - 1];
  const atGap = previous === undefined || /\s/.test(previous);
  return atGap ? snippet.replace(/^ /, '') : snippet;
}

/**
 * Older iOS versions pad textarea text by a fixed 3px that CSS cannot remove;
 * newer ones do not. Returns the padding in px so the caret can be lined up
 * with the highlighted layer behind it.
 */
export function measureTextareaInset() {
  if (!window.CSS?.supports?.('-webkit-touch-callout', 'none')) return 0;
  const font = 'position:absolute;visibility:hidden;font:16px monospace;white-space:pre;';
  const area = document.createElement('textarea');
  const text = document.createElement('span');
  area.wrap = 'off';
  area.value = text.textContent = 'MMMMMMMMMM';
  area.style.cssText = `${font}padding:0;border:0;width:10px;height:10px`;
  text.style.cssText = font;
  document.body.append(area, text);
  const extra = area.scrollWidth - text.getBoundingClientRect().width;
  area.remove();
  text.remove();
  return extra >= 2 ? 3 : 0;
}
