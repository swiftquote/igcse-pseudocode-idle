import assert from 'node:assert/strict';
import { CHALLENGES } from '../data/challenges.js';
import { runChallengeTests } from './testRunner.js';
import { runWithInputs, InterpreterSession } from './interpreter.js';

console.log('=== Verifying all 12 Challenge Reference Solutions ===');
for (const ch of CHALLENGES) {
  const res = runChallengeTests(ch.referenceSolution, ch);
  if (!res.passedAll) {
    console.error(`FAILED Challenge ${ch.number} (${ch.title}):`, JSON.stringify(res, null, 2));
    process.exit(1);
  }
  console.log(`  ✓ Challenge ${ch.number}: ${ch.title} (${res.testResults.length}/4 tests + constraints passed)`);
}

console.log('\n=== Verifying Cambridge 0478/0984 Edge Cases & Strict Rules ===');

// 1. Lowercase keyword error with line number
{
  const r = runWithInputs('DECLARE X : INTEGER\nif X = 0 THEN\nOUTPUT X\nENDIF');
  assert.equal(r.ok, false);
  assert.equal(r.error.line, 2);
  assert.match(r.error.message, /UPPERCASE/i);
  console.log('  ✓ Lowercase keyword caught with line number');
}

// 2. Python/JS traps: print, ==, !=, elif, single = assignment
for (const [label, code, pattern] of [
  ['print()', 'print("hi")', /OUTPUT/],
  ['==', 'DECLARE X : INTEGER\nIF X == 0 THEN\nOUTPUT 1\nENDIF', /single '='/i],
  ['!=', 'DECLARE X : INTEGER\nIF X != 0 THEN\nOUTPUT 1\nENDIF', /<>/],
  ['elif', 'DECLARE X : INTEGER\nIF X = 1 THEN\nOUTPUT 1\nelif X = 2 THEN\nOUTPUT 2\nENDIF', /elif/i],
  ['= assignment', 'DECLARE X : INTEGER\nX = 5', /<-/],
]) {
  const r = runWithInputs(code);
  assert.equal(r.ok, false, `Expected ${label} to fail`);
  assert.match(r.error.message, pattern, `Expected ${label} error message to match ${pattern}`);
  console.log(`  ✓ Foreign syntax '${label}' caught with helpful hint`);
}

// 3. 1-based ARRAY IndexOutOfBounds on index 0
{
  const r = runWithInputs('DECLARE Scores : ARRAY[1:5] OF INTEGER\nScores[0] <- 10');
  assert.equal(r.ok, false);
  assert.equal(r.error.kind, 'IndexOutOfBounds');
  assert.match(r.error.message, /1 to 5/);
  console.log('  ✓ 1-based ARRAY[1:5] throws IndexOutOfBounds on index 0');
}

// 4. 1-based SUBSTRING
{
  const r = runWithInputs('OUTPUT SUBSTRING("Happy Days", 1, 5)');
  assert.equal(r.ok, true);
  assert.deepEqual(r.outputs, ['Happy']);
  const r0 = runWithInputs('OUTPUT SUBSTRING("Happy", 0, 2)');
  assert.equal(r0.ok, false);
  assert.equal(r0.error.kind, 'IndexOutOfBounds');
  console.log('  ✓ 1-based SUBSTRING verified (rejects start=0)');
}

// 5. Operator precedence: NOT > AND > OR, infix & function DIV/MOD
{
  const r = runWithInputs(`
    OUTPUT TRUE OR FALSE AND FALSE
    OUTPUT NOT FALSE AND TRUE
    OUTPUT 10 DIV 3
    OUTPUT 10 MOD 3
    OUTPUT DIV(17, 5)
    OUTPUT MOD(17, 5)
    OUTPUT 2 ^ 3 ^ 2
  `);
  assert.equal(r.ok, true, r.error?.message);
  assert.deepEqual(r.outputs, ['TRUE', 'TRUE', '3', '1', '3', '2', '512']);
  console.log('  ✓ Logical precedence, power right-associativity, infix & function DIV/MOD verified');
}

// 6. BYVAL vs BYREF procedures
{
  const r = runWithInputs(`
    PROCEDURE Bump(BYVAL A : INTEGER, BYREF B : INTEGER)
      A <- A + 10
      B <- B + 10
    ENDPROCEDURE
    DECLARE X : INTEGER
    DECLARE Y : INTEGER
    X <- 5
    Y <- 5
    CALL Bump(X, Y)
    OUTPUT X
    OUTPUT Y
  `);
  assert.equal(r.ok, true, r.error?.message);
  assert.deepEqual(r.outputs, ['5', '15']);
  console.log('  ✓ PROCEDURE BYVAL vs BYREF verified');
}

// 7. Infinite loop guard (10,000 steps)
{
  const r = runWithInputs('DECLARE X : INTEGER\nX <- 1\nWHILE X > 0 DO\nX <- X + 1\nENDWHILE');
  assert.equal(r.ok, false);
  assert.equal(r.error.kind, 'InfiniteLoopError');
  console.log('  ✓ Infinite loop 10,000-step guard verified');
}

// 8. Step-by-step interactive debugger + INPUT pause + Trace table
{
  const session = new InterpreterSession('DECLARE N : INTEGER\nINPUT N\nN <- N * 2\nOUTPUT N');
  let st = session.step(); // line 1: DECLARE
  assert.equal(st.currentLine, 1);
  st = session.step(); // line 2: INPUT (about to execute)
  assert.equal(st.currentLine, 2);
  st = session.step(); // executes INPUT -> pauses for input
  assert.equal(st.status, 'waiting_input');
  assert.equal(st.pendingInput.targetName, 'N');
  st = session.step('21'); // assigns N=21, advances to line 3
  assert.equal(st.currentLine, 3);
  st = session.runUntilPause();
  assert.equal(st.status, 'finished');
  assert.deepEqual(st.outputs, ['42']);
  assert.ok(st.trace.length >= 3);
  console.log('  ✓ Step-by-step debugger, INPUT pause/resume, and Trace Table verified');
}

// 9. Virtual File Handling (Cambridge p.48)
{
  const r = runWithInputs(`
    DECLARE LineOfText : STRING
    OPENFILE "Test.txt" FOR WRITE
    WRITEFILE "Test.txt", "Hello Cambridge"
    CLOSEFILE "Test.txt"
    OPENFILE "Test.txt" FOR READ
    READFILE "Test.txt", LineOfText
    CLOSEFILE "Test.txt"
    OUTPUT LineOfText
  `);
  assert.equal(r.ok, true, r.error?.message);
  assert.deepEqual(r.outputs, ['Hello Cambridge']);
  console.log('  ✓ Virtual File I/O (OPENFILE/READFILE/WRITEFILE/CLOSEFILE) verified');
}

console.log('\nALL ENGINE TESTS PASSED!');
