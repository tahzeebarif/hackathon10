'use client';
import { useEffect, useState } from 'react';

const STAGES = [
  { label: 'Parsing PDF content', icon: '📄' },
  { label: 'Analyzing submissions', icon: '🔍' },
  { label: 'AI grading in progress', icon: '🤖' },
  { label: 'Finalizing results', icon: '✅' },
];

export default function EvaluatingStep({ onDone }: { onDone: () => void }) {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIndex(prev => {
        if (prev < STAGES.length - 1) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, 350);
    const done = setTimeout(onDone, 1500);
    return () => { clearInterval(interval); clearTimeout(done); };
  }, [onDone]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold text-gray-100">AI Evaluation</h2>
        <p className="text-sm text-gray-400 mt-1">Processing submissions, please wait...</p>
      </div>

      <div className="glass-panel rounded-xl p-6 space-y-4">
        {STAGES.map((s, i) => (
          <div key={i} className={`flex items-center gap-3 transition-all duration-300 ${i <= stageIndex ? 'opacity-100' : 'opacity-30'}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 border transition-all ${
              i < stageIndex  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]' :
              i === stageIndex ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' :
              'bg-black/20 border-white/10 text-gray-500'
            }`}>
              {i < stageIndex ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : s.icon}
            </div>
            <span className={`text-sm font-medium flex-1 ${
              i < stageIndex  ? 'text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]' :
              i === stageIndex ? 'text-gray-100 drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]' :
              'text-gray-500'
            }`}>
              {s.label}
            </span>
            {i === stageIndex && (
              <div className="flex gap-1">
                {[0, 1, 2].map(d => (
                  <div key={d} className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: `${d * 0.15}s` }} />
                ))}
              </div>
            )}
          </div>
        ))}

        <div className="mt-2 w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${((stageIndex + 1) / STAGES.length) * 100}%`, background: 'linear-gradient(90deg, #3b82f6, #2563eb)', boxShadow: '0 0 10px rgba(59,130,246,0.8)' }}
          />
        </div>
      </div>
    </div>
  );
}
