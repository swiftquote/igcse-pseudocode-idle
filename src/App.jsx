import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CHALLENGES, SCRATCHPAD_DEFAULT_CODE } from './data/challenges.js';
import { FIFTEEN_MARKERS } from './data/fifteenMarkers.js';
import { InterpreterSession } from './engine/interpreter.js';
import { runChallengeTests } from './engine/testRunner.js';
import {
  evaluateFifteenMarker,
  createDeterministicRandom,
} from './engine/fifteenMarkerGrader.js';
import { PseudocodeError } from './engine/lexer.js';
import Workspace from './components/Workspace.jsx';
import {
  MAX_FONT,
  MIN_FONT,
  useInterfaceScale,
  useKeyboardViewport,
  useLayoutMode,
} from './components/useViewport.js';
import TopBar from './components/TopBar.jsx';
import CurriculumSidebar from './components/CurriculumSidebar.jsx';
import FifteenMarkerSidebar from './components/FifteenMarkerSidebar.jsx';
import PseudocodeEditor from './components/PseudocodeEditor.jsx';
import ExecutionPanel from './components/ExecutionPanel.jsx';
import TeacherDashboard from './components/TeacherDashboard.jsx';
import LoginModal from './components/LoginModal.jsx';
import { loadActiveUser, clearActiveUser } from './config/teacherAuth.js';
import { ensureTeacherFirebaseAuth, signOutFirebaseAuth } from './config/firebase.js';
import {
  loadProgress,
  saveDraftsAndSelection,
  saveChallengeComplete,
  saveFifteenMarkerScore,
  saveFifteenMarkerTicks,
  deleteStudentRecord,
  resetUserProgress,
  subscribeAllStudents,
} from './services/progressStore.js';

const UI_PREFS_KEY = 'cambridge_0478_ui_prefs_v1';

const EMPTY_SESSION_STATE = {
  status: 'ready',
  currentLine: null,
  pendingInput: null,
  outputs: [],
  variables: [],
  trace: [],
  traceColumns: [],
  steps: 0,
  error: null,
};

