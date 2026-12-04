import { PseudocodeError } from './lexer.js';
import { parse } from './parser.js';

export const MAX_STEPS = 10000;

function defaultValueForType(type) {
  switch (type) {
    case 'INTEGER':
      return 0;
    case 'REAL':
      return 0.0;
    case 'STRING':
      return '';
    case 'CHAR':
      return '';
    case 'BOOLEAN':
      return false;
    default:
      return null;
  }
}

export function formatValue(val, dataType = null) {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  if (typeof val === 'object' && val.kind === 'array') {
    const entries = [];
    if (val.dims.length === 1) {
      const { low, high } = val.dims[0];
      for (let i = low; i <= high; i++) {
        entries.push(`[${i}]:${formatShort(val.data.get(`${i}`))}`);
      }
      return `{ ${entries.join(', ')} }`;
    } else {
      const d1 = val.dims[0];
      const d2 = val.dims[1];
      return `ARRAY[${d1.low}:${d1.high}, ${d2.low}:${d2.high}] OF ${val.elementType}`;
    }
  }
  if (dataType === 'CHAR') return `'${val}'`;
  if (dataType === 'STRING') return `"${val}"`;
  return String(val);
}

function formatShort(val) {
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  if (typeof val === 'string') return `"${val}"`;
  return String(val);
}

function formatForOutput(val) {
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  if (typeof val === 'number') {
    // Avoid ugly floating point artifacts like 0.30000000000000004
    if (!Number.isInteger(val)) {
      return String(Number(val.toPrecision(12)));
    }
    return String(val);
  }
  return String(val);
}

function coerceAndValidate(value, targetType, varName, line) {
  switch (targetType) {
    case 'INTEGER': {
      if (typeof value !== 'number' || !Number.isInteger(value)) {
        throw new PseudocodeError(
          `TypeError: Cannot assign ${typeof value === 'string' ? `"${value}"` : value} to INTEGER variable '${varName}'. Expected a whole number.`,
          line,
          null,
          'TypeError'
        );
      }
      return value;
    }
    case 'REAL': {
      if (typeof value !== 'number' || Number.isNaN(value)) {
        throw new PseudocodeError(
          `TypeError: Cannot assign ${typeof value === 'string' ? `"${value}"` : value} to REAL variable '${varName}'. Expected a number.`,
          line,
          null,
          'TypeError'
        );
      }
      return value;
    }
    case 'STRING': {
      if (typeof value !== 'string') {
        throw new PseudocodeError(
          `TypeError: Cannot assign ${formatForOutput(value)} to STRING variable '${varName}'. Expected a string.`,
          line,
          null,
          'TypeError'
        );
      }
      return value;
    }
    case 'CHAR': {
      if (typeof value !== 'string' || value.length !== 1) {
        throw new PseudocodeError(
          `TypeError: Cannot assign "${value}" to CHAR variable '${varName}'. Expected a single character.`,
          line,
          null,
          'TypeError'
        );
      }
      return value;
    }
    case 'BOOLEAN': {
      if (typeof value !== 'boolean') {
        throw new PseudocodeError(
          `TypeError: Cannot assign ${formatForOutput(value)} to BOOLEAN variable '${varName}'. Expected TRUE or FALSE.`,
          line,
          null,
          'TypeError'
        );
      }
      return value;
    }
    default:
      return value;
  }
}

function parseInputForType(rawInput, targetType, varName, line) {
  const trimmed = String(rawInput ?? '').trim();
  switch (targetType) {
    case 'INTEGER': {
      if (!/^-?\d+$/.test(trimmed)) {
        throw new PseudocodeError(
          `TypeError: Input "${rawInput}" is not a valid INTEGER for '${varName}'.`,
          line,
          null,
          'TypeError'
        );
      }
      return parseInt(trimmed, 10);
    }
    case 'REAL': {
      if (trimmed === '' || Number.isNaN(Number(trimmed))) {
        throw new PseudocodeError(
          `TypeError: Input "${rawInput}" is not a valid REAL number for '${varName}'.`,
          line,
          null,
          'TypeError'
        );
      }
      return parseFloat(trimmed);
    }
    case 'BOOLEAN': {
      const up = trimmed.toUpperCase();
      if (up === 'TRUE') return true;
      if (up === 'FALSE') return false;
      throw new PseudocodeError(
        `TypeError: Input "${rawInput}" is not a valid BOOLEAN for '${varName}'. Enter TRUE or FALSE.`,
        line,
        null,
        'TypeError'
      );
    }
    case 'CHAR': {
      if (rawInput.length === 1) return rawInput;
      if (trimmed.length === 1) return trimmed;
      throw new PseudocodeError(
        `TypeError: Input "${rawInput}" is not a single CHAR for '${varName}'.`,
        line,
        null,
        'TypeError'
      );
    }
    case 'ANY': {
      const up = trimmed.toUpperCase();
      if (up === 'TRUE') return true;
      if (up === 'FALSE') return false;
      if (/^-?\d+$/.test(trimmed)) return parseInt(trimmed, 10);
      if (trimmed !== '' && !Number.isNaN(Number(trimmed))) return parseFloat(trimmed);
      return String(rawInput ?? '');
    }
    case 'STRING':
    default:
      return String(rawInput ?? '');
  }
}

function inferTypeFromValue(val) {
  if (typeof val === 'boolean') return 'BOOLEAN';
  if (typeof val === 'number') return Number.isInteger(val) ? 'INTEGER' : 'REAL';
  if (typeof val === 'string') return 'STRING';
  return 'ANY';
}

class ReturnSignal {
  constructor(value) {
    this.value = value;
  }
}

class Scope {
  constructor(parent = null, name = 'Global') {
    this.parent = parent;
    this.name = name;
    this.vars = new Map(); // key: lowercase name -> { displayName, dataType, value, isConst, byRef }
  }

