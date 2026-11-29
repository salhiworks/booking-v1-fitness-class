import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Loader2, Lock, Mail } from "lucide-react";
import { useAdminAuth } from "../../hooks/useAdminAuth";
import { studioImages } from "../../lib/imageMap";

export default function AdminLogin() {
  const { signIn } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(email.trim(), password);
    } catch (err: any) {
      setError(err?.message ?? "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left — visual */}
      <div className="relative hidden overflow-hidden bg-ink-950 text-white lg:block">
        <img
          src={studioImages.heroPrimary}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-50"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950 via-ink-950/85 to-ink-950/55" />
        <div className="absolute inset-0 bg-grid-soft opacity-40 mix-blend-overlay" />
        <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-lime-400/30 blur-3xl" />

        <div className="relative flex h-full flex-col justify-between p-12">
          <Link to="/" className="inline-flex items-center gap-2 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-2xl bg-white text-ink-950">
              <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
                <path
                  d="M4 17h5l2-7 4 14 4-11 2 4h7"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="font-display text-lg font-semibold">
              Pulse Fitness
            </span>
          </Link>

          <div className="max-w-md">
            <span className="chip-dark">Studio admin</span>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight">
              Run your studio like a pro.
            </h1>
            <p className="mt-3 text-white/65">
              Manage classes, coaches&apos; schedules, and member bookings from
              one polished control room.
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white"
          >
            <ArrowLeft size={14} /> Back to studio site
          </Link>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex items-center justify-center bg-[#f7f7f5] px-6 py-16 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-2xl bg-ink-950 text-lime-300">
                <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
                  <path
                    d="M4 17h5l2-7 4 14 4-11 2 4h7"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="font-display text-lg font-semibold text-ink-950">
                Pulse Fitness
              </span>
            </Link>
          </div>

          <span className="chip">Sign in</span>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-950">
            Welcome back, coach.
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            Sign in with your studio admin account to manage the schedule.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="admin-email" className="label">Email</label>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="coach@yourstudio.com"
                  className="input pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="label">Password</label>
              <div className="relative">
                <Lock
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input pl-10"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy || !email || !password}
              className="btn-dark w-full disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Signing in...
                </>
              ) : (
                <>
                  Sign in to dashboard <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-xs text-ink-500">
            Admin access is controlled by Supabase Auth and your studio&apos;s
            admin list.
          </p>
        </div>
      </div>
    </div>
  );
}
