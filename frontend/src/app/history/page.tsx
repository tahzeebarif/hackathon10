'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import AppLogo from '@/components/AppLogo';
import API_URL from '@/lib/api';

interface Assignment {
  _id: string;
  title: string;
  totalMarks: number;
  passingMarks: number;
  markingMode: string;
  createdAt: string;
}

interface Submission {
  _id: string;
  studentName: string;
  rollNumber: string;
  score: number;
  status: string;
}

export default function HistoryPage() {
  const { token, user, logout } = useAuth();
  const router = useRouter();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!token) { router.push('/auth'); return; }
    axios.get(`${API_URL}/api/assignments`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then(r => setAssignments(r.data)).finally(() => setLoadingAssignments(false));
  }, [token, router]);

  const openAssignment = async (a: Assignment) => {
    setSelected(a);
    setSidebarOpen(false);
    setLoadingSubmissions(true);
    const { data } = await axios.get(`${API_URL}/api/submissions/results/${a._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setSubmissions(data);
    setLoadingSubmissions(false);
  };

  const downloadCSV = () => {
    if (!selected) return;
    const header = 'Student Name,Roll Number,Score,Status\n';
    const rows = submissions.map(s =>
      `"${s.studentName}","${s.rollNumber}",${s.score},"${s.status}"`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${selected.title}_marks.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const avg = submissions.length
    ? Math.round(submissions.reduce((s, r) => s + r.score, 0) / submissions.length)
    : 0;

  const passCount = selected
    ? submissions.filter(s => s.score >= selected.passingMarks).length
    : 0;

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col"
      style={{ backgroundImage: 'radial-gradient(circle at 15% 50%, rgba(59,130,246,0.06), transparent 30%), radial-gradient(circle at 85% 20%, rgba(37,99,235,0.06), transparent 30%)', backgroundAttachment: 'fixed' }}>

      {/* ── Navbar ── */}
      <header className="glass-panel border-b-0 sticky top-0 z-20" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center justify-between px-4 sm:px-6 h-14">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-white/40 hover:bg-white/5 transition"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <AppLogo size="md" />
            <span className="text-white/20 hidden sm:inline">›</span>
            <button onClick={() => router.push('/')} className="text-sm text-white/40 hover:text-blue-400 transition hidden sm:inline font-medium">
              Dashboard
            </button>
            <span className="text-white/20 hidden sm:inline">›</span>
            <span className="text-sm font-semibold text-white/80 hidden sm:inline">History</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/')}
              className="text-white text-xs sm:text-sm px-3 py-1.5 rounded-lg font-semibold transition"
              style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.7), rgba(37,99,235,0.7))', boxShadow: '0 0 12px rgba(59,130,246,0.3)' }}
            >
              <span className="hidden sm:inline">+ New Assignment</span>
              <span className="sm:hidden">+ New</span>
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-white/10">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-blue-300 text-xs font-bold shrink-0"
                style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)' }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <span className="text-sm text-white/60 font-medium hidden sm:inline">{user?.name}</span>
              <button
                onClick={() => { logout(); router.push('/auth'); }}
                className="text-white/30 hover:text-red-400 transition ml-1"
                title="Sign out"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/60 z-20 md:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        )}

        {/* ── Sidebar ── */}
        <aside className={`
          fixed md:sticky top-14 h-[calc(100vh-56px)] z-30 md:z-auto
          w-64 shrink-0 flex flex-col overflow-y-auto
          transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
          style={{ background: 'rgba(18,18,20,0.95)', backdropFilter: 'blur(16px)', borderRight: '1px solid rgba(255,255,255,0.07)' }}>

          <div className="px-4 py-3.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-xs font-bold text-white/30 uppercase tracking-widest">
              {assignments.length} Assignment{assignments.length !== 1 ? 's' : ''}
            </p>
          </div>

          {loadingAssignments ? (
            <div className="p-3 space-y-2">
              {[1, 2, 3].map(i => <div key={i} className="h-14 skeleton rounded-lg" />)}
            </div>
          ) : assignments.length === 0 ? (
            <div className="p-6 text-center text-xs text-white/25 mt-4">No assignments yet</div>
          ) : (
            <div className="p-2 space-y-0.5">
              {assignments.map(a => (
                <button
                  key={a._id}
                  onClick={() => openAssignment(a)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-all ${
                    selected?._id === a._id
                      ? 'text-blue-300'
                      : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                  }`}
                  style={selected?._id === a._id
                    ? { background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)' }
                    : { border: '1px solid transparent' }}
                >
                  <p className="text-xs font-semibold truncate">{a.title}</p>
                  <p className="text-[10px] text-white/30 mt-0.5">
                    {new Date(a.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </button>
              ))}
            </div>
          )}
        </aside>

        {/* ── Main content ── */}
        <main className="flex-1 p-4 sm:p-6 min-w-0">
          {!selected ? (
            <div className="flex flex-col items-center justify-center text-center py-20 sm:py-32">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-5"
                style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', boxShadow: '0 0 30px rgba(59,130,246,0.15)' }}>
                🗂️
              </div>
              <p className="font-semibold text-white/70 text-base">Select an assignment</p>
              <p className="text-sm text-white/30 mt-2 max-w-xs">
                <span className="md:hidden">Tap the menu icon to browse your assignments</span>
                <span className="hidden md:inline">Click any assignment in the sidebar to view its results</span>
              </p>
            </div>
          ) : loadingSubmissions ? (
            <div className="flex items-center justify-center py-32">
              <div className="text-center space-y-4">
                <div className="w-10 h-10 rounded-full border-2 border-blue-500/30 border-t-blue-400 animate-spin mx-auto"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(59,130,246,0.5))' }} />
                <p className="text-sm text-white/40">Loading results...</p>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl space-y-5 animate-fade-in">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <button onClick={() => setSelected(null)} className="text-xs text-white/40 hover:text-blue-400 transition font-medium">
                      ← Back
                    </button>
                    <span className="text-white/15">·</span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                      selected.markingMode === 'strict'
                        ? 'bg-red-500/10 text-red-400 border-red-500/20'
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {selected.markingMode} mode
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white">{selected.title}</h2>
                  <p className="text-xs text-white/30 mt-1.5">
                    {new Date(selected.createdAt).toLocaleDateString('en-PK', {
                      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                    })} · Passing: {selected.passingMarks}/{selected.totalMarks}
                  </p>
                </div>
                <button
                  onClick={downloadCSV}
                  className="flex items-center gap-2 text-white text-sm px-4 py-2 rounded-xl font-semibold transition shrink-0 self-start"
                  style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.7), rgba(37,99,235,0.7))', boxShadow: '0 0 15px rgba(59,130,246,0.3)' }}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export CSV
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {[
                  { label: 'Submissions',   val: submissions.length, color: 'text-blue-400',    glow: 'rgba(59,130,246,0.15)',  border: 'rgba(59,130,246,0.2)' },
                  { label: 'Class Average', val: `${avg}%`,          color: 'text-blue-400',    glow: 'rgba(37,99,235,0.15)',   border: 'rgba(37,99,235,0.2)' },
                  { label: 'Passing',       val: passCount,          color: 'text-emerald-400', glow: 'rgba(16,185,129,0.15)',  border: 'rgba(16,185,129,0.2)' },
                ].map(s => (
                  <div key={s.label} className="glass-card rounded-xl p-4 text-center"
                    style={{ borderColor: s.border, boxShadow: `0 0 20px ${s.glow}` }}>
                    <div className={`text-2xl sm:text-3xl font-extrabold ${s.color}`}
                      style={{ filter: `drop-shadow(0 0 8px ${s.glow.replace('0.15', '0.6')})` }}>
                      {s.val}
                    </div>
                    <div className="text-xs text-white/40 font-medium mt-1.5">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Table */}
              {submissions.length === 0 ? (
                <div className="glass-card rounded-xl p-14 text-center">
                  <p className="text-white/30 text-sm">No submissions found for this assignment</p>
                </div>
              ) : (
                <div className="glass-card rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm min-w-[460px]">
                      <thead>
                        <tr className="border-b" style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'rgba(255,255,255,0.06)' }}>
                          {['#', 'Student Name', 'Roll No.', 'Score', 'Status'].map(h => (
                            <th key={h} className="px-5 py-3 text-left text-[10px] font-bold text-white/30 uppercase tracking-widest">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {submissions.map((s, i) => (
                          <tr key={s._id}
                            className="border-b transition-colors hover:bg-blue-500/5"
                            style={{ borderColor: 'rgba(255,255,255,0.04)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                            <td className="px-5 py-3.5 text-white/25 text-xs">{i + 1}</td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-full flex items-center justify-center text-blue-300 text-xs font-bold shrink-0"
                                  style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.2)' }}>
                                  {(s.studentName || 'U')[0].toUpperCase()}
                                </div>
                                <span className="font-semibold text-white/80 text-xs">{s.studentName}</span>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-white/40 font-mono text-xs">{s.rollNumber}</td>
                            <td className="px-5 py-3.5">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border ${
                                s.score >= selected.passingMarks
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                  : 'bg-red-500/10 text-red-400 border-red-500/20'
                              }`}>
                                {s.score}/{selected.totalMarks}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                s.status === 'evaluated'
                                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                  : 'bg-white/5 text-white/30 border-white/10'
                              }`}>
                                {s.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