  declare(displayName, dataType, value, isConst = false, byRef = null, implicit = false, fromSetup = false) {
    const key = displayName.toLowerCase();
    this.vars.set(key, { displayName, dataType, value, isConst, byRef, implicit, fromSetup });
  }

  resolveCell(name) {
    const key = name.toLowerCase();
    if (this.vars.has(key)) {
      const cell = this.vars.get(key);
      return cell.byRef ? cell.byRef : cell;
    }
    if (this.parent) {
      return this.parent.resolveCell(name);
    }
    return null;
  }
}

export class InterpreterSession {
  constructor(source, options = {}) {
    this.lineOffset = options.lineOffset ?? 0;
    this.allowImplicitDeclare = options.allowImplicitDeclare ?? false;
    this.source = source;
    this.maxSteps = options.maxSteps ?? MAX_STEPS;
    this.randomFn = options.randomFn ?? Math.random;
    try {
      this.ast = parse(source);
    } catch (err) {
      if (err instanceof PseudocodeError && err.line && this.lineOffset > 0 && err.line > this.lineOffset) {
        const mappedLine = err.line - this.lineOffset;
        const cleanMsg = err.message.replace(new RegExp(`line ${err.line}\\b`, 'gi'), `line ${mappedLine}`);
        throw new PseudocodeError(cleanMsg, mappedLine, err.col, err.kind);
      }
      throw err;
    }

    this.globalScope = new Scope(null, 'Global');
    this.currentScope = this.globalScope;
    this.procedures = new Map();
    this.functions = new Map();
    this.openFiles = new Map(); // filename -> { mode, lines, cursor }
    this.virtualFS = new Map(); // filename -> string[]

    this.outputs = [];
    this.warnings = [];
    this.trace = [];
    this.traceColumns = []; // ordered list of tracked variable display names
    this.steps = 0;
    this.currentLine = null;
    this.status = 'ready'; // 'ready' | 'running' | 'waiting_input' | 'finished' | 'error'
    this.error = null;
    this.pendingInput = null;

    // Pre-register top-level procedures & functions
    for (const stmt of this.ast.body) {
      if (stmt.type === 'ProcedureDecl') {
        this.procedures.set(stmt.name.toLowerCase(), stmt);
      } else if (stmt.type === 'FunctionDecl') {
        this.functions.set(stmt.name.toLowerCase(), stmt);
      }
    }

    this._gen = this._executeProgram();
  }

  _trackColumn(displayName) {
    if (!this.traceColumns.includes(displayName)) {
      this.traceColumns.push(displayName);
    }
  }

  getVariablesSnapshot() {
    const list = [];
    const seen = new Set();
    let scope = this.currentScope;
    while (scope) {
      for (const [, cell] of scope.vars) {
        const target = cell.byRef ? cell.byRef : cell;
        const label = scope === this.globalScope ? cell.displayName : `${scope.name}.${cell.displayName}`;
        if (!seen.has(label)) {
          seen.add(label);
          list.push({
            name: cell.displayName,
            scope: scope.name,
            dataType: target.dataType,
            isConst: target.isConst,
            value: target.value,
            formatted: formatValue(target.value, target.dataType),
          });
        }
      }
      scope = scope.parent;
    }
    return list;
  }

  _mapLine(rawLine) {
    if (!rawLine) return rawLine;
    if (this.lineOffset > 0 && rawLine > this.lineOffset) {
      return rawLine - this.lineOffset;
    }
    return rawLine;
  }

  _isSetupLine(rawLine) {
    return this.lineOffset > 0 && rawLine <= this.lineOffset;
  }

  _recordTrace(line, changedVar = null, outputText = null) {
    if (this._isSetupLine(line)) return;
    const mappedLine = this._mapLine(line);
    const values = {};
    for (const [, cell] of this.globalScope.vars) {
      if (cell.value && typeof cell.value === 'object' && cell.value.kind === 'array') {
        continue; // arrays are shown in Variable Watch; scalar changes & indexed changes go in trace
      }
      this._trackColumn(cell.displayName);
      values[cell.displayName] = formatValue(cell.value, cell.dataType);
    }
    // Also capture local scope scalars if inside a function/procedure
    if (this.currentScope !== this.globalScope) {
      for (const [, cell] of this.currentScope.vars) {
        const target = cell.byRef ? cell.byRef : cell;
        if (target.value && typeof target.value === 'object' && target.value.kind === 'array') {
          continue;
        }
        const colName = cell.displayName;
        this._trackColumn(colName);
        values[colName] = formatValue(target.value, target.dataType);
      }
    }
    if (changedVar && changedVar.includes('[')) {
      this._trackColumn(changedVar);
      values[changedVar] = this._lastIndexedFormatted ?? '';
    }
    this.trace.push({
      step: this.steps,
      line: mappedLine,
      changedVar,
      values,
      output: outputText,
    });
  }

  _tick(line) {
    if (!this._isSetupLine(line)) {
      this.steps++;
      this.currentLine = this._mapLine(line);
    }
    if (this.steps > this.maxSteps) {
      throw new PseudocodeError(
        `InfiniteLoopError: Execution exceeded ${this.maxSteps.toLocaleString()} steps. Check your loop termination condition!`,
        this._mapLine(line),
        null,
        'InfiniteLoopError'
      );
    }
  }

  *_executeProgram() {
    for (const stmt of this.ast.body) {
      if (stmt.type === 'ProcedureDecl' || stmt.type === 'FunctionDecl') {
        continue;
      }
      yield* this._execStmt(stmt);
    }
  }

  *_execBlock(stmts) {
    for (const stmt of stmts) {
      const res = yield* this._execStmt(stmt);
      if (res instanceof ReturnSignal) {
        return res;
      }
    }
    return null;
  }

