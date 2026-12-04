export class PseudocodeError extends Error {
  constructor(message, line = null, col = null, kind = 'SyntaxError') {
    super(message);
    this.name = kind;
    this.kind = kind;
    this.line = line;
    this.col = col;
  }
}

export const KEYWORDS = new Set([
  'DECLARE',
  'CONSTANT',
  'ARRAY',
  'OF',
  'INTEGER',
  'REAL',
  'STRING',
  'CHAR',
  'BOOLEAN',
  'TRUE',
  'FALSE',
  'INPUT',
  'OUTPUT',
  'IF',
  'THEN',
  'ELSE',
  'ENDIF',
  'CASE',
  'OTHERWISE',
  'ENDCASE',
  'FOR',
  'TO',
  'STEP',
  'NEXT',
  'WHILE',
  'DO',
  'ENDWHILE',
  'REPEAT',
  'UNTIL',
  'PROCEDURE',
  'ENDPROCEDURE',
  'FUNCTION',
  'RETURNS',
  'ENDFUNCTION',
  'CALL',
  'RETURN',
  'BYVAL',
  'BYREF',
  'AND',
  'OR',
  'NOT',
  'DIV',
  'MOD',
  'OPENFILE',
  'READFILE',
  'WRITEFILE',
  'CLOSEFILE',
  'READ',
  'WRITE',
]);

export const BUILTINS = new Set([
  'LENGTH',
  'SUBSTRING',
  'UCASE',
  'LCASE',
  'ROUND',
  'RANDOM',
  'EOF',
]);

export const DATA_TYPES = new Set([
  'INTEGER',
  'REAL',
  'STRING',
  'CHAR',
  'BOOLEAN',
]);

const FOREIGN_KEYWORDS = {
  print: "Use 'OUTPUT' instead of 'print' in Cambridge 0478 pseudocode.",
  printf: "Use 'OUTPUT' instead of 'printf' in Cambridge 0478 pseudocode.",
  println: "Use 'OUTPUT' instead of 'println' in Cambridge 0478 pseudocode.",
  console: "Use 'OUTPUT' instead of 'console.log' in Cambridge 0478 pseudocode.",
  elif: "Cambridge pseudocode does not have 'elif'. Use 'ELSE' followed by a nested 'IF ... THEN ... ENDIF'.",
  elseif: "Cambridge pseudocode does not have 'elseif'. Use 'ELSE' followed by a nested 'IF ... THEN ... ENDIF'.",
  elsif: "Cambridge pseudocode does not have 'elsif'. Use 'ELSE' followed by a nested 'IF ... THEN ... ENDIF'.",
  def: "Use 'FUNCTION Name(...) RETURNS TYPE' or 'PROCEDURE Name(...)' instead of 'def'.",
  var: "Use 'DECLARE Identifier : TYPE' instead of 'var'.",
  let: "Use 'DECLARE Identifier : TYPE' instead of 'let'.",
  const: "Use 'CONSTANT Identifier <- Value' instead of 'const'.",
  switch: "Use 'CASE OF Identifier ... ENDCASE' instead of 'switch'.",
  break: "Cambridge 0478 pseudocode does not use 'break'. Use a BOOLEAN flag in a loop condition instead.",
  continue: "Cambridge 0478 pseudocode does not use 'continue'. Use an IF statement inside the loop instead.",
  range: "Use 'FOR Counter <- Start TO End' instead of 'range()'.",
  len: "Use Cambridge library routine 'LENGTH(String)' instead of 'len()'.",
};

