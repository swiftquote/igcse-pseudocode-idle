import assert from 'node:assert/strict';
import { CHALLENGES } from '../data/challenges.js';
import { FIFTEEN_MARKERS } from '../data/fifteenMarkers.js';
import { runChallengeTests } from './testRunner.js';
import { evaluateFifteenMarker } from './fifteenMarkerGrader.js';
import { runWithInputs, InterpreterSession } from './interpreter.js';

console.log(`=== 1. Verifying all ${CHALLENGES.length} Core Challenge Reference Solutions ===`);
assert.equal(CHALLENGES.length, 25, 'Expected exactly 25 Core Challenges');
for (const ch of CHALLENGES) {
  const res = runChallengeTests(ch.referenceSolution, ch);
  if (!res.passedAll) {
    console.error(`FAILED Challenge ${ch.number} (${ch.title}):`, JSON.stringify(res, null, 2));
    process.exit(1);
  }
  console.log(`  ✓ Challenge ${ch.number}: ${ch.title} (${res.testResults.length}/4 tests + constraints passed)`);
}

console.log('\n=== 2. Verifying all 22 Authentic Past-Paper 15-Markers (66 Test Scenarios + AO2/AO3 Band Grader) ===');
assert.equal(FIFTEEN_MARKERS.length, 22, 'Expected exactly 22 15-marker scenarios');

for (let i = 0; i < FIFTEEN_MARKERS.length; i++) {
  const q = FIFTEEN_MARKERS[i];
  assert.equal(q.number, i + 1, `Sequential numbering mismatch at index ${i}`);
  assert.equal(q.setupCode, '', `Question #${q.number} should have empty setupCode (merged into starterCode)`);
  assert.ok(!q.paperRef.includes('0478/22 May/June 2025 Q10'), 'Excluded Q17 must not be present');
  assert.ok(!q.paperRef.includes('0478/22 Oct/Nov 2025 Q2'), 'Excluded Q20 must not be present');

  const report = evaluateFifteenMarker(q.modelSolution, q);
  if (
    !report.passedAllScenarios ||
    report.ao2 !== 9 ||
    report.ao3 !== 6 ||
    report.totalMarks !== 15 ||
    report.requirementBadges.R1 !== 'SEEN' ||
    report.requirementBadges.R2 !== 'SEEN' ||
    report.requirementBadges.R3 !== 'SEEN'
  ) {
    console.error(`FAILED 15-Marker #${q.number} (${q.paperRef} — ${q.title}):`, JSON.stringify(report, null, 2));
    process.exit(1);
  }
  console.log(
    `  ✓ #${String(q.number).padStart(2, '0')} [${q.paperRef}] ${q.title} -> AO2: ${report.ao2}/9, AO3: ${report.ao3}/6, Total: ${report.totalMarks}/15 (R1:${report.requirementBadges.R1}, R2:${report.requirementBadges.R2}, R3:${report.requirementBadges.R3})`
  );
}

// Verify AO3 comment cap & untouched starter behavior
{
  const q1 = FIFTEEN_MARKERS[0];
  const emptyRep = evaluateFifteenMarker(q1.starterCode, q1);
  assert.equal(emptyRep.totalMarks, 0, 'Starter code must score 0/15');

  const marker = '// --- Write Your Solution Below ---';
  const markerIdx = q1.modelSolution.indexOf(marker);
  const presetHeader = markerIdx !== -1 ? q1.modelSolution.slice(0, markerIdx + marker.length) + '\n' : '';
  const solutionBody = markerIdx !== -1 ? q1.modelSolution.slice(markerIdx + marker.length) : q1.modelSolution;
  const strippedComments =
    presetHeader +
    solutionBody
      .split('\n')
      .filter((l) => !l.trim().startsWith('//'))
      .join('\n');
  const noCommentRep = evaluateFifteenMarker(strippedComments, q1);
  assert.equal(noCommentRep.ao2, 9, 'Uncommented correct solution still earns 9/9 AO2');
  assert.ok(noCommentRep.ao3 <= 2, 'Uncommented solution must be capped at Band 1-2 (<=2) in AO3');
  console.log('  ✓ Starter 0/15 & AO3 no-comment cap (<= 2/6) verified');
}

console.log('\n=== 3. Verifying Cambridge 0478/0984 Edge Cases & Strict Rules ===');

// Lowercase keyword error with line number
{
  const r = runWithInputs('DECLARE X : INTEGER\nif X = 0 THEN\nOUTPUT X\nENDIF');
  assert.equal(r.ok, false);
  assert.equal(r.error.line, 2);
  assert.match(r.error.message, /UPPERCASE/i);
  console.log('  ✓ Lowercase keyword caught with line number');
}

// Multi-target INPUT Won, Drawn, Lost
{
  const r = runWithInputs('DECLARE A, B, C : INTEGER\nINPUT A, B, C\nOUTPUT A + B + C', ['3', '4', '5']);
  assert.equal(r.ok, true, r.error?.message);
  assert.deepEqual(r.outputs, ['12']);
  console.log('  ✓ Multi-variable INPUT A, B, C verified');
}