  *_execStmt(stmt) {
    const inSetup = this._isSetupLine(stmt.line);
    this._tick(stmt.line);
    if (!inSetup) {
      yield { type: 'STEP', line: this._mapLine(stmt.line) };
    }

    switch (stmt.type) {
      case 'Declare': {
        for (const name of stmt.names) {
          const existingLocal = this.currentScope.vars.get(name.toLowerCase());
          if (!inSetup && existingLocal) {
            if (existingLocal.fromSetup && !existingLocal.redeclaredByStudent) {
              existingLocal.redeclaredByStudent = true;
              this.warnings.push(
                `Line ${this._mapLine(stmt.line)}: '${name}' is already pre-set by the test environment (keeping pre-loaded value).`
              );
              continue;
            }
            if (!existingLocal.implicit) {
              throw new PseudocodeError(
                `Identifier '${name}' is already declared in this scope.`,
                this._mapLine(stmt.line),
                null,
                'RuntimeError'
              );
            }
          }
          const defVal = defaultValueForType(stmt.dataType);
          this.currentScope.declare(name, stmt.dataType, defVal, false, null, false, inSetup);
          if (!inSetup) this._trackColumn(name);
        }
        return null;
      }

      case 'DeclareArray': {
        const dims = [];
        for (const d of stmt.dimensions) {
          const low = yield* this._evalExpr(d.low);
          const high = yield* this._evalExpr(d.high);
          if (!Number.isInteger(low) || !Number.isInteger(high)) {
            throw new PseudocodeError(
              `Array bounds must be INTEGER values.`,
              this._mapLine(stmt.line),
              null,
              'TypeError'
            );
          }
          if (high < low) {
            throw new PseudocodeError(
              `Invalid array bounds [${low}:${high}]: upper bound must be >= lower bound.`,
              this._mapLine(stmt.line),
              null,
              'RuntimeError'
            );
          }
          dims.push({ low, high });
        }
        for (const name of stmt.names) {
          const existingLocal = this.currentScope.vars.get(name.toLowerCase());
          if (!inSetup && existingLocal) {
            if (
              existingLocal.fromSetup &&
              existingLocal.value?.kind === 'array' &&
              !existingLocal.redeclaredByStudent
            ) {
              existingLocal.redeclaredByStudent = true;
              this.warnings.push(
                `Line ${this._mapLine(stmt.line)}: Array '${name}' is already pre-set by the test environment (keeping pre-loaded data).`
              );
              continue;
            }
            if (!existingLocal.implicit) {
              throw new PseudocodeError(
                `Identifier '${name}' is already declared in this scope.`,
                this._mapLine(stmt.line),
                null,
                'RuntimeError'
              );
            }
          }
          const data = new Map();
          const defVal = defaultValueForType(stmt.elementType);
          if (dims.length === 1) {
            for (let i = dims[0].low; i <= dims[0].high; i++) {
              data.set(`${i}`, defVal);
            }
          } else {
            for (let r = dims[0].low; r <= dims[0].high; r++) {
              for (let c = dims[1].low; c <= dims[1].high; c++) {
                data.set(`${r},${c}`, defVal);
              }
            }
          }
          const arrObj = {
            kind: 'array',
            dims,
            elementType: stmt.elementType,
            data,
          };
          this.currentScope.declare(name, `ARRAY`, arrObj, false, null, false, inSetup);
        }
        return null;
      }

      case 'Constant': {
        const existingLocal = this.currentScope.vars.get(stmt.name.toLowerCase());
        if (!inSetup && existingLocal) {
          if (existingLocal.fromSetup && existingLocal.isConst && !existingLocal.redeclaredByStudent) {
            existingLocal.redeclaredByStudent = true;
            this.warnings.push(
              `Line ${this._mapLine(stmt.line)}: Constant '${stmt.name}' is already pre-set by the test environment (${existingLocal.value}).`
            );
            return null;
          }
          throw new PseudocodeError(
            `Identifier '${stmt.name}' is already declared in this scope.`,
            this._mapLine(stmt.line),
            null,
            'RuntimeError'
          );
        }
        const val = stmt.value.value;
        this.currentScope.declare(stmt.name, stmt.value.dataType, val, true, null, false, inSetup);
        this._recordTrace(stmt.line, stmt.name, null);
        return null;
      }

      case 'Assign': {
        const val = yield* this._evalExpr(stmt.value);
        const changedName = yield* this._assignTarget(stmt.target, val, stmt.line);
        this._recordTrace(stmt.line, changedName, null);
        return null;
      }

      case 'Input': {
        const targets = stmt.targets || [stmt.target];
        for (const tgt of targets) {
          const targetInfo = yield* this._resolveTargetInfo(tgt, stmt.line);
          const rawInput = yield {
            type: 'INPUT_REQUEST',
            line: this._mapLine(stmt.line),
            targetName: targetInfo.label,
            dataType: targetInfo.dataType,
          };
          const parsed = parseInputForType(
            rawInput,
            targetInfo.dataType,
            targetInfo.label,
            this._mapLine(stmt.line)
          );
          const changedName = yield* this._assignTarget(tgt, parsed, stmt.line);
          this._recordTrace(stmt.line, changedName, null);
        }
        return null;
      }

      case 'Output': {
        const parts = [];
        for (const expr of stmt.values) {
          const val = yield* this._evalExpr(expr);
          parts.push(formatForOutput(val));
        }
        const lineText = parts.join('');
        this.outputs.push(lineText);
        this._recordTrace(stmt.line, null, lineText);
        yield { type: 'OUTPUT', line: stmt.line, text: lineText };
        return null;
      }

      case 'If': {
        const cond = yield* this._evalExpr(stmt.condition);
        if (typeof cond !== 'boolean') {
          throw new PseudocodeError(
            `TypeError: IF condition must evaluate to BOOLEAN (TRUE/FALSE), got ${formatForOutput(cond)}.`,
            stmt.line,
            null,
            'TypeError'
          );
        }
        if (cond) {
          return yield* this._execBlock(stmt.consequent);
        } else if (stmt.alternate.length > 0) {
          return yield* this._execBlock(stmt.alternate);
        }
        return null;
      }

      case 'Case': {
        const disc = yield* this._evalExpr(stmt.discriminant);
        let matched = false;
        for (const c of stmt.cases) {
          const startV = yield* this._evalExpr(c.startVal);
          if (c.endVal) {
            const endV = yield* this._evalExpr(c.endVal);
            if (disc >= startV && disc <= endV) {
              matched = true;
              return yield* this._execBlock(c.body);
            }
          } else if (disc === startV) {
            matched = true;
            return yield* this._execBlock(c.body);
          }
        }
        if (!matched && stmt.otherwise.length > 0) {
          return yield* this._execBlock(stmt.otherwise);
        }
        return null;
      }

      case 'For': {
        let cell = this.currentScope.resolveCell(stmt.iterator);
        if (!cell && this.allowImplicitDeclare) {
          this.currentScope.declare(stmt.iterator, 'INTEGER', 0, false, null, true, false);
          cell = this.currentScope.resolveCell(stmt.iterator);
        }
        if (!cell) {
          throw new PseudocodeError(
            `Variable '${stmt.iterator}' must be declared with 'DECLARE ${stmt.iterator} : INTEGER' before using it in a FOR loop.`,
            this._mapLine(stmt.line),
            null,
            'RuntimeError'
          );
        }
        if (cell.implicit && cell.dataType === 'ANY') {
          cell.dataType = 'INTEGER';
        }
        if (cell.dataType !== 'INTEGER') {
          throw new PseudocodeError(
            `TypeError: FOR loop counter '${stmt.iterator}' must be of type INTEGER.`,
            this._mapLine(stmt.line),
            null,
            'TypeError'
          );
        }
        const startVal = yield* this._evalExpr(stmt.start);
        const endVal = yield* this._evalExpr(stmt.end);
        const stepVal = stmt.step ? yield* this._evalExpr(stmt.step) : 1;

        if (!Number.isInteger(startVal) || !Number.isInteger(endVal) || !Number.isInteger(stepVal)) {
          throw new PseudocodeError(
            `TypeError: FOR loop start, end, and STEP values must be INTEGERs.`,
            stmt.line,
            null,
            'TypeError'
          );
        }
        if (stepVal === 0) {
          throw new PseudocodeError(
            `RuntimeError: FOR loop STEP cannot be 0.`,
            stmt.line,
            null,
            'RuntimeError'
          );
        }

        cell.value = startVal;
        this._recordTrace(stmt.line, cell.displayName, null);

        while (stepVal > 0 ? cell.value <= endVal : cell.value >= endVal) {
          const res = yield* this._execBlock(stmt.body);
          if (res instanceof ReturnSignal) {
            return res;
          }
          this._tick(stmt.nextLine);
          cell.value += stepVal;
          if (stepVal > 0 ? cell.value <= endVal : cell.value >= endVal) {
            this._recordTrace(stmt.nextLine, cell.displayName, null);
          }
        }
        return null;
      }

      case 'While': {
        while (true) {
          const cond = yield* this._evalExpr(stmt.condition);
          if (typeof cond !== 'boolean') {
            throw new PseudocodeError(
              `TypeError: WHILE condition must evaluate to BOOLEAN (TRUE/FALSE).`,
              stmt.line,
              null,
              'TypeError'
            );
          }
          if (!cond) break;
          const res = yield* this._execBlock(stmt.body);
          if (res instanceof ReturnSignal) {
            return res;
          }
          this._tick(stmt.line);
        }
        return null;
      }

      case 'Repeat': {
        while (true) {
          const res = yield* this._execBlock(stmt.body);
          if (res instanceof ReturnSignal) {
            return res;
          }
          this._tick(stmt.untilLine);
          const cond = yield* this._evalExpr(stmt.condition);
          if (typeof cond !== 'boolean') {
            throw new PseudocodeError(
              `TypeError: UNTIL condition must evaluate to BOOLEAN (TRUE/FALSE).`,
              stmt.untilLine,
              null,
              'TypeError'
            );
          }
          if (cond) break;
        }
        return null;
      }

      case 'CallStmt': {
        const proc = this.procedures.get(stmt.name.toLowerCase());
        if (!proc) {
          if (this.functions.has(stmt.name.toLowerCase())) {
            throw new PseudocodeError(
              `RuntimeError: '${stmt.name}' is a FUNCTION, not a PROCEDURE. Do not use CALL with a function; use it inside an expression (e.g., Result <- ${stmt.name}(...)).`,
              stmt.line,
              null,
              'RuntimeError'
            );
          }
          throw new PseudocodeError(
            `RuntimeError: Procedure '${stmt.name}' is not defined.`,
            stmt.line,
            null,
            'RuntimeError'
          );
        }
        yield* this._invokeSubroutine(proc, stmt.args, stmt.line, false);
        return null;
      }

      case 'Return': {
        if (this.currentScope === this.globalScope) {
          throw new PseudocodeError(
            `RuntimeError: RETURN can only be used inside a FUNCTION.`,
            stmt.line,
            null,
            'RuntimeError'
          );
        }
        const val = yield* this._evalExpr(stmt.value);
        return new ReturnSignal(val);
      }

      case 'OpenFile': {
        const fname = yield* this._evalExpr(stmt.filename);
        if (typeof fname !== 'string') {
          throw new PseudocodeError(`OPENFILE filename must be a STRING.`, stmt.line, null, 'TypeError');
        }
        if (stmt.mode === 'WRITE') {
          this.virtualFS.set(fname, []);
          this.openFiles.set(fname, { mode: 'WRITE', cursor: 0 });
        } else {
          if (!this.virtualFS.has(fname)) {
            this.virtualFS.set(fname, []);
          }
          this.openFiles.set(fname, { mode: 'READ', cursor: 0 });
        }
        return null;
      }

      case 'WriteFile': {
        const fname = yield* this._evalExpr(stmt.filename);
        const handle = this.openFiles.get(fname);
        if (!handle || handle.mode !== 'WRITE') {
          throw new PseudocodeError(
            `RuntimeError: File "${fname}" is not open FOR WRITE.`,
            stmt.line,
            null,
            'RuntimeError'
          );
        }
        const val = yield* this._evalExpr(stmt.value);
        this.virtualFS.get(fname).push(formatForOutput(val));
        return null;
      }

      case 'ReadFile': {
        const fname = yield* this._evalExpr(stmt.filename);
        const handle = this.openFiles.get(fname);
        if (!handle || handle.mode !== 'READ') {
          throw new PseudocodeError(
            `RuntimeError: File "${fname}" is not open FOR READ.`,
            stmt.line,
            null,
            'RuntimeError'
          );
        }
        const lines = this.virtualFS.get(fname) || [];
        const lineData = handle.cursor < lines.length ? lines[handle.cursor++] : '';
        const targetInfo = yield* this._resolveTargetInfo(stmt.target, stmt.line);
        const parsed = parseInputForType(lineData, targetInfo.dataType, targetInfo.label, stmt.line);
        const changedName = yield* this._assignTarget(stmt.target, parsed, stmt.line);
        this._recordTrace(stmt.line, changedName, null);
        return null;
      }

      case 'CloseFile': {
        const fname = yield* this._evalExpr(stmt.filename);
        this.openFiles.delete(fname);
        return null;
      }

      default:
        throw new PseudocodeError(`Unsupported statement type '${stmt.type}'.`, stmt.line, null, 'RuntimeError');
    }
  }

