import React, { useRef, useState, useMemo } from 'react';
import {
  Trophy,
  Upload,
  Download,
  Users,
  BarChart3,
  Trash2,
  ExternalLink,
  Award,
} from 'lucide-react';

const DEMO_STUDENTS = [
  {
    id: 'demo-1',
    studentName: 'Aisha Rahman (Demo)',
    isDemo: true,
    completedCoreCount: 21,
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
  fifteenMarkers,
  totalCoreChallenges,
  currentStudent,
  importedStudents,
  onImportStudents,
  onClearImported,
  onOpenFifteenMarker,
}) {
  const fileInputRef = useRef(null);
  const [showDemoCohort, setShowDemoCohort] = useState(false);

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
      ...(showDemoCohort ? DEMO_STUDENTS : []),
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
          total15,
          totalAO2,
          totalAO3,
          attempted,
          completed15,
          avg15,
        };
      })
      .sort((a, b) => b.total15 - a.total15 || b.completedCoreCount - a.completedCoreCount);
  }, [currentStudent, importedStudents, showDemoCohort, fifteenMarkers]);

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

  return (
    <div className="ide-scroller flex-1 overflow-y-auto bg-[#0d1117] p-4 sm:p-6 space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2d333b] bg-[#161b22] p-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-sky-400" />
            Teacher Dashboard &amp; Class Leaderboard ({fifteenMarkers.length} Past-Paper 15-Markers)
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Live sync of your AO2 (/9), AO3 (/6), and Total (/15) scores across all{' '}
            {fifteenMarkers.length} authentic Paper 2 scenarios. Import student{' '}
            <code className="text-sky-300">.json</code> exports to build a whole-class markbook.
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
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-md bg-sky-600 hover:bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import Student .json</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDemoCohort((d) => !d)}
            className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              showDemoCohort
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                : 'border-[#2d333b] bg-[#0d1117] text-slate-300 hover:bg-[#21262d]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>{showDemoCohort ? 'Hide Demo Cohort' : 'Preview Demo Cohort'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 rounded-md border border-[#2d333b] bg-[#0d1117] hover:bg-[#21262d] px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Markbook .csv</span>
          </button>

          {importedStudents.length > 0 && (
            <button
              type="button"
              onClick={onClearImported}
              className="flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-2.5 py-1.5 text-xs text-rose-300 transition-colors"
              title="Clear imported student JSON records"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Imports ({importedStudents.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Leaderboard Cards */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
          <Trophy className="h-4 w-4 text-amber-400" />
          Class Leaderboard (Ranked by Total / {max15Total} Marks)
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {roster.map((student, idx) => (
            <div
              key={student.id}
              className={`rounded-lg border p-3.5 space-y-2 ${
                student.isCurrent
                  ? 'border-sky-500/50 bg-sky-500/10'
                  : 'border-[#2d333b] bg-[#161b22]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                      idx === 0
                        ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40'
                        : idx === 1
                        ? 'bg-slate-400/20 text-slate-200 border border-slate-400/40'
                        : idx === 2
                        ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                        : 'bg-[#0d1117] text-slate-400 border border-[#2d333b]'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <span className="truncate text-sm font-semibold text-slate-100">
                    {student.studentName}
                  </span>
                </div>
                {student.isCurrent && (
                  <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300 shrink-0">
                    YOU
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="rounded bg-[#0d1117] p-1.5 border border-[#2d333b]">
                  <div className="text-[10px] text-slate-400">Total /15s</div>
                  <div className="font-mono text-sm font-bold text-emerald-300">
                    {student.total15}
                    <span className="text-[10px] text-slate-500">/{max15Total}</span>
                  </div>
                </div>
                <div className="rounded bg-[#0d1117] p-1.5 border border-[#2d333b]">
                  <div className="text-[10px] text-slate-400">AO2 + AO3</div>
                  <div className="font-mono text-xs font-semibold text-sky-300 mt-0.5">
                    {student.totalAO2} + {student.totalAO3}
                  </div>
                </div>
                <div className="rounded bg-[#0d1117] p-1.5 border border-[#2d333b]">
                  <div className="text-[10px] text-slate-400">Avg / Done</div>
                  <div className="font-mono text-xs font-semibold text-amber-300 mt-0.5">
                    {student.avg15} ({student.completed15}/{fifteenMarkers.length})
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full 22-Question Teacher Matrix */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
            <Award className="h-4 w-4 text-emerald-400" />
            22-Scenario AO2 / AO3 Assessment Matrix (Click Any Question Header to Open)
          </span>
          <span className="text-[11px] text-slate-500">
            Cell format: <strong className="text-slate-300">Total/15</strong> (AO2 | AO3)
          </span>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="22-Question 15-Marker Teacher Matrix"
          className="trace-table-wrapper ide-scroller rounded-lg border border-[#2d333b] bg-[#161b22]"
        >
          <table className="trace-table text-xs">
            <thead>
              <tr className="bg-[#1f2631] text-slate-200">
                <th
                  scope="col"
                  className="border-b border-r border-[#2d333b] bg-[#1f2631] px-3 py-2.5 text-left font-semibold min-w-[180px]"
                >
                  Student
                </th>
                <th
                  scope="col"
                  className="border-b border-r border-[#2d333b] px-2.5 py-2.5 text-center font-semibold whitespace-nowrap"
                >
                  Core /{totalCoreChallenges}
                </th>
                <th
                  scope="col"
                  className="border-b border-r border-[#2d333b] px-2.5 py-2.5 text-center font-semibold whitespace-nowrap text-emerald-300"
                >
                  15-Mk /{max15Total}
                </th>
                {fifteenMarkers.map((q) => (
                  <th
                    key={q.id}
                    scope="col"
                    className="border-b border-r border-[#2d333b] px-2 py-2 text-center font-mono whitespace-nowrap"
                    title={`#${q.number}: ${q.title} (${q.paperRef})`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenFifteenMarker(q.id)}
                      className="inline-flex flex-col items-center gap-0.5 hover:text-amber-300 transition-colors"
                    >
                      <span className="flex items-center gap-0.5 font-bold text-sky-300">
                        Q{String(q.number).padStart(2, '0')}
                        <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                      </span>
                      <span className="text-[9px] font-normal text-slate-400">
                        {q.paperRef.replace('0478/', '').replace('0984/', '')}
                      </span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roster.map((student) => (
                <tr key={student.id} className="hover:bg-[#0d1117]/60">
                  <th
                    scope="row"
                    className="border-b border-r border-[#2d333b] bg-[#161b22] px-3 py-2 text-left font-medium text-slate-200 whitespace-nowrap"
                  >
                    {student.studentName}
                  </th>
                  <td className="border-b border-r border-[#2d333b] px-2.5 py-2 text-center font-mono text-slate-300">
                    {student.completedCoreCount}/{totalCoreChallenges}
                  </td>
                  <td className="border-b border-r border-[#2d333b] px-2.5 py-2 text-center font-mono font-bold text-emerald-300">
                    {student.total15}
                  </td>
                  {fifteenMarkers.map((q) => {
                    const sc = student.fifteenScores?.[q.id];
                    if (!sc || sc.totalMarks === 0) {
                      return (
                        <td
                          key={q.id}
                          className="border-b border-r border-[#2d333b]/70 px-2 py-2 text-center font-mono text-slate-600"
                        >
                          —
                        </td>
                      );
                    }
                    const badgeTone =
                      sc.totalMarks >= 13
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : sc.totalMarks >= 8
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        : 'bg-rose-500/15 text-rose-300 border-rose-500/30';
                    return (
                      <td
                        key={q.id}
                        className="border-b border-r border-[#2d333b]/70 px-1.5 py-1.5 text-center"
                      >
                        <div className={`rounded border px-1.5 py-0.5 font-mono ${badgeTone}`}>
                          <div className="text-[11px] font-bold">{sc.totalMarks}/15</div>
                          <div className="text-[9px] opacity-80">
                            {sc.ao2}+{sc.ao3}
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