export function tokenize(source, options = {}) {
  const { captureComments = false } = options;
  const tokens = [];
  let i = 0;
  let line = 1;
  let col = 1;
  const len = source.length;

  const peek = (offset = 0) => (i + offset < len ? source[i + offset] : '');
  const advance = () => {
    const ch = source[i++];
    if (ch === '\n') {
      line++;
      col = 1;
    } else {
      col++;
    }
    return ch;
  };

  while (i < len) {
    const ch = peek();

    // Spaces and tabs
    if (ch === ' ' || ch === '\t' || ch === '\r') {
      advance();
      continue;
    }

    // Newline
    if (ch === '\n') {
      tokens.push({ type: 'NEWLINE', value: '\n', line, col });
      advance();
      continue;
    }

    // Comments: // to end of line
    if (ch === '/' && peek(1) === '/') {
      const startLine = line;
      const startCol = col;
      advance();
      advance();
      let commentText = '';
      while (i < len && peek() !== '\n') {
        commentText += advance();
      }
      if (captureComments) {
        tokens.push({ type: 'COMMENT', value: commentText.trim(), line: startLine, col: startCol });
      }
      continue;
    }

    // Unicode assignment arrow ←
    if (ch === '←') {
      tokens.push({ type: 'ASSIGN', value: '<-', line, col });
      advance();
      continue;
    }

    // Smart quotes normalization check or standard string literal "..."
    if (ch === '"' || ch === '“' || ch === '”') {
      const startLine = line;
      const startCol = col;
      const openQuote = advance();
      const closeChar = openQuote === '“' ? '”' : '"';
      let str = '';
      let closed = false;
      while (i < len && peek() !== '\n') {
        const c = peek();
        if (c === '\\' && (peek(1) === '"' || peek(1) === '\\' || peek(1) === 'n')) {
          advance();
          const esc = advance();
          str += esc === 'n' ? '\n' : esc;
          continue;
        }
        if (c === closeChar || (openQuote === '"' && c === '"')) {
          advance();
          closed = true;
          break;
        }
        str += advance();
      }
      if (!closed) {
        throw new PseudocodeError(
          `Unterminated string literal. Make sure to close double quotes (").`,
          startLine,
          startCol,
          'SyntaxError'
        );
      }
      tokens.push({ type: 'STRING', value: str, line: startLine, col: startCol });
      continue;
    }

    // Char literal '...'
    if (ch === "'" || ch === '‘' || ch === '’' || ch === 'ꞌ') {
      const startLine = line;
      const startCol = col;
      advance();
      let str = '';
      let closed = false;
      while (i < len && peek() !== '\n') {
        const c = peek();
        if (c === "'" || c === '’' || c === 'ꞌ') {
          advance();
          closed = true;
          break;
        }
        str += advance();
      }
      if (!closed) {
        throw new PseudocodeError(
          `Unterminated CHAR literal. Close single quotes (') around a single character.`,
          startLine,
          startCol,
          'SyntaxError'
        );
      }
      if (str.length !== 1) {
        throw new PseudocodeError(
          `CHAR literal '${str}' must contain exactly 1 character. Use double quotes ("${str}") for STRING values.`,
          startLine,
          startCol,
          'SyntaxError'
        );
      }
      tokens.push({ type: 'CHAR', value: str, line: startLine, col: startCol });
      continue;
    }

    // Two-character operators & common foreign-language mistakes
    const two = ch + peek(1);
    if (two === '<-') {
      tokens.push({ type: 'ASSIGN', value: '<-', line, col });
      advance();
      advance();
      continue;
    }
    if (two === '<>') {
      tokens.push({ type: 'NEQ', value: '<>', line, col });
      advance();
      advance();
      continue;
    }
    if (two === '<=') {
      tokens.push({ type: 'LTE', value: '<=', line, col });
      advance();
      advance();
      continue;
    }
    if (two === '>=') {
      tokens.push({ type: 'GTE', value: '>=', line, col });
      advance();
      advance();
      continue;
    }
    if (two === '==') {
      throw new PseudocodeError(
        `Invalid operator '=='. Cambridge 0478 pseudocode uses single '=' for equality comparison.`,
        line,
        col,
        'SyntaxError'
      );
    }
    if (two === '!=') {
      throw new PseudocodeError(
        `Invalid operator '!='. Cambridge 0478 pseudocode uses '<>' for not-equal comparison.`,
        line,
        col,
        'SyntaxError'
      );
    }
    if (two === ':=') {
      throw new PseudocodeError(
        `Invalid operator ':='. Cambridge 0478 pseudocode uses '<-' for assignment.`,
        line,
        col,
        'SyntaxError'
      );
    }
    if (two === '&&') {
      throw new PseudocodeError(
        `Invalid operator '&&'. Cambridge 0478 pseudocode uses uppercase 'AND'.`,
        line,
        col,
        'SyntaxError'
      );
    }
    if (two === '||') {
      throw new PseudocodeError(
        `Invalid operator '||'. Cambridge 0478 pseudocode uses uppercase 'OR'.`,
        line,
        col,
        'SyntaxError'
      );
    }

    // Single-character operators and punctuation
    if (ch === '=') {
      tokens.push({ type: 'EQ', value: '=', line, col });
      advance();
      continue;
    }
    if (ch === '<') {
      tokens.push({ type: 'LT', value: '<', line, col });
      advance();
      continue;
    }
    if (ch === '>') {
      tokens.push({ type: 'GT', value: '>', line, col });
      advance();
      continue;
    }
    if (ch === '+') {
      tokens.push({ type: 'PLUS', value: '+', line, col });
      advance();
      continue;
    }
    if (ch === '-' || ch === '–') {
      tokens.push({ type: 'MINUS', value: '-', line, col });
      advance();
      continue;
    }
    if (ch === '*') {
      tokens.push({ type: 'STAR', value: '*', line, col });
      advance();
      continue;
    }
    if (ch === '/') {
      tokens.push({ type: 'SLASH', value: '/', line, col });
      advance();
      continue;
    }
    if (ch === '^') {
      tokens.push({ type: 'CARET', value: '^', line, col });
      advance();
      continue;
    }
    if (ch === '&') {
      tokens.push({ type: 'AMP', value: '&', line, col });
      advance();
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(', line, col });
      advance();
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')', line, col });
      advance();
      continue;
    }
    if (ch === '[') {
      tokens.push({ type: 'LBRACKET', value: '[', line, col });
      advance();
      continue;
    }
    if (ch === ']') {
      tokens.push({ type: 'RBRACKET', value: ']', line, col });
      advance();
      continue;
    }
    if (ch === ':') {
      tokens.push({ type: 'COLON', value: ':', line, col });
      advance();
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'COMMA', value: ',', line, col });
      advance();
      continue;
    }
    if (ch === '%') {
      throw new PseudocodeError(
        `Invalid operator '%'. Cambridge 0478 pseudocode uses 'MOD' (e.g., MOD(A, B) or A MOD B).`,
        line,
        col,
        'SyntaxError'
      );
    }
    if (ch === '!') {
      throw new PseudocodeError(
        `Invalid operator '!'. Cambridge 0478 pseudocode uses uppercase 'NOT' for logical negation.`,
        line,
        col,
        'SyntaxError'
      );
    }
    if (ch === ';') {
      throw new PseudocodeError(
        `Unexpected ';'. Cambridge 0478 pseudocode does not use semicolons at the end of lines.`,
        line,
        col,
        'SyntaxError'
      );
    }
    if (ch === '{' || ch === '}') {
      throw new PseudocodeError(
        `Unexpected '${ch}'. Cambridge 0478 pseudocode uses keywords (ENDIF, ENDWHILE, NEXT, ENDFUNCTION) instead of curly braces.`,
        line,
        col,
        'SyntaxError'
      );
    }

    // Numbers (INTEGER or REAL)
    if (/[0-9]/.test(ch)) {
      const startLine = line;
      const startCol = col;
      let numStr = '';
      let isReal = false;
      while (i < len && /[0-9]/.test(peek())) {
        numStr += advance();
      }
      if (peek() === '.' && /[0-9]/.test(peek(1))) {
        isReal = true;
        numStr += advance(); // '.'
        while (i < len && /[0-9]/.test(peek())) {
          numStr += advance();
        }
      }
      tokens.push({
        type: isReal ? 'REAL' : 'INTEGER',
        value: isReal ? parseFloat(numStr) : parseInt(numStr, 10),
        raw: numStr,
        line: startLine,
        col: startCol,
      });
      continue;
    }

    // Identifiers and Keywords
    if (/[A-Za-z_]/.test(ch)) {
      const startLine = line;
      const startCol = col;
      let word = '';
      while (i < len && /[A-Za-z0-9_]/.test(peek())) {
        word += advance();
      }
      const upper = word.toUpperCase();
      const lower = word.toLowerCase();

      // Exact uppercase keyword
      if (KEYWORDS.has(word)) {
        tokens.push({ type: 'KEYWORD', value: word, line: startLine, col: startCol });
        continue;
      }

      // Exact uppercase built-in library routine
      if (BUILTINS.has(word)) {
        tokens.push({ type: 'BUILTIN', value: word, line: startLine, col: startCol });
        continue;
      }

      // Case violation on a Cambridge keyword
      if (KEYWORDS.has(upper)) {
        throw new PseudocodeError(
          `Cambridge keywords must be UPPERCASE. Write '${upper}' instead of '${word}'.`,
          startLine,
          startCol,
          'SyntaxError'
        );
      }

      // Case violation on a Cambridge built-in routine ONLY when called as a function: e.g. length(...)
      // Allows valid PascalCase variable names like `DECLARE Length : REAL` (per syllabus p.47)
      if (BUILTINS.has(upper)) {
        let look = 0;
        while (i + look < len && (source[i + look] === ' ' || source[i + look] === '\t')) {
          look++;
        }
        if (source[i + look] === '(') {
          throw new PseudocodeError(
            `Cambridge library routines must be UPPERCASE. Write '${upper}(...)' instead of '${word}(...)'.`,
            startLine,
            startCol,
            'SyntaxError'
          );
        }
      }

      // Common Python / JavaScript keywords
      if (FOREIGN_KEYWORDS[lower]) {
        throw new PseudocodeError(
          FOREIGN_KEYWORDS[lower],
          startLine,
          startCol,
          'SyntaxError'
        );
      }

      tokens.push({ type: 'IDENT', value: word, line: startLine, col: startCol });
      continue;
    }

    throw new PseudocodeError(
      `Unexpected character '${ch}'.`,
      line,
      col,
      'SyntaxError'
    );
  }

  tokens.push({ type: 'EOF', value: '', line, col });
  return tokens;
}