  *_invokeSubroutine(decl, argExprs, callLine, isFunction) {
    if (argExprs.length !== decl.params.length) {
      throw new PseudocodeError(
        `RuntimeError: '${decl.name}' expects ${decl.params.length} argument(s), but received ${argExprs.length}.`,
        callLine,
        null,
        'RuntimeError'
      );
    }

    const localScope = new Scope(this.globalScope, decl.name);

    for (let i = 0; i < decl.params.length; i++) {
      const param = decl.params[i];
      const argExpr = argExprs[i];
      if (param.mode === 'BYREF') {
        if (argExpr.type !== 'Identifier') {
          throw new PseudocodeError(
            `RuntimeError: BYREF parameter '${param.name}' must be passed a variable identifier.`,
            callLine,
            null,
            'RuntimeError'
          );
        }
        const refCell = this.currentScope.resolveCell(argExpr.name);
        if (!refCell) {
          throw new PseudocodeError(
            `RuntimeError: Variable '${argExpr.name}' is not declared.`,
            callLine,
            null,
            'RuntimeError'
          );
        }
        localScope.declare(param.name, refCell.dataType, refCell.value, false, refCell);
      } else {
        const val = yield* this._evalExpr(argExpr);
        const checked = param.dataType.startsWith('ARRAY:')
          ? val
          : coerceAndValidate(val, param.dataType, param.name, callLine);
        localScope.declare(param.name, param.dataType, checked, false);
      }
    }

    const prevScope = this.currentScope;
    this.currentScope = localScope;
    let retSignal = null;
    try {
      retSignal = yield* this._execBlock(decl.body);
    } finally {
      this.currentScope = prevScope;
    }

    if (isFunction) {
      if (!(retSignal instanceof ReturnSignal)) {
        throw new PseudocodeError(
          `RuntimeError: FUNCTION '${decl.name}' finished without executing a RETURN statement.`,
          callLine,
          null,
          'RuntimeError'
        );
      }
      return coerceAndValidate(retSignal.value, decl.returnType, `${decl.name} return value`, callLine);
    }
    return null;
  }

