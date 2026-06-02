'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import AppLogo from '@/components/AppLogo';
import API_URL from '@/lib/api';

/* ── Floating orb ── */
function Orb({ style }: { style: React.CSSProperties }) {
  return <div className="absolute rounded-full pointer-events-none" style={style} />;
}

/* ── Feature pill ── */
function FeaturePill({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3.5 py-1.5 backdrop-blur-sm">
      <span className="text-base">{icon}</span>
      <span className="text-white/70 text-xs font-medium">{label}</span>
    </div>
  );
}

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  useEffect(() => { setMounted(true); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const url = `${API_URL}/api/auth/${mode}`;
      const payload = mode === 'signup'
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password };
      const { data } = await axios.post(url, payload);
      login(data.token, data.user);
      router.push('/');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  /* Background orbs */
  const orbs = [
    { width: 500, height: 500, top: '-10%', left: '-15%', background: 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)' },
    { width: 400, height: 400, top: '50%',  left: '60%',  background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%)' },
    { width: 300, height: 300, top: '70%',  left: '-5%',  background: 'radial-gradient(circle, rgba(59,130,246,0.10) 0%, transparent 70%)' },
  ];

  const inputBase =
    'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200';

  return (
    <>
      <style>{`
        @keyframes authFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50%       { transform: translateY(-20px) scale(1.02); }
        }
        @keyframes authFadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes authSlideIn {
          from { opacity: 0; transform: translateX(-24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes authGlint {
          0%   { opacity: 0; left: -60%; }
          40%  { opacity: 0.5; }
          100% { opacity: 0; left: 120%; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .auth-orb { animation: authFloat 8s ease-in-out infinite; }
        .auth-orb:nth-child(2) { animation-delay: -3s; animation-duration: 11s; }
        .auth-orb:nth-child(3) { animation-delay: -6s; animation-duration: 9s; }

        .auth-fade-up  { animation: authFadeUp  0.5s cubic-bezier(.22,1,.36,1) both; }
        .auth-slide-in { animation: authSlideIn 0.55s cubic-bezier(.22,1,.36,1) both; }

        .delay-1 { animation-delay: 0.1s; }
        .delay-2 { animation-delay: 0.2s; }
        .delay-3 { animation-delay: 0.3s; }
        .delay-4 { animation-delay: 0.4s; }
        .delay-5 { animation-delay: 0.5s; }

        .glint-btn { position: relative; overflow: hidden; }
        .glint-btn::after {
          content: '';
          position: absolute;
          top: 0; left: -60%;
          width: 40%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
          transform: skewX(-20deg);
          animation: authGlint 3.5s ease-in-out infinite;
        }
        .tab-active {
          background: linear-gradient(135deg, rgba(59,130,246,0.25), rgba(37,99,235,0.25));
          border-color: rgba(59,130,246,0.4);
          color: white;
        }
        .tab-inactive {
          color: rgba(255,255,255,0.4);
        }
        .tab-inactive:hover {
          color: rgba(255,255,255,0.7);
          background: rgba(255,255,255,0.04);
        }
        .input-focus-glow:focus {
          box-shadow: 0 0 0 3px rgba(59,130,246,0.15), 0 0 20px rgba(59,130,246,0.1);
        }
        .submit-btn {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          box-shadow: 0 4px 20px rgba(59,130,246,0.4);
          transition: all 0.25s ease;
        }
        .submit-btn:hover:not(:disabled) {
          box-shadow: 0 6px 30px rgba(59,130,246,0.55);
          transform: translateY(-1px);
        }
        .submit-btn:active:not(:disabled) {
          transform: translateY(0);
          box-shadow: 0 2px 12px rgba(59,130,246,0.35);
        }
        .spin-loader { animation: spin 0.8s linear infinite; }

        /* Left panel grid lines */
        .grid-lines {
          background-image:
            linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
          background-size: 40px 40px;
        }
      `}</style>

      <div className="min-h-screen flex bg-[#09090b]">

        {/* ── Left decorative panel ── */}
        <div className="hidden lg:flex lg:w-[46%] relative overflow-hidden flex-col justify-between py-14 px-14 grid-lines">

          {/* Orbs */}
          {orbs.map((o, i) => (
            <Orb key={i} style={{
              width: o.width, height: o.height,
              top: o.top, left: o.left,
              background: o.background,
            }} />
          ))}

          {/* Top: Logo + badge */}
          <div className={`relative z-10 ${mounted ? 'auth-slide-in' : 'opacity-0'}`}>
            <AppLogo size="lg" />
            <div className="mt-5 inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-3.5 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
              <span className="text-blue-300 text-xs font-medium">AI-Powered Grading</span>
            </div>
          </div>

          {/* Center: Hero headline */}
          <div className={`relative z-10 ${mounted ? 'auth-fade-up delay-2' : 'opacity-0'}`}>
            <h1 className="text-5xl font-extrabold text-white leading-[1.1] mb-5">
              Grade smarter,<br />
              <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
                not harder.
              </span>
            </h1>
            <p className="text-white/50 text-base leading-relaxed max-w-sm">
              Upload student PDFs and let Lumina&apos;s AI evaluate, score, and deliver detailed feedback in seconds — not hours.
            </p>

            {/* Features */}
            <div className="flex flex-wrap gap-2.5 mt-8">
              <FeaturePill icon="⚡" label="Instant Feedback" />
              <FeaturePill icon="🎯" label="Rubric-Based Scoring" />
              <FeaturePill icon="🔒" label="100% Private" />
              <FeaturePill icon="📊" label="Detailed Reports" />
            </div>
          </div>

          {/* Bottom: Stats */}
          <div className={`relative z-10 border-t border-white/8 pt-8 grid grid-cols-3 gap-6 ${mounted ? 'auth-fade-up delay-4' : 'opacity-0'}`}>
            {[['500+', 'Assignments\nGraded'], ['< 30s', 'Average\nResponse'], ['4.9★', 'User\nRating']].map(([val, lbl]) => (
              <div key={val}>
                <p className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">{val}</p>
                <p className="text-white/40 text-xs mt-1 whitespace-pre-line">{lbl}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: Form panel ── */}
        <div className="flex-1 flex items-center justify-center px-5 py-10 sm:px-10 relative overflow-hidden">

          {/* Subtle right-side glow */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 80% 50%, rgba(37,99,235,0.07), transparent 60%)' }} />

          <div className={`relative w-full max-w-md ${mounted ? 'auth-fade-up' : 'opacity-0'}`}>

            {/* Mobile logo */}
            <div className="flex justify-center mb-8 lg:hidden">
              <AppLogo size="lg" />
            </div>

            {/* Glass card */}
            <div className="relative rounded-2xl border border-white/10 p-8 sm:p-10"
              style={{ background: 'rgba(24,24,27,0.65)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', boxShadow: '0 25px 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)' }}>

              {/* Inner glow top edge */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.5), transparent)' }} />

              {/* Tab switcher */}
              <div className="flex gap-1 bg-white/5 border border-white/8 rounded-xl p-1 mb-8">
                {(['login', 'signup'] as const).map((m) => (
                  <button
                    key={m}
                    id={`auth-tab-${m}`}
                    onClick={() => { setMode(m); setError(''); }}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 border ${
                      mode === m ? 'tab-active' : 'tab-inactive border-transparent'
                    }`}
                  >
                    {m === 'login' ? 'Sign In' : 'Sign Up'}
                  </button>
                ))}
              </div>

              {/* Heading */}
              <div className={`mb-7 ${mounted ? 'auth-fade-up delay-1' : 'opacity-0'}`}>
                <h2 className="text-2xl font-bold text-white">
                  {mode === 'login' ? 'Welcome back 👋' : 'Join Lumina ✨'}
                </h2>
                <p className="text-white/40 text-sm mt-1.5">
                  {mode === 'login'
                    ? 'Sign in to continue grading with AI'
                    : 'Start grading assignments in seconds'}
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">

                {mode === 'signup' && (
                  <div className="auth-fade-up">
                    <label className="block text-xs font-semibold text-blue-400 uppercase tracking-widest mb-2">
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      placeholder="Your full name"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      className={`${inputBase} input-focus-glow`}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-blue-400 uppercase tracking-widest mb-2">
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    className={`${inputBase} input-focus-glow`}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-blue-400 uppercase tracking-widest">
                      Password
                    </label>
                    {mode === 'login' && (
                      <span className="text-xs text-white/40 hover:text-blue-400 cursor-pointer transition-colors">
                        Forgot password?
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPass ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      className={`${inputBase} input-focus-glow pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-blue-400 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        {showPass
                          ? <><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></>
                          : <><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></>
                        }
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl px-3.5 py-2.5 auth-fade-up">
                    <span className="shrink-0 mt-0.5">⚠️</span>
                    <span>{error}</span>
                  </div>
                )}

                {/* Submit */}
                <button
                  id="auth-submit"
                  type="submit"
                  disabled={loading}
                  className="glint-btn submit-btn w-full py-3.5 rounded-xl font-bold text-sm text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 mt-2"
                >
                  {loading ? (
                    <>
                      <span className="spin-loader w-4 h-4 rounded-full border-2 border-white/30 border-t-white" />
                      Please wait...
                    </>
                  ) : (
                    <>
                      {mode === 'login' ? 'Sign In' : 'Create Account'}
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-white/8" />
                <span className="text-xs text-white/25">or</span>
                <div className="flex-1 h-px bg-white/8" />
              </div>

              {/* Switch mode */}
              <p className="text-center text-sm text-white/40">
                {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <button
                  onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
                  className="text-blue-400 font-semibold hover:text-blue-300 transition-colors"
                >
                  {mode === 'login' ? 'Sign up free' : 'Sign in'}
                </button>
              </p>
            </div>

            {/* Footer */}
            <p className="text-center text-xs text-white/25 mt-5">
              By continuing, you agree to our{' '}
              <span className="text-white/40 hover:text-blue-400 cursor-pointer transition-colors">Terms</span>
              {' '}and{' '}
              <span className="text-white/40 hover:text-blue-400 cursor-pointer transition-colors">Privacy Policy</span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