function loadUiPrefs() {
  try {
    const raw = localStorage.getItem(UI_PREFS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const uiPrefs = useRef(loadUiPrefs()).current;

  const [currentUser, setCurrentUser] = useState(() => loadActiveUser());
  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const isTeacher = currentUser?.role === 'teacher';

  const [workspace, setWorkspace] = useState('core'); // 'core' | 'fifteen' | 'leaderboard' | 'dashboard'
  const [completedIds, setCompletedIds] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [fifteenDrafts, setFifteenDrafts] = useState({});
  const [fifteenScores, setFifteenScores] = useState({});
  const [fifteenTicks, setFifteenTicks] = useState({});
  const [storeStudents, setStoreStudents] = useState([]);
  const [importedStudents, setImportedStudents] = useState(
    () => uiPrefs?.importedStudents ?? []
  );
  const [scratchpadCode, setScratchpadCode] = useState(SCRATCHPAD_DEFAULT_CODE);
  const [activeChallengeId, setActiveChallengeId] = useState(CHALLENGES[0].id);
  const [activeFifteenId, setActiveFifteenId] = useState(FIFTEEN_MARKERS[0].id);
  const [mode, setMode] = useState('challenge'); // 'challenge' | 'scratchpad'
  const [fontSize, setFontSize] = useState(() => Math.max(MIN_FONT, uiPrefs?.fontSize ?? 14));
  const [examMode, setExamMode] = useState(() => uiPrefs?.examMode ?? false);
  const [unlockAll, setUnlockAll] = useState(() => uiPrefs?.unlockAll ?? false);

  const progressReadyForRef = useRef(null);

  const [rightTab, setRightTab] = useState('console'); // 'console' | 'trace'
  const [pane, setPane] = useState('brief'); // 'brief' | 'code' | 'console' (tablet layouts)
  const layout = useLayoutMode();
  useKeyboardViewport();
  useInterfaceScale(fontSize);

  const showConsole = () => {
    setRightTab('console');
    setPane('console');
  };

  const [sessionState, setSessionState] = useState(EMPTY_SESSION_STATE);
  const [testReport, setTestReport] = useState(null);
  const [fifteenReport, setFifteenReport] = useState(null);

  const sessionRef = useRef(null);
  const execModeRef = useRef('run'); // 'run' | 'step'

  const activeChallenge =
    CHALLENGES.find((c) => c.id === activeChallengeId) || CHALLENGES[0];
  const activeChallengeIdx = CHALLENGES.findIndex((c) => c.id === activeChallenge.id);

  const activeFifteen =
    FIFTEEN_MARKERS.find((q) => q.id === activeFifteenId) || FIFTEEN_MARKERS[0];
  const activeFifteenIdx = FIFTEEN_MARKERS.findIndex((q) => q.id === activeFifteen.id);

  const isFifteenWorkspace = workspace === 'fifteen';
  const isScratchpad = mode === 'scratchpad';

  const activeCode = isScratchpad
    ? scratchpadCode
    : isFifteenWorkspace
    ? fifteenDrafts[activeFifteen.id] ?? activeFifteen.starterCode
    : drafts[activeChallenge.id] ?? activeChallenge.starterCode;

  // Hydrate per-user progress when signed-in user changes
  useEffect(() => {
    let cancelled = false;
    const uname = currentUser?.username;
    if (!uname) {
      progressReadyForRef.current = null;
      return () => {
        cancelled = true;
      };
    }

    progressReadyForRef.current = null;
    loadProgress(uname).then((rec) => {
      if (cancelled) return;
      setCompletedIds(rec.completedChallenges ?? []);
      setFifteenScores(rec.fifteenMarkerScores ?? {});
      setDrafts(rec.drafts ?? {});
      setFifteenDrafts(rec.fifteenDrafts ?? {});
      setFifteenTicks(rec.fifteenTicks ?? {});
      setScratchpadCode(rec.scratchpadCode ?? SCRATCHPAD_DEFAULT_CODE);
      setActiveChallengeId(rec.activeChallengeId || CHALLENGES[0].id);
      setActiveFifteenId(rec.activeFifteenId || FIFTEEN_MARKERS[0].id);
      progressReadyForRef.current = uname;
    });

    return () => {
      cancelled = true;
    };
  }, [currentUser?.username]);

  // Enforce strict role guard if a non-teacher ever lands on a teacher-only workspace
  useEffect(() => {
    if (!isTeacher && (workspace === 'leaderboard' || workspace === 'dashboard')) {
      setWorkspace('core');
    }
  }, [isTeacher, workspace]);

  // Subscribe to all student progress records when signed in as Teacher, and sync teacher Firebase Auth
  useEffect(() => {
    if (!isTeacher) {
      signOutFirebaseAuth();
      setStoreStudents([]);
      return undefined;
    }
    ensureTeacherFirebaseAuth();
    return subscribeAllStudents(setStoreStudents);
  }, [isTeacher]);

  // Persist per-user code drafts and active selection
  useEffect(() => {
    const uname = currentUser?.username;
    if (!uname || progressReadyForRef.current !== uname) return;
    saveDraftsAndSelection(uname, {
      drafts,
      fifteenDrafts,
      scratchpadCode,
      activeChallengeId,
      activeFifteenId,
    });
  }, [
    currentUser?.username,
    drafts,
    fifteenDrafts,
    scratchpadCode,
    activeChallengeId,
    activeFifteenId,
  ]);

  // Persist device UI preferences
  useEffect(() => {
    try {
      localStorage.setItem(
        UI_PREFS_KEY,
        JSON.stringify({
          importedStudents,
          fontSize,
          examMode,
          unlockAll,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [importedStudents, fontSize, examMode, unlockAll]);

  const stopSession = useCallback(() => {
    sessionRef.current = null;
    setSessionState(EMPTY_SESSION_STATE);
  }, []);

  const handleLogin = (user) => {
    setCurrentUser(user);
    setShowSwitchModal(false);
    if (user.role !== 'teacher' && (workspace === 'leaderboard' || workspace === 'dashboard')) {
      setWorkspace('core');
    }
    setMode('challenge');
    setTestReport(null);
    setFifteenReport(null);
    stopSession();
  };

  const handleLogout = () => {
    clearActiveUser();
    signOutFirebaseAuth();
    progressReadyForRef.current = null;
    setCurrentUser(null);
    setShowSwitchModal(false);
    setWorkspace('core');
    setMode('challenge');
    setTestReport(null);
    setFifteenReport(null);
    stopSession();
  };

  const handleSelectWorkspace = (nextWs) => {
    if (!isTeacher && (nextWs === 'leaderboard' || nextWs === 'dashboard')) {
      return;
    }
    const toScratchpad = nextWs === 'scratchpad';
    setWorkspace(toScratchpad ? 'core' : nextWs);
    setMode(toScratchpad ? 'scratchpad' : 'challenge');
    setPane(toScratchpad ? 'code' : 'brief');
    setTestReport(null);
    setFifteenReport(null);
    stopSession();
  };

  const handleCodeChange = (nextCode) => {
    if (isScratchpad) {
      setScratchpadCode(nextCode);
    } else if (isFifteenWorkspace) {
      setFifteenDrafts((prev) => ({ ...prev, [activeFifteen.id]: nextCode }));
    } else {
      setDrafts((prev) => ({ ...prev, [activeChallenge.id]: nextCode }));
    }
    if (sessionRef.current || sessionState.error) {
      sessionRef.current = null;
      setSessionState(EMPTY_SESSION_STATE);
    }
  };

  const handleSelectChallenge = (id) => {
    setMode('challenge');
    setActiveChallengeId(id);
    setPane('brief');
    setTestReport(null);
    stopSession();
  };

  const handleSelectFifteen = (id) => {
    setMode('challenge');
    setActiveFifteenId(id);
    setPane('brief');
    setFifteenReport(null);
    stopSession();
  };

  const buildExecutionSourceAndOptions = (code, extraOpts = {}) => {
    if (isFifteenWorkspace && !isScratchpad) {
      return {
        fullSource: code,
        options: {
          lineOffset: 0,
          allowImplicitDeclare: activeFifteen.allowImplicitDeclare !== false,
          maxSteps: 60000,
          ...extraOpts,
        },
      };
    }
    return { fullSource: code, options: { ...extraOpts } };
  };

  const startFreshSession = (code, extraOpts = {}) => {
    try {
      const { fullSource, options } = buildExecutionSourceAndOptions(code, extraOpts);
      const session = new InterpreterSession(fullSource, options);
      sessionRef.current = session;
      return session;
    } catch (err) {
      sessionRef.current = null;
      const pErr =
        err instanceof PseudocodeError
          ? err
          : new PseudocodeError(err.message || String(err), null, null, 'SyntaxError');
      setSessionState({
        ...EMPTY_SESSION_STATE,
        status: 'error',
        error: pErr,
      });
      showConsole();
      return null;
    }
  };

  const handleRun = () => {
    execModeRef.current = 'run';
    const session = startFreshSession(activeCode);
    if (!session) return;
    const state = session.runUntilPause();
    setSessionState(state);
    setPane('console');
    if (state.status === 'waiting_input' || state.status === 'error') {
      showConsole();
    }
  };

  const handleStep = () => {
    execModeRef.current = 'step';
    let session = sessionRef.current;
    if (!session || session.status === 'finished' || session.status === 'error') {
      session = startFreshSession(activeCode);
      if (!session) return;
    }
    const state = session.step();
    setSessionState(state);
    // Beside the editor, show the console; one pane at a time, keep the stepped line in view
    if (layout === 'split') setPane('console');
    if (state.status === 'waiting_input' || state.status === 'error') {
      showConsole();
    }
  };

  const handleContinue = () => {
    const session = sessionRef.current;
    if (!session) return;
    execModeRef.current = 'run';
    const state = session.runUntilPause();
    setSessionState(state);
    setPane('console');
    if (state.status === 'waiting_input' || state.status === 'error') {
      showConsole();
    }
  };

  const handleSubmitInput = (rawValue) => {
    const session = sessionRef.current;
    if (!session || session.status !== 'waiting_input') return;
    const state =
      execModeRef.current === 'step'
        ? session.step(rawValue)
        : session.runUntilPause(rawValue);
    setSessionState(state);
    if (layout === 'single' && state.status === 'running') setPane('code');
  };

  const handleResetCode = () => {
    stopSession();
    setTestReport(null);
    setFifteenReport(null);
    if (isScratchpad) {
      setScratchpadCode(SCRATCHPAD_DEFAULT_CODE);
    } else if (isFifteenWorkspace) {
      setFifteenDrafts((prev) => {
        const next = { ...prev };
        delete next[activeFifteen.id];
        return next;
      });
    } else {
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[activeChallenge.id];
        return next;
      });
    }
  };

  const handleSubmitAndCheck = () => {
    if (isScratchpad || isFifteenWorkspace) return;
    stopSession();
    const report = runChallengeTests(activeCode, activeChallenge);
    setTestReport(report);
    showConsole();

    if (report.syntaxError) {
      setSessionState({
        ...EMPTY_SESSION_STATE,
        status: 'error',
        error: report.syntaxError,
      });
    }

    if (report.passedAll) {
      setCompletedIds((prev) =>
        prev.includes(activeChallenge.id) ? prev : [...prev, activeChallenge.id]
      );
      if (currentUser?.username) {
        saveChallengeComplete(currentUser.username, activeChallenge.id);
      }
    }
  };

  const handleGradeFifteenMarker = () => {
    if (!isFifteenWorkspace || isScratchpad) return;
    stopSession();
    const report = evaluateFifteenMarker(activeCode, activeFifteen);
    setFifteenReport(report);
    showConsole();

    if (report.syntaxError) {
      setSessionState({
        ...EMPTY_SESSION_STATE,
        status: 'error',
        error: report.syntaxError,
      });
      return;
    }

    const scoreRecord = {
      ao2: report.ao2,
      ao3: report.ao3,
      totalMarks: report.totalMarks,
      requirementBadges: report.requirementBadges,
      passedAllScenarios: report.passedAllScenarios,
      updatedAt: new Date().toISOString(),
    };

    // Persist student's best mark (or latest equal/higher mark) for Teacher Dashboard & Leaderboard
    setFifteenScores((prev) => {
      const existing = prev[activeFifteen.id];
      if (!existing || report.totalMarks >= existing.totalMarks) {
        return {
          ...prev,
          [activeFifteen.id]: scoreRecord,
        };
      }
      return prev;
    });

    if (currentUser?.username) {
      saveFifteenMarkerScore(currentUser.username, activeFifteen.id, scoreRecord);
    }
  };

  const handleRunSampleScenario = () => {
    if (!isFifteenWorkspace || isScratchpad) return;
    const sample = activeFifteen.testScenarios?.[0];
    if (!sample) return;
    const randomFn = createDeterministicRandom(
      sample.seed ?? 20260478,
      sample.randomSequence ?? null
    );
    const session = startFreshSession(activeCode, { randomFn });
    if (!session) return;

    let idx = 0;
    let state = session.runUntilPause();
    while (state.status === 'waiting_input' && idx < (sample.inputs?.length ?? 0)) {
      state = session.runUntilPause(String(sample.inputs[idx++]));
    }
    setSessionState(state);
    showConsole();
  };

  const handleGoNext = () => {
    if (isFifteenWorkspace) {
      if (activeFifteenIdx < FIFTEEN_MARKERS.length - 1) {
        handleSelectFifteen(FIFTEEN_MARKERS[activeFifteenIdx + 1].id);
      }
    } else if (activeChallengeIdx < CHALLENGES.length - 1) {
      handleSelectChallenge(CHALLENGES[activeChallengeIdx + 1].id);
    }
  };

  const handleExportProgress = () => {
    const activeName = currentUser?.username || 'student';
    const exportData = {
      platform: 'Cambridge IGCSE 0478/0984 Pseudocode IDLE',
      exportedAt: new Date().toISOString(),
      studentName: activeName,
      completedCount: completedIds.length,
      totalChallenges: CHALLENGES.length,
      completedIds,
      drafts,
      fifteenScores,
      fifteenDrafts,
      scratchpadCode,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = activeName.replace(/[^a-z0-9-_.]/gi, '_');
    a.href = url;
    a.download = `igcse-0478-${safeName}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tickedRequirements = fifteenTicks[activeFifteen.id] ?? [];

  const handleToggleRequirement = (index) => {
    const ticked = tickedRequirements.includes(index)
      ? tickedRequirements.filter((i) => i !== index)
      : [...tickedRequirements, index];
    setFifteenTicks((prev) => ({ ...prev, [activeFifteen.id]: ticked }));
    if (currentUser?.username) {
      saveFifteenMarkerTicks(currentUser.username, activeFifteen.id, ticked);
    }
  };

  const handleResetProgress = () => {
    if (currentUser?.username) {
      resetUserProgress(currentUser.username);
    }
    setCompletedIds([]);
    setDrafts({});
    setFifteenDrafts({});
    setFifteenScores({});
    setFifteenTicks({});
    if (isTeacher) {
      setImportedStudents([]);
    }
    setScratchpadCode(SCRATCHPAD_DEFAULT_CODE);
    setActiveChallengeId(CHALLENGES[0].id);
    setActiveFifteenId(FIFTEEN_MARKERS[0].id);
    setMode('challenge');
    setTestReport(null);
    setFifteenReport(null);
    stopSession();
  };

  const completedFifteenCount = FIFTEEN_MARKERS.filter((q) => {
    const rec = fifteenScores[q.id];
    return rec && (rec.passedAllScenarios || rec.totalMarks >= 12);
  }).length;

  const isRunning = sessionState.status === 'running';
  const isWaitingInput = sessionState.status === 'waiting_input';
  const errorLine = sessionState.error?.line ?? null;
  const activeLine =
    isRunning || isWaitingInput ? sessionState.currentLine : null;

  const activeEditorTitle = isScratchpad
    ? 'Scratchpad'
    : isFifteenWorkspace
    ? `${activeFifteen.number}. ${activeFifteen.title}`
    : `${activeChallenge.number}. ${activeChallenge.title}`;

  const hasNextItem = isFifteenWorkspace
    ? activeFifteenIdx < FIFTEEN_MARKERS.length - 1
    : activeChallengeIdx < CHALLENGES.length - 1;

  const mergedClassStudents = (() => {
    const seen = new Set();
    const out = [];
    for (const s of [...storeStudents, ...importedStudents]) {
      const key = String(s.studentName || '').toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(s);
    }
    return out;
  })();

  return (
    <div className="app-shell flex h-[100dvh] flex-col overflow-hidden bg-canvas text-fg">
      <TopBar
        workspace={isScratchpad ? 'scratchpad' : workspace}
        onSelectWorkspace={handleSelectWorkspace}
        currentUser={currentUser}
        onSwitchUser={() => setShowSwitchModal(true)}
        onLogout={handleLogout}
        fontSize={fontSize}
        minFont={MIN_FONT}
        maxFont={MAX_FONT}
        onDecreaseFont={() => setFontSize((f) => Math.max(MIN_FONT, f - 2))}
        onIncreaseFont={() => setFontSize((f) => Math.min(MAX_FONT, f + 2))}
        examMode={examMode}
        onToggleExamMode={() => setExamMode((e) => !e)}
        onExportProgress={handleExportProgress}
        onResetProgress={handleResetProgress}
        completedCoreCount={completedIds.length}
        totalCoreCount={CHALLENGES.length}
        completedFifteenCount={completedFifteenCount}
        totalFifteenCount={FIFTEEN_MARKERS.length}
      />

      {isTeacher && (workspace === 'dashboard' || workspace === 'leaderboard') ? (
        <TeacherDashboard
          view={workspace}
          fifteenMarkers={FIFTEEN_MARKERS}
          challenges={CHALLENGES}
          totalCoreChallenges={CHALLENGES.length}
          currentStudent={{
            id: 'local-teacher',
            studentName: currentUser.username,
            completedCoreCount: completedIds.length,
            completedChallenges: completedIds,
            drafts,
            fifteenScores,
          }}
          importedStudents={mergedClassStudents}
          onImportStudents={(list) => setImportedStudents((prev) => [...prev, ...list])}
          onClearImported={() => setImportedStudents([])}
          onDeleteStudent={async (username) => {
            await deleteStudentRecord(username);
            const target = String(username || '').toLowerCase();
            setImportedStudents((prev) =>
              prev.filter((s) => String(s.studentName || '').toLowerCase() !== target)
            );
          }}
          onOpenChallenge={(id) => {
            setWorkspace('core');
            handleSelectChallenge(id);
          }}
          onOpenFifteenMarker={(qId) => {
            setWorkspace('fifteen');
            setMode('challenge');
            setActiveFifteenId(qId);
            setPane('brief');
            setFifteenReport(null);
            stopSession();
          }}
        />
      ) : (
        <Workspace
          layout={layout}
          pane={pane}
          onSelectPane={setPane}
          brief={
            isFifteenWorkspace ? (
              <FifteenMarkerSidebar
                key={layout}
                compact={layout !== 'triple'}
                questions={FIFTEEN_MARKERS}
                activeQuestionId={activeFifteen.id}
                onSelectQuestion={handleSelectFifteen}
                scoresById={fifteenScores}
                examMode={examMode}
                liveReport={fifteenReport}
                tickedRequirements={tickedRequirements}
                onToggleRequirement={handleToggleRequirement}
                onLoadModelSolution={(modelCode) => {
                  handleCodeChange(modelCode);
                  if (layout === 'single') setPane('code');
                }}
              />
            ) : (
              <CurriculumSidebar
                key={layout}
                compact={layout !== 'triple'}
                challenges={CHALLENGES}
                activeChallengeId={activeChallenge.id}
                onSelectChallenge={handleSelectChallenge}
                completedIds={completedIds}
                unlockAll={unlockAll}
                onToggleUnlockAll={() => setUnlockAll((u) => !u)}
                isTeacher={isTeacher}
                examMode={examMode}
                constraintResults={testReport?.constraintResults}
                isScratchpad={isScratchpad}
              />
            )
          }
          editor={
            <PseudocodeEditor
              code={activeCode}
              onChange={handleCodeChange}
              fontSize={fontSize}
              activeLine={activeLine}
              errorLine={errorLine}
              isRunning={isRunning}
              isWaitingInput={isWaitingInput}
              onRun={handleRun}
              onStep={handleStep}
              onContinue={handleContinue}
              onStop={stopSession}
              onResetCode={handleResetCode}
              onLoadModelSolution={
                isTeacher && !isScratchpad
                  ? () => {
                      const solution = isFifteenWorkspace
                        ? activeFifteen.modelSolution
                        : activeChallenge.referenceSolution;
                      if (solution) handleCodeChange(solution);
                    }
                  : null
              }
              examMode={examMode}
              title={activeEditorTitle}
              // The desktop console pane already shows its own submit button
              submitLabel={isFifteenWorkspace ? 'Grade /15' : 'Submit'}
              onSubmit={
                layout === 'triple' || isScratchpad
                  ? null
                  : isFifteenWorkspace
                  ? handleGradeFifteenMarker
                  : handleSubmitAndCheck
              }
            />
          }
          console={
            <ExecutionPanel
              activeTab={rightTab}
              onSelectTab={setRightTab}
              fontSize={fontSize}
              sessionState={sessionState}
              onSubmitInput={handleSubmitInput}
              onClearConsole={stopSession}
              isScratchpad={isScratchpad}
              isFifteenMarkerMode={isFifteenWorkspace && !isScratchpad}
              onSubmitAndCheck={handleSubmitAndCheck}
              testReport={testReport}
              fifteenReport={fifteenReport}
              requirements={activeFifteen.requirements}
              onGradeFifteenMarker={handleGradeFifteenMarker}
              onRunSampleScenario={handleRunSampleScenario}
              hasNextChallenge={hasNextItem}
              onGoNextChallenge={handleGoNext}
            />
          }
        />
      )}

      {(!currentUser || showSwitchModal) && (
        <LoginModal
          onLogin={handleLogin}
          onCancel={currentUser ? () => setShowSwitchModal(false) : null}
        />
      )}
    </div>
  );
}