  *_resolveTargetInfo(target, line) {
    let cell = this.currentScope.resolveCell(target.name);
    if (!cell && this.allowImplicitDeclare && target.type === 'Identifier') {
      this.currentScope.declare(target.name, 'ANY', null, false, null, true, false);
      cell = this.currentScope.resolveCell(target.name);
    }
    if (!cell) {
      throw new PseudocodeError(
        `RuntimeError: Variable '${target.name}' has not been declared. Add 'DECLARE ${target.name} : <TYPE>' first.`,
        this._mapLine(line),
        null,
        'RuntimeError'
      );
    }
    if (cell.isConst) {
      throw new PseudocodeError(
        `RuntimeError: Cannot modify CONSTANT '${cell.displayName}'.`,
        this._mapLine(line),
        null,
        'RuntimeError'
      );
    }
    if (target.type === 'ArrayAccess') {
      if (!cell.value || cell.value.kind !== 'array') {
        throw new PseudocodeError(
          `RuntimeError: '${cell.displayName}' is not an ARRAY.`,
          this._mapLine(line),
          null,
          'RuntimeError'
        );
      }
      const indices = [];
      for (const idxExpr of target.indices) {
        indices.push(yield* this._evalExpr(idxExpr));
      }
      this._validateArrayIndices(cell.displayName, cell.value, indices, this._mapLine(line));
      return {
        label: `${cell.displayName}[${indices.join(', ')}]`,
        dataType: cell.value.elementType,
      };
    }
    if (cell.value && typeof cell.value === 'object' && cell.value.kind === 'array') {
      throw new PseudocodeError(
        `RuntimeError: Cannot assign directly to entire array '${cell.displayName}'. Specify an index like ${cell.displayName}[1].`,
        this._mapLine(line),
        null,
        'RuntimeError'
      );
    }
    return {
      label: cell.displayName,
      dataType: cell.dataType,
    };
  }

