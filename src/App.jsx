import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CHALLENGES, SCRATCHPAD_DEFAULT_CODE } from './data/challenges.js';
import { InterpreterSession } from './engine/interpreter.js';
import { runChallengeTests } from './engine/testRunner.js';
import { PseudocodeError } from './engine/lexer.js';
import TopBar from './components/TopBar.jsx';
import CurriculumSidebar from './components/CurriculumSidebar.jsx';
import PseudocodeEditor from './components/PseudocodeEditor.jsx';
import ExecutionPanel from './components/ExecutionPanel.jsx';

const STORAGE_KEY = 'cambridge_0478_idle_v1';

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

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useRef(loadSavedState()).current;

  const [completedIds, setCompletedIds] = useState(() => saved?.completedIds ?? []);
  const [drafts, setDrafts] = useState(() => saved?.drafts ?? {});
  const [scratchpadCode, setScratchpadCode] = useState(
    () => saved?.scratchpadCode ?? SCRATCHPAD_DEFAULT_CODE
  );
  const [activeChallengeId, setActiveChallengeId] = useState(
    () => saved?.activeChallengeId ?? CHALLENGES[0].id
  );
  const [mode, setMode] = useState('challenge'); // 'challenge' | 'scratchpad'
  const [fontSize, setFontSize] = useState(() => saved?.fontSize ?? 14);
  const [examMode, setExamMode] = useState(() => saved?.examMode ?? false);
  const [unlockAll, setUnlockAll] = useState(() => saved?.unlockAll ?? false);

  const [rightTab, setRightTab] = useState('console'); // 'console' | 'trace'
  const [sessionState, setSessionState] = useState(EMPTY_SESSION_STATE);
  const [testReport, setTestReport] = useState(null);

  const sessionRef = useRef(null);
  const execModeRef = useRef('run'); // 'run' | 'step'

  const activeChallenge =
    CHALLENGES.find((c) => c.id === activeChallengeId) || CHALLENGES[0];
  const activeChallengeIdx = CHALLENGES.findIndex((c) => c.id === activeChallenge.id);

  const activeCode =
    mode === 'scratchpad'
      ? scratchpadCode
      : drafts[activeChallenge.id] ?? activeChallenge.starterCode;

  // Auto-save to localStorage
  useEffect(() => {
    try {
      const payload = {
        completedIds,
        drafts,
        scratchpadCode,
        activeChallengeId,
        fontSize,
        examMode,
        unlockAll,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [completedIds, drafts, scratchpadCode, activeChallengeId, fontSize, examMode, unlockAll]);

  const stopSession = useCallback(() => {
    sessionRef.current = null;
    setSessionState(EMPTY_SESSION_STATE);
  }, []);

  const handleCodeChange = (nextCode) => {
    if (mode === 'scratchpad') {
      setScratchpadCode(nextCode);
    } else {
      setDrafts((prev) => ({ ...prev, [activeChallenge.id]: nextCode }));
    }
    // If the user edits code while stopped on an error or stepping, clear stale debug state
    if (sessionRef.current || sessionState.error) {
      sessionRef.current = null;
      setSessionState(EMPTY_SESSION_STATE);
    }
  };

  const handleSelectChallenge = (id) => {
    setMode('challenge');
    setActiveChallengeId(id);
    setTestReport(null);
    stopSession();
  };

  const handleSwitchMode = (nextMode) => {
    setMode(nextMode);
    setTestReport(null);
    stopSession();
  };

  const startFreshSession = (code) => {
    try {
      const session = new InterpreterSession(code);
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
      setRightTab('console');
      return null;
    }
  };

  const handleRun = () => {
    execModeRef.current = 'run';
    const session = startFreshSession(activeCode);
    if (!session) return;
    const state = session.runUntilPause();
    setSessionState(state);
    if (state.status === 'waiting_input' || state.status === 'error') {
      setRightTab('console');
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
    if (state.status === 'waiting_input' || state.status === 'error') {
      setRightTab('console');
    }
  };

  const handleContinue = () => {
    const session = sessionRef.current;
    if (!session) return;
    execModeRef.current = 'run';
    const state = session.runUntilPause();
    setSessionState(state);
    if (state.status === 'waiting_input' || state.status === 'error') {
      setRightTab('console');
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
  };

  const handleResetCode = () => {
    stopSession();
    setTestReport(null);
    if (mode === 'scratchpad') {
      setScratchpadCode(SCRATCHPAD_DEFAULT_CODE);
    } else {
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[activeChallenge.id];
        return next;
      });
    }
  };

  const handleSubmitAndCheck = () => {
    if (mode === 'scratchpad') return;
    stopSession();
    const report = runChallengeTests(activeCode, activeChallenge);
    setTestReport(report);
    setRightTab('console');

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
    }
  };

  const handleGoNextChallenge = () => {
    if (activeChallengeIdx < CHALLENGES.length - 1) {
      handleSelectChallenge(CHALLENGES[activeChallengeIdx + 1].id);
    }
  };

  const handleExportProgress = () => {
    const exportData = {
      platform: 'Cambridge IGCSE 0478/0984 Pseudocode IDLE',
      exportedAt: new Date().toISOString(),
      completedCount: completedIds.length,
      totalChallenges: CHALLENGES.length,
      completedIds,
      drafts,
      scratchpadCode,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `igcse-0478-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCompletedIds([]);
    setDrafts({});
    setScratchpadCode(SCRATCHPAD_DEFAULT_CODE);
    setActiveChallengeId(CHALLENGES[0].id);
    setMode('challenge');
    setTestReport(null);
    stopSession();
  };

  const isRunning = sessionState.status === 'running';
  const isWaitingInput = sessionState.status === 'waiting_input';
  const errorLine = sessionState.error?.line ?? null;
  const activeLine =
    isRunning || isWaitingInput ? sessionState.currentLine : null;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0d1117] text-slate-100">
      <TopBar
        fontSize={fontSize}
        onDecreaseFont={() => setFontSize((f) => Math.max(12, f - 2))}
        onIncreaseFont={() => setFontSize((f) => Math.min(24, f + 2))}
        examMode={examMode}
        onToggleExamMode={() => setExamMode((e) => !e)}
        onExportProgress={handleExportProgress}
        onResetProgress={handleResetProgress}
        completedCount={completedIds.length}
        totalCount={CHALLENGES.length}
      />

      {/* 3-Pane Split Workspace */}
      <main className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-[290px_1fr_360px] xl:grid-cols-[310px_1fr_420px] overflow-hidden">
        {/* Left Pane: Curriculum & Challenge Sidebar */}
        <CurriculumSidebar
          challenges={CHALLENGES}
          activeChallengeId={activeChallenge.id}
          onSelectChallenge={handleSelectChallenge}
          completedIds={completedIds}
          unlockAll={unlockAll}
          onToggleUnlockAll={() => setUnlockAll((u) => !u)}
          examMode={examMode}
          constraintResults={testReport?.constraintResults}
          isScratchpad={mode === 'scratchpad'}
        />

        {/* Center Pane: Cambridge Pseudocode Editor */}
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
          examMode={examMode}
          mode={mode}
          onSwitchMode={handleSwitchMode}
          activeChallengeTitle={`${String(activeChallenge.number).padStart(2, '0')}. ${activeChallenge.title}`}
        />

        {/* Right Pane: Console, Automated Tests, Variable Watch & Trace Table */}
        <ExecutionPanel
          activeTab={rightTab}
          onSelectTab={setRightTab}
          fontSize={fontSize}
          sessionState={sessionState}
          onSubmitInput={handleSubmitInput}
          onClearConsole={stopSession}
          isScratchpad={mode === 'scratchpad'}
          onSubmitAndCheck={handleSubmitAndCheck}
          testReport={testReport}
          hasNextChallenge={activeChallengeIdx < CHALLENGES.length - 1}
          onGoNextChallenge={handleGoNextChallenge}
        />
      </main>
    </div>
  );
}
