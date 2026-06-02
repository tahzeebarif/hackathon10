'use client';
import { Fragment, useState } from 'react';

export default function ResultsStep({ results }: { results: any[] }) {
  const [expandedRow, setExpandedRow] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  const downloadCSV = () => {
    const header = 'Student Name,Roll Number,Score,Remarks\n';
    const rows = results.map(r =>
      `"${r.studentName}","${r.rollNumber}",${r.score},"${(r.remarks || '').replace(/"/g, "'")}"`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'marks_sheet.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const avg = results.length
    ? Math.round(results.reduce((s, r) => s + (r.score || 0), 0) / results.length)
    : 0;
  const highest = results.length ? Math.max(...results.map(r => r.score || 0)) : 0;
  const passed = results.filter(r => r.status !== 'failed').length;

  const filtered = results.filter(r =>
    !search ||
    r.studentName?.toLowerCase().includes(search.toLowerCase()) ||
    r.rollNumber?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-100">Evaluation Complete</h2>
          <p className="text-sm text-gray-400 mt-1">
            {results.length} submission{results.length !== 1 ? 's' : ''} graded by AI
          </p>
        </div>
        <button
          onClick={downloadCSV}
          className="glow-border flex items-center gap-2 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
          style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.7), rgba(37,99,235,0.7))', boxShadow: '0 0 15px rgba(59,130,246,0.3)' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', val: results.length, color: 'text-blue-300',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
          { label: 'Class Average',  val: `${avg}%`,      color: 'text-blue-300',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
          { label: 'Highest Score',  val: highest,         color: 'text-blue-300',   bg: 'bg-blue-500/10',   border: 'border-blue-500/20' },
          { label: 'Passed',         val: passed,          color: 'text-emerald-300', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
        ].map(s => (
          <div key={s.label} className={`glass-card ${s.bg} border ${s.border} rounded-2xl p-5 text-center`}>
            <div className={`text-3xl font-bold ${s.color} drop-shadow-[0_0_8px_currentColor]`}>{s.val}</div>
            <div className="text-xs text-gray-400 font-medium mt-1.5 tracking-wide">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between bg-black/20">
          <h3 className="font-semibold text-gray-200">Submissions</h3>
          <div className="relative">
            <svg className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search student or roll no..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="text-xs bg-black/20 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 w-56 transition backdrop-blur-sm"
            />
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="bg-black/20 border-b border-white/5">
              {['#', 'Student Name', 'Roll No.', 'Score', 'Feedback'].map(h => (
                <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map((r, i) => {
              const score = r.score ?? 0;
              const scoreBadge =
                score >= 70 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.2)]' :
                score >= 40 ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-[0_0_8px_rgba(59,130,246,0.2)]' :
                'bg-red-500/20 text-red-400 border border-red-500/30 shadow-[0_0_8px_rgba(239,68,68,0.2)]';
              const isExpanded = expandedRow === i;

              return (
                <Fragment key={i}>
                  <tr
                    onClick={() => setExpandedRow(isExpanded ? null : i)}
                    className={`cursor-pointer transition-colors ${isExpanded ? 'bg-blue-500/5' : 'hover:bg-white/[0.02]'}`}
                  >
                    <td className="px-5 py-3.5 text-gray-500 text-xs w-8">{i + 1}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-blue-300 text-xs font-bold shrink-0" style={{ background: 'rgba(59,130,246,0.15)', boxShadow: '0 0 8px rgba(59,130,246,0.3)' }}>
                          {(r.studentName || 'U')[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-200">{r.studentName || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 font-mono text-xs">{r.rollNumber || 'N/A'}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${scoreBadge}`}>
                        {score}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate max-w-[200px]">{r.remarks || '—'}</span>
                        <svg
                          className={`w-3.5 h-3.5 text-gray-500 shrink-0 transition-transform ${isExpanded ? 'rotate-180 text-blue-400 drop-shadow-[0_0_5px_currentColor]' : ''}`}
                          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </td>
                  </tr>
                  {isExpanded && r.remarks && (
                    <tr className="bg-blue-500/5">
                      <td colSpan={5} className="px-5 py-3.5 text-xs text-gray-300 border-t border-blue-500/20">
                        <p className="font-semibold text-blue-400 mb-1 uppercase tracking-wide text-[10px] drop-shadow-[0_0_5px_rgba(59,130,246,0.3)]">Full Feedback</p>
                        <p className="leading-relaxed text-gray-300">{r.remarks}</p>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-14 text-center text-gray-400 text-sm">No results match your search</div>
        )}
      </div>
    </div>
  );
}
