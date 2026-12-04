import { tokenize, PseudocodeError } from './lexer.js';
import { parse } from './parser.js';
import { runWithInputs } from './interpreter.js';

/**
 * Deterministic PRNG (Mulberry32) + optional fixed sequence override for testing RANDOM() programs.
 */
export function createDeterministicRandom(seed = 12345, fixedSequence = null) {
  let seqIdx = 0;
  let state = seed >>> 0;
  return () => {
    if (Array.isArray(fixedSequence) && seqIdx < fixedSequence.length) {
      return fixedSequence[seqIdx++];
    }
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function walkAst(node, visitor, parent = null) {
  if (!node || typeof node !== 'object') return;
  visitor(node, parent);
  for (const key of Object.keys(node)) {
    const val = node[key];
    if (Array.isArray(val)) {
      for (const item of val) {
        if (item && typeof item === 'object') walkAst(item, visitor, node);
      }
    } else if (val && typeof val === 'object' && val.type) {
      walkAst(val, visitor, node);
    }
  }
}

/**
 * Extracts AST structural features from the student's code ONLY (excluding setupCode).
 */
export function analyzeStudentAst(studentCode) {
  const comments = [];
  let tokens = [];
  try {
    tokens = tokenize(studentCode, { captureComments: true });
    for (const tok of tokens) {
      if (tok.type === 'COMMENT' && tok.value.replace(/\W/g, '').length >= 3) {
        comments.push({ line: tok.line, text: tok.value });
      }
    }
  } catch (err) {
    return {
      syntaxError: err instanceof PseudocodeError ? err : new PseudocodeError(err.message),
      ast: null,
      comments,
    };
  }

  let ast;
  try {
    ast = parse(studentCode);
  } catch (err) {
    return {
      syntaxError: err instanceof PseudocodeError ? err : new PseudocodeError(err.message),
      ast: null,
      comments,
    };
  }

  const identifiers = new Set(); // lowercase
  const rawUserIdentifiers = new Set(); // original case
  const declaredArrays = new Set();
  const declaredScalars = new Set();
  const proceduresDefined = new Set();
  const functionsDefined = new Set();
  const builtinsUsed = new Set();
  const operatorsUsed = new Set();

  let statementCount = 0;
  let loopCount = 0;
  let nestedLoopCount = 0;
  let conditionalLoopCount = 0;
  let validationLoopCount = 0; // WHILE/REPEAT containing INPUT
  let selectionCount = 0;
  let caseCount = 0;
  let inputCount = 0;
  let outputCount = 0;
  let totallingCount = 0; // X <- X + Y (where Y != 1)
  let countingCount = 0; // X <- X + 1 or X <- X - 1
  let swapPatternCount = 0; // Temp <- A[i] ...
  let array1DUsed = false;
  let array2DUsed = false;

  const isLoopNode = (n) => n && (n.type === 'For' || n.type === 'While' || n.type === 'Repeat');

  const checkSubtreeHas = (root, pred) => {
    let found = false;
    walkAst(root, (n) => {
      if (pred(n)) found = true;
    });
    return found;
  };

  walkAst(ast, (node) => {
    if (
      [
        'Declare',
        'DeclareArray',
        'Constant',
        'Assign',
        'Input',
        'Output',
        'If',
        'Case',
        'For',
        'While',
        'Repeat',
        'CallStmt',
        'Return',
      ].includes(node.type)
    ) {
      statementCount++;
    }

    if (node.type === 'Declare') {
      for (const name of node.names) {
        identifiers.add(name.toLowerCase());
        rawUserIdentifiers.add(name);
        declaredScalars.add(name.toLowerCase());
      }
    }
    if (node.type === 'DeclareArray') {
      for (const name of node.names) {
        identifiers.add(name.toLowerCase());
        rawUserIdentifiers.add(name);
        declaredArrays.add(name.toLowerCase());
      }
      if (node.dimensions.length === 1) array1DUsed = true;
      if (node.dimensions.length >= 2) array2DUsed = true;
    }
    if (node.type === 'Constant') {
      identifiers.add(node.name.toLowerCase());
      rawUserIdentifiers.add(node.name);
    }
    if (node.type === 'Identifier') {
      identifiers.add(node.name.toLowerCase());
      rawUserIdentifiers.add(node.name);
    }
    if (node.type === 'ArrayAccess') {
      identifiers.add(node.name.toLowerCase());
      rawUserIdentifiers.add(node.name);
      if (node.indices.length === 1) array1DUsed = true;
      if (node.indices.length >= 2) array2DUsed = true;
    }
    if (node.type === 'ProcedureDecl') {
      proceduresDefined.add(node.name.toLowerCase());
      identifiers.add(node.name.toLowerCase());
      rawUserIdentifiers.add(node.name);
    }
    if (node.type === 'FunctionDecl') {
      functionsDefined.add(node.name.toLowerCase());
      identifiers.add(node.name.toLowerCase());
      rawUserIdentifiers.add(node.name);
    }
    if (node.type === 'For') {
      identifiers.add(node.iterator.toLowerCase());
      rawUserIdentifiers.add(node.iterator);
    }
    if (node.type === 'BuiltinCall') {
      builtinsUsed.add(node.name);
    }
    if (node.type === 'BinaryExpr') {
      operatorsUsed.add(node.operator);
    }

    if (isLoopNode(node)) {
      loopCount++;
      if (node.type === 'While' || node.type === 'Repeat') {
        conditionalLoopCount++;
        if (checkSubtreeHas({ type: 'Block', body: node.body }, (sub) => sub.type === 'Input')) {
          validationLoopCount++;
        }
      }
      const bodyWrap = { type: 'Block', body: node.body };
      if (checkSubtreeHas(bodyWrap, (sub) => sub !== bodyWrap && isLoopNode(sub))) {
        nestedLoopCount++;
      }
      // Detect bubble sort pattern: loop containing comparison of adjacent indexed elements + assignment
      if (
        checkSubtreeHas(
          bodyWrap,
          (sub) =>
            sub.type === 'If' &&
            checkSubtreeHas(sub.condition, (c) => c.type === 'ArrayAccess') &&
            checkSubtreeHas({ type: 'Block', body: sub.consequent }, (a) => a.type === 'Assign')
        )
      ) {
        swapPatternCount++;
      }
    }

    if (node.type === 'If') selectionCount++;
    if (node.type === 'Case') {
      selectionCount++;
      caseCount++;
    }
    if (node.type === 'Input') inputCount++;
    if (node.type === 'Output') outputCount++;

    // Detect counting vs totalling: X <- X + 1 vs X <- X + Expr
    if (node.type === 'Assign' && node.value.type === 'BinaryExpr' && (node.value.operator === '+' || node.value.operator === '-')) {
      const targetName = node.target.name.toLowerCase();
      const leftMatches =
        (node.value.left.type === 'Identifier' && node.value.left.name.toLowerCase() === targetName) ||
        (node.value.left.type === 'ArrayAccess' && node.value.left.name.toLowerCase() === targetName);
      if (leftMatches) {
        if (node.value.right.type === 'Literal' && (node.value.right.value === 1 || node.value.right.value === -1)) {
          countingCount++;
        } else {
          totallingCount++;
        }
      }
    }
  });

  return {
    syntaxError: null,
    ast,
    comments,
    statementCount,
    identifiers,
    rawUserIdentifiers: Array.from(rawUserIdentifiers),
    declaredArrays,
    declaredScalars,
    proceduresDefined,
    functionsDefined,
    builtinsUsed,
    operatorsUsed,
    loopCount,
    nestedLoopCount,
    conditionalLoopCount,
    validationLoopCount,
    selectionCount,
    caseCount,
    inputCount,
    outputCount,
    totallingCount,
    countingCount,
    swapPatternCount,
    array1DUsed,
    array2DUsed,
  };
}

function checkTechniqueTag(tag, features) {
  switch (tag) {
    case 'input':
      return features.inputCount > 0;
    case 'output':
      return features.outputCount > 0;
    case 'iteration':
      return features.loopCount > 0;
    case 'nestedIteration':
      return features.nestedLoopCount > 0;
    case 'validation':
      return features.validationLoopCount > 0 || (features.conditionalLoopCount > 0 && features.selectionCount > 0);
    case 'selection':
      return features.selectionCount > 0;
    case 'caseOf':
      return features.caseCount > 0;
    case 'totalling':
      return features.totallingCount > 0;
    case 'counting':
      return features.countingCount > 0;
    case 'minMax':
      return (
        features.selectionCount > 0 &&
        (features.operatorsUsed.has('>') ||
          features.operatorsUsed.has('<') ||
          features.operatorsUsed.has('>=') ||
          features.operatorsUsed.has('<='))
      );
    case 'sorting':
      return features.nestedLoopCount > 0 && features.swapPatternCount > 0;
    case 'rounding':
      return features.builtinsUsed.has('ROUND');
    case 'random':
      return features.builtinsUsed.has('RANDOM');
    case 'divMod':
      return features.operatorsUsed.has('DIV') || features.operatorsUsed.has('MOD');
    case 'stringLength':
      return features.builtinsUsed.has('LENGTH');
    case 'procedures':
      return features.proceduresDefined.size > 0 || features.functionsDefined.size > 0;
    case 'declarations':
      return features.declaredArrays.size > 0 && features.declaredScalars.size > 0;
    case 'array1D':
      return features.array1DUsed;
    case 'array2D':
      return features.array2DUsed;
    default:
      return true;
  }
}

function extractNumbers(text) {
  const matches = text.match(/-?\d+(?:\.\d+)?/g);
  if (!matches) return [];
  return matches.map((m) => parseFloat(m)).filter((n) => !Number.isNaN(n));
}

function evaluateSingleScenario(fullSource, scenario, options) {
  const randomFn = createDeterministicRandom(scenario.seed ?? 20260478, scenario.randomSequence ?? null);
  const res = runWithInputs(fullSource, scenario.inputs || [], {
    ...options,
    randomFn,
    maxSteps: 60000,
  });

  if (!res.ok) {
    return {
      name: scenario.name,
      category: scenario.category,
      inputs: scenario.inputs || [],
      passed: false,
      outputs: res.outputs,
      error: res.error
        ? `${res.error.line ? `Line ${res.error.line}: ` : ''}${res.error.message}`
        : 'Execution failed',
      matchedValues: [],
      missingValues: (scenario.expectedValues || []).map(String),
      forbiddenTriggered: [],
      validates: scenario.validates || ['R1', 'R2', 'R3'],
    };
  }

  const joinedText = res.outputs.join('\n');
  const lowerJoined = joinedText.toLowerCase();
  const numbersInOutput = extractNumbers(joinedText);
  const usedNumberIndices = new Set();
  const tolerance = scenario.tolerance ?? 0.05;

  const matchedValues = [];
  const missingValues = [];

  for (const exp of scenario.expectedValues || []) {
    if (typeof exp === 'number') {
      let foundIdx = -1;
      for (let i = 0; i < numbersInOutput.length; i++) {
        if (!usedNumberIndices.has(i) && Math.abs(numbersInOutput[i] - exp) <= tolerance) {
          foundIdx = i;
          break;
        }
      }
      // Fallback: allow reuse if exact value appears anywhere (e.g. when max and avg happen to match)
      if (foundIdx === -1) {
        foundIdx = numbersInOutput.findIndex((n) => Math.abs(n - exp) <= tolerance);
      }
      if (foundIdx !== -1) {
        usedNumberIndices.add(foundIdx);
        matchedValues.push(String(exp));
      } else {
        missingValues.push(String(exp));
      }
    } else {
      const needle = String(exp).toLowerCase();
      if (lowerJoined.includes(needle)) {
        matchedValues.push(String(exp));
      } else {
        missingValues.push(String(exp));
      }
    }
  }

  const forbiddenTriggered = [];
  for (const forb of scenario.forbiddenOutputs || []) {
    const fStr = String(forb).toLowerCase();
    if (typeof forb === 'number') {
      if (numbersInOutput.some((n) => Math.abs(n - forb) <= 0.001)) {
        forbiddenTriggered.push(String(forb));
      }
    } else if (lowerJoined.includes(fStr)) {
      forbiddenTriggered.push(String(forb));
    }
  }

  // Optional state assertions on final variables/arrays
  let statePassed = true;
  const stateErrors = [];
  if (Array.isArray(scenario.stateChecks)) {
    for (const check of scenario.stateChecks) {
      const foundVar = res.variables.find((v) => v.name.toLowerCase() === check.varName.toLowerCase());
      if (!foundVar) {
        statePassed = false;
        stateErrors.push(`Missing data structure '${check.varName}'`);
        continue;
      }
      if (check.nonEmptyArray && foundVar.value?.kind === 'array') {
        const nonDefault = Array.from(foundVar.value.data.values()).filter(
          (v) => v !== '' && v !== 0 && v !== false
        );
        if (nonDefault.length < (check.minPopulated ?? 1)) {
          statePassed = false;
          stateErrors.push(`Array '${check.varName}' did not store expected data`);
        }
      }
    }
  }

  const passed =
    missingValues.length === 0 &&
    forbiddenTriggered.length === 0 &&
    statePassed &&
    res.outputs.length > 0;

  return {
    name: scenario.name,
    category: scenario.category,
    inputs: scenario.inputs || [],
    passed,
    outputs: res.outputs,
    error: stateErrors.length > 0 ? stateErrors.join('; ') : null,
    matchedValues,
    missingValues,
    forbiddenTriggered,
    validates: scenario.validates || ['R1', 'R2', 'R3'],
  };
}

const SOLUTION_MARKER = '// --- Write Your Solution Below ---';

function splitPresetAndSolution(source) {
  const raw = source || '';
  const markerIdx = raw.indexOf(SOLUTION_MARKER);
  if (markerIdx === -1) {
    return { hasMarker: false, presetPart: '', solutionPart: raw };
  }
  const afterMarkerStart = markerIdx + SOLUTION_MARKER.length;
  return {
    hasMarker: true,
    presetPart: raw.slice(0, markerIdx).trimEnd(),
    solutionPart: raw.slice(afterMarkerStart).replace(/^\r?\n/, ''),
  };
}

/**
 * Full Two-Layer Hybrid Cambridge 0478 / 0984 15-Marker Evaluator:
 * - Layer A: Behavioral Output & State Checker across 3 test scenarios
 * - Layer B: AST Structural & Official Cambridge Band Grader (AO2: 0-9, AO3: 0-6, Total: 0-15)
 */
export function evaluateFifteenMarker(studentCode, question) {
  const trimmedCode = (studentCode || '').trim();
  const starterTrimmed = (question.starterCode || '').trim();

  // First validate syntax of the full editor code so line numbers match the editor 1:1
  const fullAstCheck = analyzeStudentAst(studentCode);
  if (fullAstCheck.syntaxError) {
    return {
      syntaxError: fullAstCheck.syntaxError,
      ao2: 0,
      ao3: 0,
      totalMarks: 0,
      ao2Band: 'Band 0 (Syntax Error)',
      ao3Band: 'Band 0 (Syntax Error)',
      requirementBadges: { R1: 'CROSS', R2: 'CROSS', R3: 'CROSS' },
      scenarioResults: [],
      feedback: [
        `SyntaxError on Line ${fullAstCheck.syntaxError.line || '?'}: ${fullAstCheck.syntaxError.message}`,
        'Fix the syntax error above so the examiner engine can run your program against all 3 test scenarios.',
      ],
      passedAllScenarios: false,
    };
  }

  // Analyze the student's own solution section (below the Pre-set Exam Data block) for Layer B
  const { solutionPart } = splitPresetAndSolution(studentCode);
  const astAnalysis = analyzeStudentAst(solutionPart);

  // Empty or untouched starter template -> 0/15
  if (!trimmedCode || trimmedCode === starterTrimmed || astAnalysis.statementCount === 0) {
    return {
      syntaxError: null,
      ao2: 0,
      ao3: 0,
      totalMarks: 0,
      ao2Band: 'Band 0 (0 marks)',
      ao3Band: 'Band 0 (0 marks)',
      requirementBadges: { R1: 'CROSS', R2: 'CROSS', R3: 'CROSS' },
      scenarioResults: [],
      feedback: [
        'Write your Cambridge 0478 pseudocode solution covering R1, R2, and R3 before submitting for grading.',
      ],
      passedAllScenarios: false,
    };
  }

  // Layer A: Execute full editor code directly (no double-prepending); swap pre-set block only for setupOverride cases
  const scenarioResults = question.testScenarios.map((sc) => {
    if (sc.setupOverride) {
      const overrideSetup = sc.setupOverride.trim();
      const overrideLines = overrideSetup.split('\n').length;
      const overrideSource = `${overrideSetup}\n${solutionPart}`;
      return evaluateSingleScenario(overrideSource, sc, {
        lineOffset: overrideLines,
        allowImplicitDeclare: question.allowImplicitDeclare !== false,
      });
    }
    const legacySetup = (question.setupCode || '').trim();
    const setupLines = legacySetup ? legacySetup.split('\n').length : 0;
    const fullSource = legacySetup ? `${legacySetup}\n${studentCode}` : studentCode;
    return evaluateSingleScenario(fullSource, sc, {
      lineOffset: setupLines,
      allowImplicitDeclare: question.allowImplicitDeclare !== false,
    });
  });

  const passedCount = scenarioResults.filter((s) => s.passed).length;
  const totalScenarios = scenarioResults.length;

  // Check mandatory underlined data structures
  const mandatoryNames = question.mandatoryStructures || [];
  const matchedMandatory = mandatoryNames.filter((m) =>
    astAnalysis.identifiers.has(m.toLowerCase())
  );
  const missingMandatory = mandatoryNames.filter(
    (m) => !astAnalysis.identifiers.has(m.toLowerCase())
  );
  const mandatoryRatio =
    mandatoryNames.length > 0 ? matchedMandatory.length / mandatoryNames.length : 1;

  // Evaluate R1, R2, R3 techniques + behavioral pass status
  const requirementBadges = {};
  const reqScores = {};
  const feedback = [];

  for (const reqKey of ['R1', 'R2', 'R3']) {
    const reqSpec = question.requirements[reqKey];
    const tags = reqSpec?.techniques || [];
    const metTags = tags.filter((t) => checkTechniqueTag(t, astAnalysis));
    const techRatio = tags.length > 0 ? metTags.length / tags.length : 1;

    const relevantScenarios = scenarioResults.filter((s) => s.validates.includes(reqKey));
    const behPassCount = relevantScenarios.filter((s) => s.passed).length;
    const behRatio =
      relevantScenarios.length > 0 ? behPassCount / relevantScenarios.length : passedCount / totalScenarios;

    if (techRatio >= 0.75 && behRatio === 1) {
      requirementBadges[reqKey] = 'SEEN';
      reqScores[reqKey] = 2;
    } else if (techRatio >= 0.4 || behRatio > 0) {
      requirementBadges[reqKey] = 'NE';
      reqScores[reqKey] = 1;
      const missingTagList = tags.filter((t) => !checkTechniqueTag(t, astAnalysis));
      if (missingTagList.length > 0) {
        feedback.push(
          `${reqKey} (NE — Partially Met): Missing or incomplete technique(s): ${missingTagList.join(', ')}.`
        );
      } else {
        feedback.push(
          `${reqKey} (NE — Partially Met): Techniques are present, but behavioral output/validation did not pass all test cases.`
        );
      }
    } else {
      requirementBadges[reqKey] = 'CROSS';
      reqScores[reqKey] = 0;
      feedback.push(
        `${reqKey} (CROSS — Not Met): Implement ${reqSpec?.summary || reqKey} using ${tags.join(', ')}.`
      );
    }
  }

  // Compute AO2 (0–9 marks)
  const dsPoints = Math.round(mandatoryRatio * 3); // 0..3
  const reqPoints = reqScores.R1 + reqScores.R2 + reqScores.R3; // 0..6
  let ao2 = Math.min(9, dsPoints + reqPoints);
  if (astAnalysis.statementCount >= 3 && ao2 === 0) {
    ao2 = 1; // At least 1 mark if creditable attempt uses basic statements
  }

  if (missingMandatory.length > 0) {
    feedback.push(
      `Mandatory Data Structures: Use exact underlined name(s) from the scenario: ${missingMandatory.join(', ')}.`
    );
  } else if (mandatoryNames.length > 0) {
    feedback.unshift(
      `✓ All mandatory underlined data structures used accurately (${matchedMandatory.join(', ')}).`
    );
  }

  // Compute AO3 (0–6 marks): Comments + Meaningful Identifiers + Logical Accuracy
  // Filter out untouched starter comments so students write genuine explanatory comments
  const starterCommentLines = new Set(
    (question.starterCode || '')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('//'))
      .map((l) => l.slice(2).trim())
  );
  const customComments = astAnalysis.comments.filter(
    (c) => !starterCommentLines.has(c.text)
  );
  // Note: modelSolution has its own full comments (not matching starterCode), while students may keep starter headers + add comments
  const totalComments = astAnalysis.comments.length;
  const effectiveComments =
    customComments.length >= 3 ? customComments.length : customComments.length + Math.min(1, totalComments);

  // Meaningful identifiers check (>= 3 chars vs 1-2 char cryptic names)
  const userIds = astAnalysis.rawUserIdentifiers;
  const meaningfulIds = userIds.filter((id) => id.length >= 3);
  const idRatio = userIds.length > 0 ? meaningfulIds.length / userIds.length : 1;

  let ao3 = 0;
  const seenCount = Object.values(requirementBadges).filter((b) => b === 'SEEN').length;
  const behaviorRatio = totalScenarios > 0 ? passedCount / totalScenarios : 0;

  // Accuracy contribution (0..3) + Maintainability (comments + identifiers, 0..3)
  const accuracyPts =
    behaviorRatio === 1 && seenCount === 3
      ? 3
      : behaviorRatio >= 0.66 || seenCount >= 2
      ? 2
      : behaviorRatio > 0 || seenCount >= 1 || astAnalysis.statementCount >= 5
      ? 1
      : 0;

  const commentPts = effectiveComments >= 3 ? 2 : effectiveComments >= 1 ? 1 : 0;
  const identPts = idRatio >= 0.65 ? 1 : 0;

  ao3 = Math.min(6, accuracyPts + commentPts + identPts);

  // Official Cambridge AO3 caps:
  // "Program seen without relevant comments" -> Band 1–2 max!
  if (totalComments === 0 && ao3 > 2) {
    ao3 = 2;
    feedback.push(
      'AO3 Cap Applied: Program has zero `//` comments. Add explanatory `//` comments for each section to unlock Band 3–4 and Band 5–6!'
    );
  } else if (effectiveComments < 3 && ao3 > 4) {
    ao3 = 4;
    feedback.push(
      'AO3 Tip: Add fuller `//` comments explaining your logic in each section (R1, R2, R3) to reach 6/6 in AO3.'
    );
  }

  if (idRatio < 0.65) {
    feedback.push(
      'Identifier Tip: Use descriptive PascalCase variable names (e.g., `TotalPoints`, `RowIndex`) rather than single-letter names.'
    );
  }

  if (passedCount === totalScenarios && seenCount === 3 && ao2 === 9 && ao3 === 6) {
    feedback.unshift(
      '★ Exemplary 15/15 Cambridge Paper 2 response! All behavioral test cases, R1–R3 techniques, mandatory data structures, comments, and identifier conventions met.'
    );
  }

  const ao2Band =
    ao2 >= 7
      ? 'Band 3 (7–9 marks: Strong)'
      : ao2 >= 4
      ? 'Band 2 (4–6 marks: Moderate)'
      : ao2 >= 1
      ? 'Band 1 (1–3 marks: Basic)'
      : 'Band 0 (0 marks)';

  const ao3Band =
    ao3 >= 5
      ? 'Band 3 (5–6 marks: High Quality)'
      : ao3 >= 3
      ? 'Band 2 (3–4 marks: Competent)'
      : ao3 >= 1
      ? 'Band 1 (1–2 marks: Limited)'
      : 'Band 0 (0 marks)';

  return {
    syntaxError: null,
    ao2,
    ao3,
    totalMarks: ao2 + ao3,
    ao2Band,
    ao3Band,
    requirementBadges,
    scenarioResults,
    feedback,
    passedAllScenarios: passedCount === totalScenarios,
    commentCount: totalComments,
    meaningfulIdRatio: Math.round(idRatio * 100),
  };
}
