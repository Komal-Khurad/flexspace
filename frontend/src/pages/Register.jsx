import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Loader2, AlertCircle, CheckCircle2, ShieldCheck, Cpu, Layers, User, ChevronDown } from 'lucide-react';
import ThemeToggle from '../components/theme/ThemeToggle';
import { API_BASE_URL } from '../config/api'

const InteractiveCanvas3D = lazy(() => import('../components/InteractiveCanvas3D'));

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('StudioOwner');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const roleDropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDropdownOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!roleDropdownRef.current?.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to register account');
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.message || 'Network error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="auth-page min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50 dark:bg-slate-950">
      <ThemeToggle className="fixed right-5 top-5 z-[70]" />
      <section className="auth-showcase isolate relative hidden min-h-screen flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white dark:bg-zinc-950 lg:flex xl:p-16">
        <div className="absolute -right-20 -bottom-10 z-0 h-full w-full opacity-20 pointer-events-none" aria-hidden="true">
          <Suspense fallback={null}>
            <InteractiveCanvas3D />
          </Suspense>
        </div>
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-600/40 blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-purple-600/30 blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
        </div>

        <div className="auth-showcase-header relative z-10 flex flex-col items-start gap-10">
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#716BFF] to-[#4F46E5] shadow-[0_8px_24px_rgba(79,70,229,0.42)]">
              <Sparkles className="size-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white">FlexSpace</span>
              <p className="text-xs font-medium text-slate-400">Enterprise B2B Architecture</p>
            </div>
          </div>
          <span className="relative z-10 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-medium text-indigo-200">
            <span className="size-2 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" />
            FlexSpace Client Portal v1.0
          </span>
        </div>

        <div className="auth-showcase-copy relative z-10 my-auto max-w-xl py-14 xl:py-16">
          <div className="auth-showcase-badge relative z-10 mb-8 inline-flex items-center gap-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
            <span>Secure Enterprise Workspace</span>
          </div>
          <h1 className="auth-showcase-title relative z-10 mb-8 text-4xl font-extrabold leading-[1.2] tracking-tight text-white xl:text-5xl">
            Transforming Freelancer-Client Collaboration with Enterprise Architecture.
          </h1>
          <p className="text-base font-normal leading-7 text-slate-300">
            Real-time milestone transparency, secure interactive escrow invoicing, and coordinate-precise asset approvals built for modern product delivery.
          </p>

          <div className="auth-showcase-metrics relative z-10 mt-12 grid grid-cols-3 gap-5 border-t border-slate-800 pt-9">
            <div>
              <div className="mb-2 flex items-center gap-2 text-base font-bold text-indigo-400"><Cpu className="size-5 shrink-0" aria-hidden="true" />99.9%</div>
              <p className="text-xs leading-5 text-slate-400">Uptime Reliability</p>
            </div>
            <div>
              <div className="mb-2 flex items-center gap-2 text-base font-bold text-indigo-400"><Layers className="size-5 shrink-0" aria-hidden="true" />100%</div>
              <p className="text-xs leading-5 text-slate-400">Milestone Clarity</p>
            </div>
            <div>
              <div className="mb-2 flex items-center gap-2 text-base font-bold text-indigo-400"><Sparkles className="size-5 shrink-0" aria-hidden="true" />Live</div>
              <p className="text-xs leading-5 text-slate-400">Asset Feedback</p>
            </div>
          </div>
        </div>

        <footer className="auth-showcase-footer relative z-10 flex items-center justify-between gap-6 text-xs leading-5 text-slate-500">
          <p>© {new Date().getFullYear()} FlexSpace Systems Inc. All rights reserved.</p>
          <span className="hidden text-slate-400 sm:inline">Built for better collaboration</span>
        </footer>
      </section>
      <main className="auth-main relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-white p-6 text-slate-900 dark:bg-slate-900 dark:text-slate-100 sm:p-8 lg:p-12">
        <div className="pointer-events-none absolute left-[-10%] top-[-5%] z-0 h-[320px] w-[320px] animate-pulse rounded-full bg-indigo-400/45 blur-[80px] duration-[6000ms] xl:hidden" aria-hidden="true" />
        <div className="pointer-events-none absolute bottom-0 right-[-5%] z-0 h-[280px] w-[280px] animate-pulse rounded-full bg-purple-400/40 blur-[100px] duration-[8000ms] xl:hidden" aria-hidden="true" />
        <div className="auth-form-content relative z-10 w-full max-w-md">
        <div className="auth-brand-header mb-10 flex items-center gap-4">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#716BFF] to-[#4F46E5] shadow-[0_8px_24px_rgba(79,70,229,0.42)]">
            <Sparkles className="size-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">FlexSpace</h2>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Client Studio Portal</p>
          </div>
        </div>

        <h1 className="auth-title relative z-10 mb-3 text-3xl font-bold leading-tight tracking-tight">Create Account</h1>
        <p className="auth-intro mb-9 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Set up your FlexSpace account to collaborate on deliverables.
        </p>

        {error && (
          <div className="auth-alert mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-5 text-red-600 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="auth-alert mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-5 text-emerald-600 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>Account created successfully! Redirecting...</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="auth-form space-y-5">
          <div>
            <label className="auth-label relative z-10 mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              required
              className="auth-control relative z-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
            />
          </div>

          <div>
            <label className="auth-label relative z-10 mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@atelierstudio.com"
              required
              className="auth-control relative z-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
            />
          </div>

          <div>
            <label className="auth-label relative z-10 mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••••••• (min 6 chars)"
              required
              className="auth-control relative z-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
            />
          </div>

          <div ref={roleDropdownRef}>
            <label htmlFor="account-role-trigger" className="auth-label relative z-10 mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Account Role
            </label>
            <div className="relative">
              <button
                id="account-role-trigger"
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isDropdownOpen}
                aria-controls="account-role-options"
                aria-label={`Account role: ${role === 'Client' ? 'Client' : 'Studio Owner'}`}
                onClick={() => setIsDropdownOpen((open) => !open)}
                className="auth-control relative z-10 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 transition focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
              >
                <span className="flex items-center gap-2.5">
                  {role === 'Client' ? (
                    <User className="size-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="size-4 text-[#4F46E5]" aria-hidden="true" />
                  )}
                  <span>{role === 'Client' ? 'Client' : 'Studio Owner'}</span>
                </span>
                <ChevronDown
                  className={`size-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {isDropdownOpen && (
                <div
                  id="account-role-options"
                  role="listbox"
                  aria-label="Account role options"
                  className="absolute left-0 z-50 mt-2 w-full rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-[#0D111C]"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={role === 'Client'}
                    onClick={() => {
                      setRole('Client');
                      setIsDropdownOpen(false);
                    }}
                    className={`relative z-10 flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition ${role === 'Client' ? 'bg-[#4F46E5]/10 text-[#4F46E5] font-medium' : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60'}`}
                  >
                    <User className="size-4" aria-hidden="true" />
                    Client
                  </button>
                  <button
                    type="button"
                    role="option"
                    aria-selected={role === 'StudioOwner'}
                    onClick={() => {
                      setRole('StudioOwner');
                      setIsDropdownOpen(false);
                    }}
                    className={`relative z-10 flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition ${role === 'StudioOwner' ? 'bg-[#4F46E5]/10 text-[#4F46E5] font-medium' : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60'}`}
                  >
                    <ShieldCheck className="size-4" aria-hidden="true" />
                    Studio Owner
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || success}
            className="auth-submit relative z-10 mt-3 flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#4F46E5] px-4 py-3.5 font-semibold text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)] transition hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Get Started</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>

        <p className="auth-footer mt-8 text-center text-sm leading-6 text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#4F46E5] hover:underline">
            Sign in
          </Link>
        </p>

      </div>
      </main>
    </div>
  );
}