  _validateArrayIndices(arrName, arrObj, indices, line) {
    if (indices.length !== arrObj.dims.length) {
      throw new PseudocodeError(
        `IndexOutOfBounds: Array '${arrName}' has ${arrObj.dims.length} dimension(s), but ${indices.length} index(es) were provided.`,
        line,
        null,
        'IndexOutOfBounds'
      );
    }
    for (let d = 0; d < indices.length; d++) {
      const idx = indices[d];
      const { low, high } = arrObj.dims[d];
      if (!Number.isInteger(idx)) {
        throw new PseudocodeError(
          `TypeError: Array index for '${arrName}' must be an INTEGER, got ${formatForOutput(idx)}.`,
          line,
          null,
          'TypeError'
        );
      }
      if (idx < low || idx > high) {
        const hint = idx === 0 && low === 1 ? ' Remember Cambridge arrays are 1-based!' : '';
        throw new PseudocodeError(
          `IndexOutOfBounds: Index ${idx} is out of bounds for array '${arrName}' (valid range: ${low} to ${high}).${hint}`,
          line,
          null,
          'IndexOutOfBounds'
        );
      }
    }
  }

  *_assignTarget(target, val, line) {
    let cell = this.currentScope.resolveCell(target.name);
    if (!cell && this.allowImplicitDeclare && target.type === 'Identifier') {
      const inferred = inferTypeFromValue(val);
      this.currentScope.declare(target.name, inferred, val, false, null, true, false);
      cell = this.currentScope.resolveCell(target.name);
    }
    if (!cell) {
      throw new PseudocodeError(
        `RuntimeError: Variable '${target.name}' has not been declared. Add 'DECLARE ${target.name} : <TYPE>' first.`,
        this._mapLine(line),
        null,
        'RuntimeError'
      );
    }
    if (cell.isConst) {
      throw new PseudocodeError(
        `RuntimeError: Cannot reassign CONSTANT '${cell.displayName}'.`,
        this._mapLine(line),
        null,
        'RuntimeError'
      );
    }
    if (target.type === 'ArrayAccess') {
      if (!cell.value || cell.value.kind !== 'array') {
        throw new PseudocodeError(
          `RuntimeError: '${cell.displayName}' is not an ARRAY.`,
          this._mapLine(line),
          null,
          'RuntimeError'
        );
      }
      const indices = [];
      for (const idxExpr of target.indices) {
        indices.push(yield* this._evalExpr(idxExpr));
      }
      this._validateArrayIndices(cell.displayName, cell.value, indices, this._mapLine(line));
      const checked = coerceAndValidate(
        val,
        cell.value.elementType,
        `${cell.displayName}[${indices.join(',')}]`,
        this._mapLine(line)
      );
      cell.value.data.set(indices.join(','), checked);
      this._lastIndexedFormatted = formatValue(checked, cell.value.elementType);
      return `${cell.displayName}[${indices.join(',')}]`;
    }

    if (cell.implicit) {
      if (cell.dataType === 'ANY') {
        cell.dataType = inferTypeFromValue(val);
      } else if (cell.dataType === 'INTEGER' && typeof val === 'number' && !Number.isInteger(val)) {
        cell.dataType = 'REAL';
      } else if (cell.dataType === 'CHAR' && typeof val === 'string' && val.length !== 1) {
        cell.dataType = 'STRING';
      }
    }

    const checked = coerceAndValidate(val, cell.dataType, cell.displayName, this._mapLine(line));
    cell.value = checked;
    return cell.displayName;
  }

