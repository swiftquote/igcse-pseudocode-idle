import React, { useRef, useState, useMemo } from 'react';
import { Upload, Download, Users, Trash2 } from 'lucide-react';
import Leaderboard from './Leaderboard.jsx';
import StudentCodeDialog from './StudentCodeDialog.jsx';
import { markTone } from './marks.js';

// Demo students' Core Challenge progress, as challenge positions (1-based)
const DEMO_CORE_PROGRESS = {
  'demo-1': { completed: 25, inProgress: [] },
  'demo-2': { completed: 18, inProgress: [19, 20] },
  'demo-3': { completed: 20, inProgress: [21] },
};

function withDemoCoreProgress(student, challenges) {
  const { completed, inProgress } = DEMO_CORE_PROGRESS[student.id];
  const done = challenges.slice(0, completed);
  const drafts = {};
  for (const ch of done) drafts[ch.id] = ch.referenceSolution;
  for (const n of inProgress) {
    const ch = challenges[n - 1];
    drafts[ch.id] = `${ch.starterCode.trimEnd()}\n\n// Still working on this part\n`;
  }
  return { ...student, completedChallenges: done.map((ch) => ch.id), drafts };
}

/** 'complete', 'progress' (saved code that differs from the starter) or 'none'. */
function challengeStatus(student, challenge) {
  if (student.completedChallenges?.includes(challenge.id)) return 'complete';
  const draft = student.drafts?.[challenge.id];
  if (draft != null && draft.trim() !== challenge.starterCode.trim()) return 'progress';
  return 'none';
}

const STATUS_BADGE = {
  complete: { symbol: '✓', label: 'completed', className: 'bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30' },
  progress: { symbol: '…', label: 'in progress', className: 'bg-amber-500/20 text-amber-200 hover:bg-amber-500/30' },
};

function ViewTab({ selected, onClick, children }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`rounded px-3 py-1.5 font-medium transition-colors touch:min-h-11 ${
        selected ? 'bg-raised text-fg shadow-xs' : 'text-muted hover:text-fg'
      }`}
    >
      {children}
    </button>
  );
}

const DEMO_STUDENTS = [
  {
    id: 'demo-1',
    studentName: 'Aisha Rahman (Demo)',
    isDemo: true,
    completedCoreCount: 25,
    fifteenScores: {
      'fm-01': { ao2: 9, ao3: 6, totalMarks: 15 },
      'fm-02': { ao2: 9, ao3: 5, totalMarks: 14 },
      'fm-03': { ao2: 8, ao3: 5, totalMarks: 13 },
      'fm-04': { ao2: 9, ao3: 6, totalMarks: 15 },
      'fm-05': { ao2: 9, ao3: 6, totalMarks: 15 },
      'fm-06': { ao2: 7, ao3: 4, totalMarks: 11 },
      'fm-08': { ao2: 9, ao3: 6, totalMarks: 15 },
      'fm-10': { ao2: 8, ao3: 5, totalMarks: 13 },
      'fm-12': { ao2: 9, ao3: 6, totalMarks: 15 },
      'fm-19': { ao2: 9, ao3: 5, totalMarks: 14 },
      'fm-22': { ao2: 9, ao3: 6, totalMarks: 15 },
    },
  },
  {
    id: 'demo-2',
    studentName: 'Daniel Mercer (Demo)',
    isDemo: true,
    completedCoreCount: 18,
    fifteenScores: {
      'fm-01': { ao2: 8, ao3: 4, totalMarks: 12 },
      'fm-02': { ao2: 7, ao3: 4, totalMarks: 11 },
      'fm-05': { ao2: 9, ao3: 5, totalMarks: 14 },
      'fm-07': { ao2: 8, ao3: 5, totalMarks: 13 },
      'fm-09': { ao2: 6, ao3: 3, totalMarks: 9 },
      'fm-13': { ao2: 9, ao3: 5, totalMarks: 14 },
      'fm-16': { ao2: 7, ao3: 4, totalMarks: 11 },
      'fm-20': { ao2: 8, ao3: 5, totalMarks: 13 },
    },
  },
  {
    id: 'demo-3',
    studentName: 'Mei-Ling Tan (Demo)',
    isDemo: true,
    completedCoreCount: 20,
    fifteenScores: {
      'fm-01': { ao2: 9, ao3: 6, totalMarks: 15 },
      'fm-03': { ao2: 9, ao3: 6, totalMarks: 15 },
      'fm-06': { ao2: 8, ao3: 5, totalMarks: 13 },
      'fm-11': { ao2: 9, ao3: 5, totalMarks: 14 },
      'fm-14': { ao2: 9, ao3: 6, totalMarks: 15 },
      'fm-15': { ao2: 8, ao3: 4, totalMarks: 12 },
      'fm-18': { ao2: 9, ao3: 6, totalMarks: 15 },
      'fm-21': { ao2: 9, ao3: 5, totalMarks: 14 },
    },
  },
];

