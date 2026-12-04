import { runWithInputs } from './interpreter.js';

function walkAst(node, visitor) {
  if (!node || typeof node !== 'object') return;
  visitor(node);
  for (const key of Object.keys(node)) {
    const val = node[key];
    if (Array.isArray(val)) {
      for (const item of val) {
        if (item && typeof item === 'object') walkAst(item, visitor);
      }
    } else if (val && typeof val === 'object' && val.type) {
      walkAst(val, visitor);
    }
  }
}

export function checkConstraints(ast, constraints = []) {
  if (!ast) return [];
  const foundTypes = new Set();
  const foundOperators = new Set();
  const foundBuiltins = new Set();
  const foundFunctions = new Set();
  const foundProcedures = new Set();
  const foundArrayDims = new Set();

  walkAst(ast, (node) => {
    foundTypes.add(node.type);
    if (node.type === 'BinaryExpr') foundOperators.add(node.operator);
    if (node.type === 'BuiltinCall') foundBuiltins.add(node.name);
    if (node.type === 'FunctionDecl') foundFunctions.add(node.name.toLowerCase());
    if (node.type === 'ProcedureDecl') foundProcedures.add(node.name.toLowerCase());
    if (node.type === 'DeclareArray') foundArrayDims.add(node.dimensions.length);
  });

  return constraints.map((c) => {
    let met = true;
    switch (c.check) {
      case 'hasNode':
        met = foundTypes.has(c.target);
        break;
      case 'hasOperator':
        met = foundOperators.has(c.target);
        break;
      case 'hasBuiltin':
        met = foundBuiltins.has(c.target);
        break;
      case 'hasFunction':
        met = foundFunctions.has(c.target.toLowerCase());
        break;
      case 'hasProcedure':
        met = foundProcedures.has(c.target.toLowerCase());
        break;
      case 'hasArrayDim':
        met = foundArrayDims.has(c.target);
        break;
      default:
        met = true;
    }
    return { label: c.label, met };
  });
}

function normalizeOutput(lines) {
  return lines.map((l) => String(l).trim()).filter((l) => l.length > 0);
}

function matchOutputs(actualLines, testCase) {
  const normActual = normalizeOutput(actualLines);
  const normExpected = normalizeOutput(testCase.expectedOutput);

  if (testCase.matchMode === 'containsAll') {
    const joined = normActual.join('\n').toLowerCase();
    return normExpected.every((exp) => joined.includes(exp.toLowerCase()));
  }

  if (testCase.matchMode === 'tail') {
    // Compare the last N non-empty lines (tolerant of student prompt messages like "Enter width:")
    if (normActual.length < normExpected.length) return false;
    const tail = normActual.slice(normActual.length - normExpected.length);
    return normExpected.every((exp, i) => tail[i].toLowerCase() === exp.toLowerCase());
  }

  // Default: flexible line-by-line or exact-tail check
  if (normActual.length === normExpected.length) {
    return normExpected.every((exp, i) => normActual[i].toLowerCase() === exp.toLowerCase());
  }
  // If student included prompt lines before INPUT, check if the expected outputs appear in order at the end
  if (normActual.length > normExpected.length) {
    const tail = normActual.slice(normActual.length - normExpected.length);
    if (normExpected.every((exp, i) => tail[i].toLowerCase() === exp.toLowerCase())) {
      return true;
    }
  }
  return false;
}

export function runChallengeTests(source, challenge) {
  const testResults = [];
  let ast = null;
  let syntaxError = null;

  for (const tc of challenge.testCases) {
    const res = runWithInputs(source, tc.inputs);
    if (!ast && res.ast) ast = res.ast;

    if (!res.ok) {
      if (res.error?.kind === 'SyntaxError' && !syntaxError) {
        syntaxError = res.error;
      }
      testResults.push({
        name: tc.name,
        category: tc.category,
        inputs: tc.inputs,
        expected: tc.expectedOutput,
        actual: res.outputs,
        passed: false,
        error: res.error
          ? `${res.error.line ? `Line ${res.error.line}: ` : ''}${res.error.message}`
          : 'Unknown error',
      });
    } else {
      const passed = matchOutputs(res.outputs, tc);
      testResults.push({
        name: tc.name,
        category: tc.category,
        inputs: tc.inputs,
        expected: tc.expectedOutput,
        actual: res.outputs,
        passed,
        error: null,
      });
    }
  }

  const constraintResults = ast ? checkConstraints(ast, challenge.constraints) : [];
  const allConstraintsMet = constraintResults.every((c) => c.met);
  const allTestsPassed = testResults.every((t) => t.passed);

  return {
    passedAll: !syntaxError && allConstraintsMet && allTestsPassed,
    syntaxError,
    constraintResults,
    testResults,
  };
}
