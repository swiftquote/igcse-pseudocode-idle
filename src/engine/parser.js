import { tokenize, PseudocodeError, DATA_TYPES } from './lexer.js';

export function parse(source) {
  const tokens = tokenize(source);
  let pos = 0;

  const peek = (offset = 0) => {
    const idx = pos + offset;
    return idx < tokens.length ? tokens[idx] : tokens[tokens.length - 1];
  };

  const advance = () => tokens[pos++];

  const skipNewlines = () => {
    while (peek().type === 'NEWLINE') {
      advance();
    }
  };

  const expectNewlineOrEOF = () => {
    const t = peek();
    if (t.type === 'NEWLINE') {
      advance();
      return;
    }
    if (t.type === 'EOF') {
      return;
    }
    throw new PseudocodeError(
      `Unexpected token '${t.value}' on line ${t.line}. Expected end of line.`,
      t.line,
      t.col,
      'SyntaxError'
    );
  };

  const isKeyword = (kw, offset = 0) => {
    const t = peek(offset);
    return t.type === 'KEYWORD' && t.value === kw;
  };

  const expectKeyword = (kw, customMsg) => {
    const t = peek();
    if (t.type === 'KEYWORD' && t.value === kw) {
      return advance();
    }
    throw new PseudocodeError(
      customMsg || `Expected keyword '${kw}', but found '${t.value || 'end of file'}'.`,
      t.line,
      t.col,
      'SyntaxError'
    );
  };

  const expectToken = (type, label) => {
    const t = peek();
    if (t.type === type) {
      return advance();
    }
    throw new PseudocodeError(
      `Expected ${label}, but found '${t.value || 'end of file'}'.`,
      t.line,
      t.col,
      'SyntaxError'
    );
  };

  const parseDataType = () => {
    const t = peek();
    if (t.type === 'KEYWORD' && DATA_TYPES.has(t.value)) {
      advance();
      return t.value;
    }
    throw new PseudocodeError(
      `Expected a Cambridge data type (INTEGER, REAL, STRING, CHAR, or BOOLEAN), but found '${t.value || 'end of file'}'.`,
      t.line,
      t.col,
      'SyntaxError'
    );
  };

  const parseBlock = (stopKeywords) => {
    const stmts = [];
    skipNewlines();
    while (peek().type !== 'EOF') {
      if (peek().type === 'KEYWORD' && stopKeywords.includes(peek().value)) {
        break;
      }
      stmts.push(parseStatement());
      skipNewlines();
    }
    return stmts;
  };

  const parseProgram = () => {
    const body = [];
    skipNewlines();
    while (peek().type !== 'EOF') {
      body.push(parseStatement());
      skipNewlines();
    }
    return { type: 'Program', body };
  };

  const parseStatement = () => {
    const t = peek();

    if (t.type === 'KEYWORD') {
      switch (t.value) {
        case 'DECLARE':
          return parseDeclare();
        case 'CONSTANT':
          return parseConstant();
        case 'INPUT':
          return parseInput();
        case 'OUTPUT':
          return parseOutput();
        case 'IF':
          return parseIf();
        case 'CASE':
          return parseCase();
        case 'FOR':
          return parseFor();
        case 'WHILE':
          return parseWhile();
        case 'REPEAT':
          return parseRepeat();
        case 'PROCEDURE':
          return parseProcedure();
        case 'FUNCTION':
          return parseFunction();
        case 'CALL':
          return parseCall();
        case 'RETURN':
          return parseReturn();
        case 'OPENFILE':
          return parseOpenFile();
        case 'READFILE':
          return parseReadFile();
        case 'WRITEFILE':
          return parseWriteFile();
        case 'CLOSEFILE':
          return parseCloseFile();
        case 'ENDIF':
        case 'ELSE':
        case 'ENDWHILE':
        case 'ENDCASE':
        case 'NEXT':
        case 'UNTIL':
        case 'ENDPROCEDURE':
        case 'ENDFUNCTION':
          throw new PseudocodeError(
            `Unexpected '${t.value}' without a matching opening block.`,
            t.line,
            t.col,
            'SyntaxError'
          );
        default:
          throw new PseudocodeError(
            `Unexpected keyword '${t.value}' at the start of a statement.`,
            t.line,
            t.col,
            'SyntaxError'
          );
      }
    }

    if (t.type === 'IDENT') {
      return parseAssignment();
    }

    throw new PseudocodeError(
      `Unexpected '${t.value || 'end of file'}' at start of statement.`,
      t.line,
      t.col,
      'SyntaxError'
    );
  };

  // DECLARE Name : TYPE | DECLARE Arr : ARRAY[1:10] OF TYPE | ARRAY[1:5, 1:5] OF TYPE
  const parseDeclare = () => {
    const startTok = expectKeyword('DECLARE');
    const names = [expectToken('IDENT', 'variable identifier').value];
    while (peek().type === 'COMMA') {
      advance();
      names.push(expectToken('IDENT', 'variable identifier').value);
    }
    expectToken('COLON', "':' after identifier in DECLARE statement");

    if (isKeyword('ARRAY')) {
      advance();
      expectToken('LBRACKET', "'[' after ARRAY");
      const low1 = parseExpression();
      expectToken('COLON', "':' between lower and upper array bounds");
      const high1 = parseExpression();
      const dimensions = [{ low: low1, high: high1 }];

      if (peek().type === 'COMMA') {
        advance();
        const low2 = parseExpression();
        expectToken('COLON', "':' between second dimension lower and upper bounds");
        const high2 = parseExpression();
        dimensions.push({ low: low2, high: high2 });
      }

      expectToken('RBRACKET', "']' after array bounds");
      expectKeyword('OF', "Expected 'OF' after ARRAY[...] bounds.");
      const elementType = parseDataType();
      expectNewlineOrEOF();
      return {
        type: 'DeclareArray',
        names,
        dimensions,
        elementType,
        line: startTok.line,
      };
    }

    const dataType = parseDataType();
    expectNewlineOrEOF();
    return {
      type: 'Declare',
      names,
      dataType,
      line: startTok.line,
    };
  };

  // CONSTANT Name <- Literal
  const parseConstant = () => {
    const startTok = expectKeyword('CONSTANT');
    const name = expectToken('IDENT', 'constant identifier').value;
    if (peek().type === 'EQ') {
      const eqTok = peek();
      throw new PseudocodeError(
        `Use '<-' (not '=') in CONSTANT declaration: CONSTANT ${name} <- <value>`,
        eqTok.line,
        eqTok.col,
        'SyntaxError'
      );
    }
    expectToken('ASSIGN', "'<-' in CONSTANT declaration");

    // Per Cambridge 0478 p.37: "Only literals can be used as the value of a constant."
    let negative = false;
    if (peek().type === 'MINUS') {
      negative = true;
      advance();
    }
    const valTok = peek();
    let valueNode;
    if (valTok.type === 'INTEGER' || valTok.type === 'REAL') {
      advance();
      valueNode = {
        type: 'Literal',
        dataType: valTok.type,
        value: negative ? -valTok.value : valTok.value,
        line: valTok.line,
      };
    } else if (!negative && (valTok.type === 'STRING' || valTok.type === 'CHAR')) {
      advance();
      valueNode = {
        type: 'Literal',
        dataType: valTok.type,
        value: valTok.value,
        line: valTok.line,
      };
    } else if (!negative && valTok.type === 'KEYWORD' && (valTok.value === 'TRUE' || valTok.value === 'FALSE')) {
      advance();
      valueNode = {
        type: 'Literal',
        dataType: 'BOOLEAN',
        value: valTok.value === 'TRUE',
        line: valTok.line,
      };
    } else {
      throw new PseudocodeError(
        `CONSTANT '${name}' must be assigned a literal value (e.g., 10, 3.14, "text", 'A', TRUE), not an expression or variable.`,
        valTok.line,
        valTok.col,
        'SyntaxError'
      );
    }

    expectNewlineOrEOF();
    return {
      type: 'Constant',
      name,
      value: valueNode,
      line: startTok.line,
    };
  };

  const parseLValue = () => {
    const identTok = expectToken('IDENT', 'variable name');
    if (peek().type === 'LBRACKET') {
      advance();
      const indices = [parseExpression()];
      while (peek().type === 'COMMA') {
        advance();
        indices.push(parseExpression());
      }
      expectToken('RBRACKET', "']' after array index");
      return {
        type: 'ArrayAccess',
        name: identTok.value,
        indices,
        line: identTok.line,
      };
    }
    return {
      type: 'Identifier',
      name: identTok.value,
      line: identTok.line,
    };
  };

  const parseAssignment = () => {
    const target = parseLValue();
    const nextTok = peek();

    if (nextTok.type === 'EQ') {
      throw new PseudocodeError(
        `Use '<-' instead of '=' for assignment (e.g., ${target.name} <- ...). In Cambridge 0478 pseudocode, '=' is only for equality comparisons.`,
        nextTok.line,
        nextTok.col,
        'SyntaxError'
      );
    }

    if (nextTok.type === 'LPAREN') {
      throw new PseudocodeError(
        `Cannot call '${target.name}(...)' as a standalone statement. Use 'CALL ${target.name}(...)' for procedures, or assign a function's return value with '<-'.`,
        nextTok.line,
        nextTok.col,
        'SyntaxError'
      );
    }

    expectToken('ASSIGN', "'<-' assignment operator");
    const value = parseExpression();
    expectNewlineOrEOF();
    return {
      type: 'Assign',
      target,
      value,
      line: target.line,
    };
  };

  const parseInput = () => {
    const startTok = expectKeyword('INPUT');
    const targets = [parseLValue()];
    while (peek().type === 'COMMA') {
      advance();
      targets.push(parseLValue());
    }
    expectNewlineOrEOF();
    return {
      type: 'Input',
      target: targets[0],
      targets,
      line: startTok.line,
    };
  };

  const parseOutput = () => {
    const startTok = expectKeyword('OUTPUT');
    const values = [parseExpression()];
    while (peek().type === 'COMMA') {
      advance();
      values.push(parseExpression());
    }
    expectNewlineOrEOF();
    return {
      type: 'Output',
      values,
      line: startTok.line,
    };
  };

  const parseIf = () => {
    const startTok = expectKeyword('IF');
    const condition = parseExpression();
    // Cambridge syllabus often places THEN on the next line
    skipNewlines();
    expectKeyword('THEN', `Expected 'THEN' after IF condition on line ${startTok.line}.`);
    skipNewlines();

    const consequent = parseBlock(['ELSE', 'ENDIF']);
    let alternate = [];

    if (isKeyword('ELSE')) {
      advance();
      skipNewlines();
      alternate = parseBlock(['ENDIF']);
    }

    if (!isKeyword('ENDIF')) {
      throw new PseudocodeError(
        `Missing 'ENDIF' to close 'IF' statement started on line ${startTok.line}.`,
        peek().line,
        peek().col,
        'SyntaxError'
      );
    }
    advance(); // ENDIF
    expectNewlineOrEOF();

    return {
      type: 'If',
      condition,
      consequent,
      alternate,
      line: startTok.line,
    };
  };

  // CASE OF Identifier
  //   <val1> : <stmt>
  //   <val2> TO <val3> : <stmt>
  //   OTHERWISE [:] <stmt>
  // ENDCASE
  const parseCase = () => {
    const startTok = expectKeyword('CASE');
    expectKeyword('OF', `Expected 'OF' after 'CASE' (e.g., CASE OF Choice).`);
    const discriminant = parseExpression();
    expectNewlineOrEOF();
    skipNewlines();

    const cases = [];
    let otherwiseBody = [];

    // Helper: detect if the current line looks like a case label (`<expr> :` or `<expr> TO <expr> :`)
    const looksLikeCaseLabel = () => {
      let idx = 0;
      let depth = 0;
      while (true) {
        const tok = peek(idx);
        if (tok.type === 'EOF' || tok.type === 'NEWLINE') return false;
        if (tok.type === 'LPAREN' || tok.type === 'LBRACKET') depth++;
        else if (tok.type === 'RPAREN' || tok.type === 'RBRACKET') depth--;
        else if (tok.type === 'COLON' && depth === 0) return true;
        idx++;
      }
    };

    while (peek().type !== 'EOF' && !isKeyword('ENDCASE')) {
      if (isKeyword('OTHERWISE')) {
        advance();
        if (peek().type === 'COLON') {
          advance();
        }
        if (peek().type === 'NEWLINE') {
          skipNewlines();
          otherwiseBody = parseBlock(['ENDCASE']);
        } else {
          otherwiseBody = [parseStatement()];
          skipNewlines();
        }
        break;
      }

      if (!looksLikeCaseLabel()) {
        throw new PseudocodeError(
          `Expected a case value followed by ':' or 'OTHERWISE' inside CASE OF (started on line ${startTok.line}).`,
          peek().line,
          peek().col,
          'SyntaxError'
        );
      }

      const caseLine = peek().line;
      const startVal = parseExpression();
      let endVal = null;
      if (isKeyword('TO')) {
        advance();
        endVal = parseExpression();
      }
      expectToken('COLON', "':' after CASE value");

      const body = [];
      if (peek().type === 'NEWLINE') {
        skipNewlines();
        while (
          peek().type !== 'EOF' &&
          !isKeyword('ENDCASE') &&
          !isKeyword('OTHERWISE') &&
          !looksLikeCaseLabel()
        ) {
          body.push(parseStatement());
          skipNewlines();
        }
      } else {
        body.push(parseStatement());
        skipNewlines();
      }

      cases.push({ startVal, endVal, body, line: caseLine });
    }

    if (!isKeyword('ENDCASE')) {
      throw new PseudocodeError(
        `Missing 'ENDCASE' to close 'CASE OF' started on line ${startTok.line}.`,
        peek().line,
        peek().col,
        'SyntaxError'
      );
    }
    advance(); // ENDCASE
    expectNewlineOrEOF();

    return {
      type: 'Case',
      discriminant,
      cases,
      otherwise: otherwiseBody,
      line: startTok.line,
    };
  };

  // FOR Ident <- Start TO End [STEP Step] ... NEXT Ident
  const parseFor = () => {
    const startTok = expectKeyword('FOR');
    const iterator = expectToken('IDENT', 'loop counter variable').value;
    if (peek().type === 'EQ') {
      throw new PseudocodeError(
        `Use '<-' in FOR loop header: FOR ${iterator} <- Start TO End`,
        peek().line,
        peek().col,
        'SyntaxError'
      );
    }
    expectToken('ASSIGN', "'<-' in FOR loop");
    const startExpr = parseExpression();
    expectKeyword('TO', `Expected 'TO' in FOR loop on line ${startTok.line}.`);
    const endExpr = parseExpression();

    let stepExpr = null;
    if (isKeyword('STEP')) {
      advance();
      stepExpr = parseExpression();
    }

    expectNewlineOrEOF();
    const body = parseBlock(['NEXT']);

    if (!isKeyword('NEXT')) {
      throw new PseudocodeError(
        `Missing 'NEXT ${iterator}' to close 'FOR' loop started on line ${startTok.line}.`,
        peek().line,
        peek().col,
        'SyntaxError'
      );
    }
    const nextTok = advance(); // NEXT
    const nextIdent = expectToken('IDENT', `loop variable '${iterator}' after NEXT`).value;
    if (nextIdent.toLowerCase() !== iterator.toLowerCase()) {
      throw new PseudocodeError(
        `Mismatched NEXT variable '${nextIdent}'. Expected 'NEXT ${iterator}' to match FOR loop on line ${startTok.line}.`,
        nextTok.line,
        nextTok.col,
        'SyntaxError'
      );
    }
    expectNewlineOrEOF();

    return {
      type: 'For',
      iterator,
      start: startExpr,
      end: endExpr,
      step: stepExpr,
      body,
      line: startTok.line,
      nextLine: nextTok.line,
    };
  };

  // WHILE Cond DO ... ENDWHILE
  const parseWhile = () => {
    const startTok = expectKeyword('WHILE');
    const condition = parseExpression();
    skipNewlines();
    expectKeyword('DO', `Expected 'DO' after WHILE condition on line ${startTok.line}.`);
    skipNewlines();

    const body = parseBlock(['ENDWHILE']);
    if (!isKeyword('ENDWHILE')) {
      throw new PseudocodeError(
        `Missing 'ENDWHILE' to close 'WHILE' loop started on line ${startTok.line}.`,
        peek().line,
        peek().col,
        'SyntaxError'
      );
    }
    advance(); // ENDWHILE
    expectNewlineOrEOF();

    return {
      type: 'While',
      condition,
      body,
      line: startTok.line,
    };
  };

  // REPEAT ... UNTIL Cond
  const parseRepeat = () => {
    const startTok = expectKeyword('REPEAT');
    expectNewlineOrEOF();
    const body = parseBlock(['UNTIL']);

    if (!isKeyword('UNTIL')) {
      throw new PseudocodeError(
        `Missing 'UNTIL <condition>' to close 'REPEAT' loop started on line ${startTok.line}.`,
        peek().line,
        peek().col,
        'SyntaxError'
      );
    }
    const untilTok = advance(); // UNTIL
    const condition = parseExpression();
    expectNewlineOrEOF();

    return {
      type: 'Repeat',
      body,
      condition,
      line: startTok.line,
      untilLine: untilTok.line,
    };
  };

  const parseParamList = () => {
    const params = [];
    if (peek().type !== 'LPAREN') {
      return params;
    }
    advance(); // (
    if (peek().type !== 'RPAREN') {
      while (true) {
        let mode = 'BYVAL';
        if (isKeyword('BYVAL') || isKeyword('BYREF')) {
          mode = advance().value;
        }
        const name = expectToken('IDENT', 'parameter name').value;
        expectToken('COLON', "':' between parameter name and type");
        let dataType;
        if (isKeyword('ARRAY')) {
          advance();
          expectKeyword('OF');
          dataType = `ARRAY:${parseDataType()}`;
        } else {
          dataType = parseDataType();
        }
        params.push({ name, dataType, mode });
        if (peek().type === 'COMMA') {
          advance();
        } else {
          break;
        }
      }
    }
    expectToken('RPAREN', "')' after parameter list");
    return params;
  };

  // PROCEDURE Name[(params)] ... ENDPROCEDURE
  const parseProcedure = () => {
    const startTok = expectKeyword('PROCEDURE');
    const name = expectToken('IDENT', 'procedure name').value;
    const params = parseParamList();
    expectNewlineOrEOF();

    const body = parseBlock(['ENDPROCEDURE']);
    if (!isKeyword('ENDPROCEDURE')) {
      throw new PseudocodeError(
        `Missing 'ENDPROCEDURE' to close PROCEDURE '${name}' started on line ${startTok.line}.`,
        peek().line,
        peek().col,
        'SyntaxError'
      );
    }
    advance();
    expectNewlineOrEOF();

    return {
      type: 'ProcedureDecl',
      name,
      params,
      body,
      line: startTok.line,
    };
  };

  // FUNCTION Name[(params)] RETURNS Type ... ENDFUNCTION
  const parseFunction = () => {
    const startTok = expectKeyword('FUNCTION');
    const name = expectToken('IDENT', 'function name').value;
    const params = parseParamList();
    expectKeyword('RETURNS', `Expected 'RETURNS <TYPE>' in FUNCTION '${name}' header.`);
    const returnType = parseDataType();
    expectNewlineOrEOF();

    const body = parseBlock(['ENDFUNCTION']);
    if (!isKeyword('ENDFUNCTION')) {
      throw new PseudocodeError(
        `Missing 'ENDFUNCTION' to close FUNCTION '${name}' started on line ${startTok.line}.`,
        peek().line,
        peek().col,
        'SyntaxError'
      );
    }
    advance();
    expectNewlineOrEOF();

    return {
      type: 'FunctionDecl',
      name,
      params,
      returnType,
      body,
      line: startTok.line,
    };
  };

  // CALL ProcName[(args)]
  const parseCall = () => {
    const startTok = expectKeyword('CALL');
    const name = expectToken('IDENT', 'procedure name after CALL').value;
    const args = [];
    if (peek().type === 'LPAREN') {
      advance();
      if (peek().type !== 'RPAREN') {
        args.push(parseExpression());
        while (peek().type === 'COMMA') {
          advance();
          args.push(parseExpression());
        }
      }
      expectToken('RPAREN', "')' after procedure arguments");
    }
    expectNewlineOrEOF();
    return {
      type: 'CallStmt',
      name,
      args,
      line: startTok.line,
    };
  };

  const parseReturn = () => {
    const startTok = expectKeyword('RETURN');
    const value = parseExpression();
    expectNewlineOrEOF();
    return {
      type: 'Return',
      value,
      line: startTok.line,
    };
  };

  // File handling (Cambridge 0478 p.48)
  const parseOpenFile = () => {
    const startTok = expectKeyword('OPENFILE');
    const filename = parseExpression();
    expectKeyword('FOR', "Expected 'FOR READ' or 'FOR WRITE' in OPENFILE.");
    let mode;
    if (isKeyword('READ') || isKeyword('WRITE')) {
      mode = advance().value;
    } else {
      throw new PseudocodeError(
        `Expected 'READ' or 'WRITE' file mode in OPENFILE.`,
        peek().line,
        peek().col,
        'SyntaxError'
      );
    }
    expectNewlineOrEOF();
    return { type: 'OpenFile', filename, mode, line: startTok.line };
  };

  const parseReadFile = () => {
    const startTok = expectKeyword('READFILE');
    const filename = parseExpression();
    expectToken('COMMA', "',' between filename and target variable in READFILE");
    const target = parseLValue();
    expectNewlineOrEOF();
    return { type: 'ReadFile', filename, target, line: startTok.line };
  };

  const parseWriteFile = () => {
    const startTok = expectKeyword('WRITEFILE');
    const filename = parseExpression();
    expectToken('COMMA', "',' between filename and value in WRITEFILE");
    const value = parseExpression();
    expectNewlineOrEOF();
    return { type: 'WriteFile', filename, value, line: startTok.line };
  };

  const parseCloseFile = () => {
    const startTok = expectKeyword('CLOSEFILE');
    const filename = parseExpression();
    expectNewlineOrEOF();
    return { type: 'CloseFile', filename, line: startTok.line };
  };

  // ==========================================
  // Expression Parser (Precedence Climbing)
  // Lowest -> Highest:
  //   OR -> AND -> NOT -> Relational -> Additive -> Multiplicative (incl. infix DIV/MOD) -> Unary -> Power -> Primary
  // ==========================================
  const parseExpression = () => parseOr();

  const parseOr = () => {
    let left = parseAnd();
    while (isKeyword('OR')) {
      const op = advance();
      const right = parseAnd();
      left = { type: 'BinaryExpr', operator: 'OR', left, right, line: op.line };
    }
    return left;
  };

  const parseAnd = () => {
    let left = parseNot();
    while (isKeyword('AND')) {
      const op = advance();
      const right = parseNot();
      left = { type: 'BinaryExpr', operator: 'AND', left, right, line: op.line };
    }
    return left;
  };

  const parseNot = () => {
    if (isKeyword('NOT')) {
      const op = advance();
      const operand = parseNot();
      return { type: 'UnaryExpr', operator: 'NOT', operand, line: op.line };
    }
    return parseComparison();
  };

  const parseComparison = () => {
    let left = parseAdditive();
    const relTypes = new Set(['EQ', 'NEQ', 'LT', 'LTE', 'GT', 'GTE']);
    while (relTypes.has(peek().type)) {
      const op = advance();
      const right = parseAdditive();
      left = { type: 'BinaryExpr', operator: op.value, left, right, line: op.line };
    }
    return left;
  };

  const parseAdditive = () => {
    let left = parseMultiplicative();
    while (peek().type === 'PLUS' || peek().type === 'MINUS' || peek().type === 'AMP') {
      const op = advance();
      const right = parseMultiplicative();
      left = { type: 'BinaryExpr', operator: op.value, left, right, line: op.line };
    }
    return left;
  };

  const parseMultiplicative = () => {
    let left = parseUnary();
    while (
      peek().type === 'STAR' ||
      peek().type === 'SLASH' ||
      isKeyword('DIV') ||
      isKeyword('MOD')
    ) {
      const op = advance();
      const right = parseUnary();
      left = { type: 'BinaryExpr', operator: op.value, left, right, line: op.line };
    }
    return left;
  };

  const parseUnary = () => {
    if (peek().type === 'MINUS' || peek().type === 'PLUS') {
      const op = advance();
      const operand = parseUnary();
      return { type: 'UnaryExpr', operator: op.value, operand, line: op.line };
    }
    return parsePower();
  };

  const parsePower = () => {
    let left = parsePrimary();
    if (peek().type === 'CARET') {
      const op = advance();
      const right = parseUnary(); // right-associative, allows 2 ^ -3
      return { type: 'BinaryExpr', operator: '^', left, right, line: op.line };
    }
    return left;
  };

  const parsePrimary = () => {
    const t = peek();

    if (t.type === 'INTEGER' || t.type === 'REAL' || t.type === 'STRING' || t.type === 'CHAR') {
      advance();
      return { type: 'Literal', dataType: t.type, value: t.value, line: t.line };
    }

    if (t.type === 'KEYWORD' && (t.value === 'TRUE' || t.value === 'FALSE')) {
      advance();
      return { type: 'Literal', dataType: 'BOOLEAN', value: t.value === 'TRUE', line: t.line };
    }

    // Official Cambridge 2026 function-call style DIV(a, b) and MOD(a, b)
    if (t.type === 'KEYWORD' && (t.value === 'DIV' || t.value === 'MOD')) {
      advance();
      expectToken('LPAREN', `'(' after ${t.value}`);
      const arg1 = parseExpression();
      expectToken('COMMA', `',' between arguments of ${t.value}(a, b)`);
      const arg2 = parseExpression();
      expectToken('RPAREN', `')' after ${t.value} arguments`);
      return {
        type: 'BinaryExpr',
        operator: t.value,
        left: arg1,
        right: arg2,
        line: t.line,
      };
    }

    // Built-in library routines: LENGTH, SUBSTRING, UCASE, LCASE, ROUND, RANDOM
    if (t.type === 'BUILTIN') {
      advance();
      expectToken('LPAREN', `'(' after built-in routine ${t.value}`);
      const args = [];
      if (peek().type !== 'RPAREN') {
        args.push(parseExpression());
        while (peek().type === 'COMMA') {
          advance();
          args.push(parseExpression());
        }
      }
      expectToken('RPAREN', `')' after ${t.value} arguments`);
      return {
        type: 'BuiltinCall',
        name: t.value,
        args,
        line: t.line,
      };
    }

    // Parenthesized expression
    if (t.type === 'LPAREN') {
      advance();
      const expr = parseExpression();
      expectToken('RPAREN', "')' to close expression");
      return expr;
    }

    // Identifier: variable, array access, or function call
    if (t.type === 'IDENT') {
      advance();
      if (peek().type === 'LPAREN') {
        advance();
        const args = [];
        if (peek().type !== 'RPAREN') {
          args.push(parseExpression());
          while (peek().type === 'COMMA') {
            advance();
            args.push(parseExpression());
          }
        }
        expectToken('RPAREN', `')' after arguments to '${t.value}'`);
        return {
          type: 'FuncCall',
          name: t.value,
          args,
          line: t.line,
        };
      }
      if (peek().type === 'LBRACKET') {
        advance();
        const indices = [parseExpression()];
        while (peek().type === 'COMMA') {
          advance();
          indices.push(parseExpression());
        }
        expectToken('RBRACKET', "']' after array index");
        return {
          type: 'ArrayAccess',
          name: t.value,
          indices,
          line: t.line,
        };
      }
      return {
        type: 'Identifier',
        name: t.value,
        line: t.line,
      };
    }

    throw new PseudocodeError(
      `Unexpected '${t.value || 'end of line'}' in expression.`,
      t.line,
      t.col,
      'SyntaxError'
    );
  };

  return parseProgram();
}