export default function TeacherDashboard({
  view, // 'leaderboard' | 'dashboard'
  fifteenMarkers,
  challenges,
  totalCoreChallenges,
  currentStudent,
  importedStudents,
  onImportStudents,
  onClearImported,
  onDeleteStudent,
  onOpenFifteenMarker,
  onOpenChallenge,
}) {
  const fileInputRef = useRef(null);
  const [showDemoCohort, setShowDemoCohort] = useState(false);
  const [markbookView, setMarkbookView] = useState('fifteen'); // 'fifteen' | 'core'
  const [openCode, setOpenCode] = useState(null); // { student, challenge, status }

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const parsedList = [];
    for (const file of files) {
      try {
        const text = await file.text();
        const json = JSON.parse(text);
        parsedList.push({
          id: `imp-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          studentName:
            json.studentName || file.name.replace(/\.json$/i, '') || 'Imported Student',
          completedCoreCount: Array.isArray(json.completedIds) ? json.completedIds.length : 0,
          completedChallenges: Array.isArray(json.completedIds) ? json.completedIds : [],
          drafts: json.drafts && typeof json.drafts === 'object' ? json.drafts : {},
          fifteenScores: json.fifteenScores || {},
        });
      } catch {
        // Ignore malformed files
      }
    }
    if (parsedList.length > 0) {
      onImportStudents(parsedList);
    }
    e.target.value = '';
  };

  // Build unified ranked roster
  const roster = useMemo(() => {
    const raw = [
      { ...currentStudent, isCurrent: true },
      ...importedStudents,
      ...(showDemoCohort ? DEMO_STUDENTS.map((s) => withDemoCoreProgress(s, challenges)) : []),
    ];

    return raw
      .map((s) => {
        let total15 = 0;
        let totalAO2 = 0;
        let totalAO3 = 0;
        let attempted = 0;
        let completed15 = 0;

        for (const q of fifteenMarkers) {
          const sc = s.fifteenScores?.[q.id];
          if (sc && sc.totalMarks > 0) {
            attempted++;
            total15 += sc.totalMarks;
            totalAO2 += sc.ao2 ?? 0;
            totalAO3 += sc.ao3 ?? 0;
            if (sc.passedAllScenarios || sc.totalMarks >= 12) {
              completed15++;
            }
          }
        }

        const avg15 = attempted > 0 ? (total15 / attempted).toFixed(1) : '0.0';
        return {
          ...s,
          completedCoreCount: s.completedChallenges?.length ?? s.completedCoreCount ?? 0,
          total15,
          totalAO2,
          totalAO3,
          attempted,
          completed15,
          avg15,
        };
      })
      .sort((a, b) => b.total15 - a.total15 || b.completedCoreCount - a.completedCoreCount);
  }, [currentStudent, importedStudents, showDemoCohort, fifteenMarkers, challenges]);

  const max15Total = fifteenMarkers.length * 15; // 330

  const handleExportCsv = () => {
    const headers = [
      'Rank',
      'Student',
      `Core_Challenges_/${totalCoreChallenges}`,
      `15Markers_Completed_/${fifteenMarkers.length}`,
      `Total_AO2_/${fifteenMarkers.length * 9}`,
      `Total_AO3_/${fifteenMarkers.length * 6}`,
      `Total_15Marker_Score_/${max15Total}`,
      ...fifteenMarkers.map((q) => `Q${String(q.number).padStart(2, '0')}_${q.paperRef.replace(/,/g, '')}`),
    ];

    const rows = roster.map((s, idx) => [
      idx + 1,
      `"${String(s.studentName).replace(/"/g, '""')}"`,
      s.completedCoreCount,
      s.completed15,
      s.totalAO2,
      s.totalAO3,
      s.total15,
      ...fifteenMarkers.map((q) => {
        const sc = s.fifteenScores?.[q.id];
        return sc ? `${sc.totalMarks}/15 (AO2:${sc.ao2} AO3:${sc.ao3})` : '';
      }),
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `igcse-0478-15marker-markbook-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isLeaderboard = view === 'leaderboard';

  return (
    <main className="ide-scroller min-h-0 flex-1 overflow-y-auto">
      <div className={`mx-auto space-y-5 p-4 sm:p-6 ${isLeaderboard ? 'max-w-6xl' : ''}`}>
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              {isLeaderboard ? 'Live Leaderboard' : 'Teacher Dashboard'}
            </h2>
            <p className="mt-1 text-base text-muted">
              {isLeaderboard
                ? `Ranked by total marks across ${fifteenMarkers.length} past-paper questions.`
                : 'Import student .json exports to build the class markbook.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              multiple
              onChange={handleFilesSelected}
              className="hidden"
            />
            {importedStudents.length > 0 && !isLeaderboard && (
              <button
                type="button"
                onClick={onClearImported}
                className="btn btn-quiet text-rose-300"
                title="Remove imported student records from this device"
              >
                <Trash2 className="h-4 w-4" />
                Clear imports ({importedStudents.length})
              </button>
            )}
            <button
              type="button"
              aria-pressed={showDemoCohort}
              onClick={() => setShowDemoCohort((d) => !d)}
              className="btn"
            >
              <Users className="h-4 w-4" />
              {showDemoCohort ? 'Hide demo class' : 'Show demo class'}
            </button>
            {!isLeaderboard && (
              <button type="button" onClick={handleExportCsv} className="btn">
                <Download className="h-4 w-4" />
                Export markbook
              </button>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-primary"
            >
              <Upload className="h-4 w-4" />
              Import students
            </button>
          </div>
        </header>

        {isLeaderboard ? (
          <Leaderboard
            roster={roster}
            maxTotal={max15Total}
            questionCount={fifteenMarkers.length}
          />
        ) : (
          <section className="space-y-2">
            <div
              role="tablist"
              aria-label="Markbook view"
              className="inline-flex rounded-md border border-line bg-canvas p-0.5 text-sm"
            >
              <ViewTab selected={markbookView === 'fifteen'} onClick={() => setMarkbookView('fifteen')}>
                15-Marker Lab ({fifteenMarkers.length})
              </ViewTab>
              <ViewTab selected={markbookView === 'core'} onClick={() => setMarkbookView('core')}>
                Core Challenges ({challenges.length})
              </ViewTab>
            </div>
            <p className="text-sm text-muted">
              {markbookView === 'fifteen'
                ? 'Each cell is the mark out of 15, with AO2 + AO3 below. Select a question number to open it.'
                : '✓ completed, … in progress, – not started. Select a ✓ or … to see the student’s code, or a challenge number to open it.'}
            </p>
            <div
              tabIndex={0}
              role="region"
              aria-label={
                markbookView === 'fifteen'
                  ? 'Marks by student and question'
                  : 'Core Challenge progress by student'
              }
              className="trace-table-wrapper ide-scroller rounded-lg border border-line"
            >
              <table className="trace-table text-base tabular-nums">
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="min-w-40 border-b border-r border-line-strong bg-raised px-4 py-3 text-left font-semibold"
                    >
                      Student
                    </th>
                    {markbookView === 'fifteen' && (
                      <th
                        scope="col"
                        className="whitespace-nowrap border-b border-line-strong bg-raised px-4 py-3 text-right font-semibold"
                      >
                        Total
                      </th>
                    )}
                    <th
                      scope="col"
                      className="whitespace-nowrap border-b border-r border-line-strong bg-raised px-4 py-3 text-right font-semibold"
                    >
                      Challenges
                    </th>
                    {markbookView === 'core' &&
                      challenges.map((ch) => (
                        <th
                          key={ch.id}
                          scope="col"
                          className="border-b border-line-strong bg-raised p-0 text-center"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenChallenge(ch.id)}
                            title={`Open ${ch.number}. ${ch.title}`}
                            className="min-h-12 w-full min-w-14 px-2 font-mono font-semibold text-accent hover:bg-hover"
                          >
                            C{ch.number}
                          </button>
                        </th>
                      ))}
                    {markbookView === 'fifteen' && fifteenMarkers.map((q) => (
                      <th
                        key={q.id}
                        scope="col"
                        className="border-b border-line-strong bg-raised p-0 text-center"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenFifteenMarker(q.id)}
                          title={`Open ${q.number}. ${q.title} (${q.paperRef})`}
                          className="min-h-12 w-full min-w-16 px-2 font-mono font-semibold text-accent hover:bg-hover"
                        >
                          Q{q.number}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {roster.map((student) => (
                    <tr key={student.id}>
                      <th
                        scope="row"
                        className="max-w-64 border-b border-r border-line bg-panel px-4 py-2 text-left font-semibold"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate">{student.studentName}</span>
                          {onDeleteStudent && !student.isDemo && student.id !== 'local-teacher' && (
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Remove ${student.studentName} from the class markbook?`)) {
                                  onDeleteStudent(student.studentName);
                                }
                              }}
                              title={`Remove ${student.studentName} from the class markbook`}
                              aria-label={`Remove ${student.studentName}`}
                              className="shrink-0 rounded p-1 text-faint transition-colors hover:bg-rose-500/15 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </th>
                      {markbookView === 'fifteen' && (
                        <td className="whitespace-nowrap border-b border-line px-4 py-2 text-right font-mono text-lg font-bold">
                          {student.total15}
                          <span className="text-sm font-normal text-faint"> / {max15Total}</span>
                        </td>
                      )}
                      <td className="whitespace-nowrap border-b border-r border-line p-0 text-right font-mono">
                        <button
                          type="button"
                          onClick={() => setMarkbookView('core')}
                          title={`See which Core Challenges ${student.studentName} has completed`}
                          className="min-h-11 w-full px-4 py-2 text-right hover:bg-hover"
                        >
                          {student.completedCoreCount}
                          <span className="text-sm text-faint"> / {totalCoreChallenges}</span>
                        </button>
                      </td>
                      {markbookView === 'core' &&
                        challenges.map((ch) => {
                          const status = challengeStatus(student, ch);
                          const badge = STATUS_BADGE[status];
                          return (
                            <td key={ch.id} className="border-b border-line p-1 text-center font-mono">
                              {badge ? (
                                <button
                                  type="button"
                                  onClick={() => setOpenCode({ student, challenge: ch, status })}
                                  aria-label={`${student.studentName}, C${ch.number} ${ch.title}: ${badge.label}. View code`}
                                  className={`min-h-10 w-full rounded text-lg font-bold ${badge.className}`}
                                >
                                  {badge.symbol}
                                </button>
                              ) : (
                                <span className="text-line-strong" aria-label="not started">
                                  –
                                </span>
                              )}
                            </td>
                          );
                        })}
                      {markbookView === 'fifteen' && fifteenMarkers.map((q) => {
                        const sc = student.fifteenScores?.[q.id];
                        const attempted = sc && sc.totalMarks > 0;
                        return (
                          <td key={q.id} className="border-b border-line p-1 text-center font-mono">
                            {attempted ? (
                              <div className={`rounded px-1.5 py-1 ${markTone(sc.totalMarks).cell}`}>
                                <div className="text-lg font-bold leading-tight">{sc.totalMarks}</div>
                                <div className="text-xs">
                                  {sc.ao2}+{sc.ao3}
                                </div>
                              </div>
                            ) : (
                              <span className="text-line-strong">–</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {openCode && (
        <StudentCodeDialog
          studentName={openCode.student.studentName}
          challenge={openCode.challenge}
          status={openCode.status}
          code={openCode.student.drafts?.[openCode.challenge.id]}
          onClose={() => setOpenCode(null)}
        />
      )}
    </main>
  );
}