  *_evalExpr(expr) {
    switch (expr.type) {
      case 'Literal':
        return expr.value;

      case 'Identifier': {
        const cell = this.currentScope.resolveCell(expr.name);
        if (!cell) {
          throw new PseudocodeError(
            `RuntimeError: Variable '${expr.name}' is not declared.`,
            expr.line,
            null,
            'RuntimeError'
          );
        }
        return cell.value;
      }

      case 'ArrayAccess': {
        const cell = this.currentScope.resolveCell(expr.name);
        if (!cell) {
          throw new PseudocodeError(
            `RuntimeError: Array '${expr.name}' is not declared.`,
            expr.line,
            null,
            'RuntimeError'
          );
        }
        if (!cell.value || cell.value.kind !== 'array') {
          throw new PseudocodeError(
            `RuntimeError: '${cell.displayName}' is not an ARRAY.`,
            expr.line,
            null,
            'RuntimeError'
          );
        }
        const indices = [];
        for (const idxExpr of expr.indices) {
          indices.push(yield* this._evalExpr(idxExpr));
        }
        this._validateArrayIndices(cell.displayName, cell.value, indices, expr.line);
        return cell.value.data.get(indices.join(','));
      }

      case 'UnaryExpr': {
        const val = yield* this._evalExpr(expr.operand);
        if (expr.operator === 'NOT') {
          if (typeof val !== 'boolean') {
            throw new PseudocodeError(
              `TypeError: 'NOT' requires a BOOLEAN operand.`,
              expr.line,
              null,
              'TypeError'
            );
          }
          return !val;
        }
        if (expr.operator === '-') {
          if (typeof val !== 'number') {
            throw new PseudocodeError(`TypeError: Unary '-' requires a numeric operand.`, expr.line, null, 'TypeError');
          }
          return -val;
        }
        if (expr.operator === '+') {
          if (typeof val !== 'number') {
            throw new PseudocodeError(`TypeError: Unary '+' requires a numeric operand.`, expr.line, null, 'TypeError');
          }
          return +val;
        }
        return val;
      }

      case 'BinaryExpr': {
        // Short-circuit logical AND / OR
        if (expr.operator === 'AND') {
          const left = yield* this._evalExpr(expr.left);
          if (typeof left !== 'boolean') {
            throw new PseudocodeError(`TypeError: 'AND' operands must be BOOLEAN.`, expr.line, null, 'TypeError');
          }
          if (!left) return false;
          const right = yield* this._evalExpr(expr.right);
          if (typeof right !== 'boolean') {
            throw new PseudocodeError(`TypeError: 'AND' operands must be BOOLEAN.`, expr.line, null, 'TypeError');
          }
          return right;
        }
        if (expr.operator === 'OR') {
          const left = yield* this._evalExpr(expr.left);
          if (typeof left !== 'boolean') {
            throw new PseudocodeError(`TypeError: 'OR' operands must be BOOLEAN.`, expr.line, null, 'TypeError');
          }
          if (left) return true;
          const right = yield* this._evalExpr(expr.right);
          if (typeof right !== 'boolean') {
            throw new PseudocodeError(`TypeError: 'OR' operands must be BOOLEAN.`, expr.line, null, 'TypeError');
          }
          return right;
        }

        const left = yield* this._evalExpr(expr.left);
        const right = yield* this._evalExpr(expr.right);

        switch (expr.operator) {
          case '+':
            if (typeof left === 'string' && typeof right === 'string') {
              return left + right;
            }
            if (typeof left === 'number' && typeof right === 'number') {
              return left + right;
            }
            throw new PseudocodeError(
              `TypeError: Cannot use '+' between ${typeof left} and ${typeof right}.`,
              expr.line,
              null,
              'TypeError'
            );
          case '&':
            return formatForOutput(left) + formatForOutput(right);
          case '-':
            this._assertNumbers(left, right, '-', expr.line);
            return left - right;
          case '*':
            this._assertNumbers(left, right, '*', expr.line);
            return left * right;
          case '/':
            this._assertNumbers(left, right, '/', expr.line);
            if (right === 0) {
              throw new PseudocodeError(`DivisionByZero: Cannot divide by 0.`, expr.line, null, 'DivisionByZero');
            }
            return left / right;
          case '^':
            this._assertNumbers(left, right, '^', expr.line);
            return Math.pow(left, right);
          case 'DIV':
            this._assertNumbers(left, right, 'DIV', expr.line);
            if (right === 0) {
              throw new PseudocodeError(`DivisionByZero: Cannot DIV by 0.`, expr.line, null, 'DivisionByZero');
            }
            return Math.trunc(left / right);
          case 'MOD':
            this._assertNumbers(left, right, 'MOD', expr.line);
            if (right === 0) {
              throw new PseudocodeError(`DivisionByZero: Cannot MOD by 0.`, expr.line, null, 'DivisionByZero');
            }
            return left % right;
          case '=':
            return left === right;
          case '<>':
            return left !== right;
          case '<':
            return left < right;
          case '<=':
            return left <= right;
          case '>':
            return left > right;
          case '>=':
            return left >= right;
          default:
            throw new PseudocodeError(`Unknown operator '${expr.operator}'.`, expr.line, null, 'RuntimeError');
        }
      }

      case 'BuiltinCall': {
        const args = [];
        for (const a of expr.args) {
          args.push(yield* this._evalExpr(a));
        }
        return this._evalBuiltin(expr.name, args, expr.line);
      }

      case 'FuncCall': {
        const fn = this.functions.get(expr.name.toLowerCase());
        if (!fn) {
          if (this.procedures.has(expr.name.toLowerCase())) {
            throw new PseudocodeError(
              `RuntimeError: '${expr.name}' is a PROCEDURE, not a FUNCTION, so it cannot be used in an expression. Use 'CALL ${expr.name}(...)'.`,
              expr.line,
              null,
              'RuntimeError'
            );
          }
          throw new PseudocodeError(
            `RuntimeError: Function '${expr.name}' is not defined.`,
            expr.line,
            null,
            'RuntimeError'
          );
        }
        return yield* this._invokeSubroutine(fn, expr.args, expr.line, true);
      }

      default:
        throw new PseudocodeError(`Unsupported expression '${expr.type}'.`, expr.line, null, 'RuntimeError');
    }
  }

  _assertNumbers(a, b, op, line) {
    if (typeof a !== 'number' || typeof b !== 'number') {
      throw new PseudocodeError(
        `TypeError: Operator '${op}' requires numeric operands.`,
        line,
        null,
        'TypeError'
      );
    }
  }

