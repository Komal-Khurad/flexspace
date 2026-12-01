import { lazy, Suspense, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Loader2, AlertCircle, ShieldCheck, Cpu, Layers } from 'lucide-react';
import ThemeToggle from '../components/theme/ThemeToggle';
import { API_BASE_URL } from '../config/api'

const InteractiveCanvas3D = lazy(() => import('../components/InteractiveCanvas3D'));

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to authenticate');
      localStorage.setItem('flexspace_token', data.token);
      localStorage.setItem('flexspace_user', JSON.stringify(data.data));
      navigate('/');
    } catch (err) {
      setError(err.message || 'Network error occurred. Please ensure backend server is running.');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="auth-page grid min-h-screen grid-cols-1 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 lg:grid-cols-2">
      <ThemeToggle className="fixed right-5 top-5 z-[70]" />
      <section className="auth-showcase isolate relative hidden min-h-screen flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white dark:bg-zinc-950 lg:flex xl:p-16">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -right-20 -bottom-10 z-0 h-full w-full opacity-20 pointer-events-none">
            <Suspense fallback={null}>
              <InteractiveCanvas3D />
            </Suspense>
          </div>
          <div className="absolute -left-32 -top-32 size-96 animate-pulse rounded-full bg-indigo-600/35 blur-3xl" />
          <div className="absolute -bottom-40 right-0 size-[28rem] animate-pulse rounded-full bg-purple-600/30 blur-3xl" style={{ animationDuration: '5s' }} />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_15%,rgba(99,102,241,0.12),transparent_55%)]" />
        </div>

        <div className="auth-showcase-header relative z-10 flex flex-col items-start gap-10">
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#716BFF] to-[#4F46E5] shadow-[0_8px_24px_rgba(79,70,229,0.42)]">
              <Sparkles className="size-5 text-white" aria-hidden="true" />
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
            Secure Enterprise Workspace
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

        <h1 className="auth-title relative z-10 mb-3 text-3xl font-bold leading-tight tracking-tight">Welcome Back</h1>
        <p className="auth-intro mb-9 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Please sign in to your workspace to manage projects and deliverables.
        </p>

        {typeof location.state?.logoutError === 'string' && (
          <div role="alert" className="auth-alert mb-6 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-5 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{location.state.logoutError}</span>
          </div>
        )}

        {error && (
          <div role="alert" className="auth-alert mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-5 text-red-600 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="auth-form space-y-5">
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
              className="auth-control relative z-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="auth-label relative z-10 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Password
              </label>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="auth-control relative z-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="auth-submit relative z-10 mt-3 flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#4F46E5] px-4 py-3.5 font-semibold text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)] transition hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>

        <p className="auth-footer mt-8 text-center text-sm leading-6 text-slate-500 dark:text-slate-400">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-[#4F46E5] hover:underline">
            Create an account
          </Link>
        </p>

        </div>
      </main>
    </div>
  );
}