// 1-based ARRAY IndexOutOfBounds on index 0
{
  const r = runWithInputs('DECLARE Scores : ARRAY[1:5] OF INTEGER\nScores[0] <- 10');
  assert.equal(r.ok, false);
  assert.equal(r.error.kind, 'IndexOutOfBounds');
  console.log('  ✓ 1-based ARRAY[1:5] throws IndexOutOfBounds on index 0');
}

// 1-based SUBSTRING
{
  const r = runWithInputs('OUTPUT SUBSTRING("Happy Days", 1, 5)');
  assert.equal(r.ok, true);
  assert.deepEqual(r.outputs, ['Happy']);
  console.log('  ✓ 1-based SUBSTRING verified');
}

// Step-by-step interactive debugger + INPUT pause + Trace table
{
  const session = new InterpreterSession('DECLARE N : INTEGER\nINPUT N\nN <- N * 2\nOUTPUT N');
  let st = session.step();
  assert.equal(st.currentLine, 1);
  st = session.step();
  assert.equal(st.currentLine, 2);
  st = session.step();
  assert.equal(st.status, 'waiting_input');
  st = session.step('21');
  assert.equal(st.currentLine, 3);
  st = session.runUntilPause();
  assert.equal(st.status, 'finished');
  assert.deepEqual(st.outputs, ['42']);
  console.log('  ✓ Step-by-step debugger, INPUT pause/resume, and Trace Table verified');
}

// Graceful re-declaration of setupCode vs duplicate declaration in student code
{
  const setup = `CONSTANT GroupSize <- 4\nDECLARE PickerName : ARRAY[1:4] OF STRING\nPickerName[1] <- "Ava"`;
  const setupLines = setup.split('\n').length;

  // Student re-declares PickerName once -> passes gracefully and preserves "Ava"
  const studentOnce = `DECLARE PickerName : ARRAY[1:4] OF STRING\nOUTPUT PickerName[1]`;
  const sessionOnce = new InterpreterSession(`${setup}\n${studentOnce}`, { lineOffset: setupLines });
  const stOnce = sessionOnce.runUntilPause();
  assert.equal(stOnce.status, 'finished', stOnce.error?.message);
  assert.deepEqual(stOnce.outputs, ['Ava']);
  assert.equal(stOnce.warnings.length, 1);

  // Student declares same variable twice in own code -> throws RuntimeError
  const studentDup = `DECLARE Counter : INTEGER\nDECLARE Counter : INTEGER`;
  const rDup = runWithInputs(`${setup}\n${studentDup}`, [], { lineOffset: setupLines });
  assert.equal(rDup.ok, false);
  assert.match(rDup.error.message, /already declared/i);

  // Student re-declares setup array twice in own code -> throws RuntimeError
  const studentDupSetup = `DECLARE PickerName : ARRAY[1:4] OF STRING\nDECLARE PickerName : ARRAY[1:4] OF STRING`;
  const rDupSetup = runWithInputs(`${setup}\n${studentDupSetup}`, [], { lineOffset: setupLines });
  assert.equal(rDupSetup.ok, false);
  assert.match(rDupSetup.error.message, /already declared/i);

  console.log('  ✓ Graceful setupCode re-declaration & duplicate-declare error verified');
}

// Built-in EOF(Filename) with OPENFILE / WRITEFILE / READFILE / CLOSEFILE
{
  const fileProg = [
    'DECLARE LineText : STRING',
    'OPENFILE "Students.txt" FOR WRITE',
    'WRITEFILE "Students.txt", "Alice"',
    'WRITEFILE "Students.txt", "Bob"',
    'WRITEFILE "Students.txt", "Charlie"',
    'CLOSEFILE "Students.txt"',
    'OPENFILE "Students.txt" FOR READ',
    'WHILE NOT EOF("Students.txt") DO',
    '  READFILE "Students.txt", LineText',
    '  OUTPUT LineText',
    'ENDWHILE',
    'CLOSEFILE "Students.txt"',
  ].join('\n');
  const rFile = runWithInputs(fileProg);
  assert.equal(rFile.ok, true, rFile.error?.message);
  assert.deepEqual(rFile.outputs, ['Alice', 'Bob', 'Charlie']);

  // EOF on a file not opened FOR READ must throw RuntimeError
  const rNotOpen = runWithInputs('OUTPUT EOF("Missing.txt")');
  assert.equal(rNotOpen.ok, false);
  assert.equal(rNotOpen.error.kind, 'RuntimeError');
  assert.match(rNotOpen.error.message, /not open FOR READ/i);

  console.log('  ✓ Built-in EOF(Filename) file loop & unread-file RuntimeError verified');
}

console.log('\nALL ENGINE & 15-MARKER TESTS PASSED!');