  _evalBuiltin(name, args, line) {
    switch (name) {
      case 'LENGTH': {
        if (args.length !== 1 || typeof args[0] !== 'string') {
          throw new PseudocodeError(`LENGTH(String) expects 1 STRING argument.`, line, null, 'TypeError');
        }
        return args[0].length;
      }
      case 'UCASE': {
        if (args.length !== 1 || typeof args[0] !== 'string') {
          throw new PseudocodeError(`UCASE(String) expects 1 STRING or CHAR argument.`, line, null, 'TypeError');
        }
        return args[0].toUpperCase();
      }
      case 'LCASE': {
        if (args.length !== 1 || typeof args[0] !== 'string') {
          throw new PseudocodeError(`LCASE(String) expects 1 STRING or CHAR argument.`, line, null, 'TypeError');
        }
        return args[0].toLowerCase();
      }
      case 'SUBSTRING': {
        if (args.length !== 3) {
          throw new PseudocodeError(
            `SUBSTRING(String, Start, Length) expects exactly 3 arguments.`,
            line,
            null,
            'TypeError'
          );
        }
        const [str, start, length] = args;
        if (typeof str !== 'string' || !Number.isInteger(start) || !Number.isInteger(length)) {
          throw new PseudocodeError(
            `SUBSTRING(String, Start, Length) requires (STRING, INTEGER, INTEGER).`,
            line,
            null,
            'TypeError'
          );
        }
        if (start < 1) {
          throw new PseudocodeError(
            `IndexOutOfBounds: SUBSTRING start position is ${start}, but Cambridge 0478 SUBSTRING uses 1-based indexing (first character is position 1).`,
            line,
            null,
            'IndexOutOfBounds'
          );
        }
        if (length < 0) {
          throw new PseudocodeError(
            `RuntimeError: SUBSTRING length cannot be negative (${length}).`,
            line,
            null,
            'RuntimeError'
          );
        }
        return str.slice(start - 1, start - 1 + length);
      }
      case 'ROUND': {
        if (args.length !== 2 || typeof args[0] !== 'number' || !Number.isInteger(args[1])) {
          throw new PseudocodeError(
            `ROUND(Real, Places) requires (REAL/INTEGER, INTEGER).`,
            line,
            null,
            'TypeError'
          );
        }
        const factor = Math.pow(10, args[1]);
        const rounded = Math.round((args[0] + Number.EPSILON) * factor) / factor;
        return args[1] === 0 ? Math.trunc(rounded) : rounded;
      }
      case 'RANDOM': {
        if (args.length !== 0) {
          throw new PseudocodeError(`RANDOM() takes no arguments.`, line, null, 'TypeError');
        }
        return this.randomFn();
      }
      case 'EOF': {
        if (args.length !== 1 || typeof args[0] !== 'string') {
          throw new PseudocodeError(`EOF(Filename) expects 1 STRING argument.`, line, null, 'TypeError');
        }
        const fname = args[0];
        const handle = this.openFiles.get(fname);
        if (!handle || handle.mode !== 'READ') {
          throw new PseudocodeError(
            `RuntimeError: File "${fname}" is not open FOR READ.`,
            line,
            null,
            'RuntimeError'
          );
        }
        const lines = this.virtualFS.get(fname) || [];
        return handle.cursor >= lines.length;
      }
      default:
        throw new PseudocodeError(`Unknown library routine '${name}'.`, line, null, 'RuntimeError');
    }
  }

  /**
   * Advances execution by one AST statement (or resumes from INPUT).
   * Returns { event, status, currentLine, outputs, variables, trace, traceColumns, error }
   */
  step(inputValue = undefined) {
    if (this.status === 'finished' || this.status === 'error') {
      return this.getState(null);
    }

    try {
      let result;
      if (this.status === 'waiting_input') {
        this.status = 'running';
        this.pendingInput = null;
        result = this._gen.next(inputValue);
      } else {
        this.status = 'running';
        result = this._gen.next();
      }

      // Skip past OUTPUT events so a single Step() executes one full statement
      while (!result.done && result.value.type === 'OUTPUT') {
        result = this._gen.next();
      }

      if (result.done) {
        this.status = 'finished';
        this.currentLine = null;
        return this.getState({ type: 'DONE' });
      }

      if (result.value.type === 'INPUT_REQUEST') {
        this.status = 'waiting_input';
        this.pendingInput = result.value;
        this.currentLine = result.value.line;
        return this.getState(result.value);
      }

      // STEP event
      this.currentLine = result.value.line;
      return this.getState(result.value);
    } catch (err) {
      this.status = 'error';
      if (err instanceof PseudocodeError) {
        const mappedLine = this._mapLine(err.line);
        this.error = new PseudocodeError(err.message, mappedLine, err.col, err.kind);
      } else {
        this.error = new PseudocodeError(err.message || String(err), this.currentLine, null, 'RuntimeError');
      }
      return this.getState({ type: 'ERROR', error: this.error });
    }
  }

  /**
   * Runs until program finishes, hits INPUT_REQUEST, or errors.
   */
  runUntilPause(inputValue = undefined) {
    let state;
    if (this.status === 'waiting_input') {
      state = this.step(inputValue);
      if (this.status !== 'running') return state;
    }
    while (this.status === 'ready' || this.status === 'running') {
      state = this.step();
      if (this.status === 'waiting_input' || this.status === 'finished' || this.status === 'error') {
        break;
      }
    }
    return state || this.getState(null);
  }

  getState(event = null) {
    return {
      event,
      status: this.status,
      currentLine: this.currentLine,
      pendingInput: this.pendingInput,
      outputs: [...this.outputs],
      warnings: [...this.warnings],
      variables: this.getVariablesSnapshot(),
      trace: [...this.trace],
      traceColumns: [...this.traceColumns],
      steps: this.steps,
      error: this.error,
    };
  }
}

/**
 * Synchronous helper for automated test runner: executes code with a queue of predefined inputs.
 */
export function runWithInputs(source, inputs = [], options = {}) {
  let session;
  try {
    session = new InterpreterSession(source, options);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof PseudocodeError ? err : new PseudocodeError(err.message, null, null, 'SyntaxError'),
      outputs: [],
      trace: [],
      steps: 0,
      ast: null,
    };
  }

  let inputIdx = 0;
  let state = session.runUntilPause();
  while (state.status === 'waiting_input') {
    if (inputIdx >= inputs.length) {
      return {
        ok: false,
        error: new PseudocodeError(
          `RuntimeError: Program requested more INPUT values than the test case provided (expected input for '${state.pendingInput.targetName}').`,
          state.currentLine,
          null,
          'RuntimeError'
        ),
        outputs: state.outputs,
        trace: state.trace,
        steps: state.steps,
        ast: session.ast,
      };
    }
    state = session.runUntilPause(String(inputs[inputIdx++]));
  }

  if (state.status === 'error') {
    return {
      ok: false,
      error: state.error,
      outputs: state.outputs,
      variables: state.variables,
      trace: state.trace,
      steps: state.steps,
      ast: session.ast,
    };
  }

  return {
    ok: true,
    error: null,
    outputs: state.outputs,
    variables: state.variables,
    trace: state.trace,
    steps: state.steps,
    ast: session.ast,
  };
}
