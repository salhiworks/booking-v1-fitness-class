import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  CalendarClock,
  CalendarDays,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldOff,
  X,
} from "lucide-react";
import { useAdminAuth } from "../../hooks/useAdminAuth";

const NAV = [
  { to: "/admin", icon: LayoutDashboard, label: "Overview", end: true },
  { to: "/admin/appointments", icon: CalendarClock, label: "Appointments" },
  { to: "/admin/services", icon: Dumbbell, label: "Classes & services" },
  { to: "/admin/hours", icon: CalendarDays, label: "Business hours" },
  { to: "/admin/blocked", icon: ShieldOff, label: "Blocked dates" },
  { to: "/admin/settings", icon: Settings, label: "Studio settings" },
];

export default function AdminLayout() {
  const { user, signOut } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const currentTitle =
    NAV.find((n) =>
      n.end
        ? location.pathname === n.to
        : location.pathname.startsWith(n.to)
    )?.label || "Studio admin";

  return (
    <div className="min-h-screen bg-ink-50/60">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 transform border-r border-ink-100 bg-ink-950 text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <Link to="/admin" className="flex items-center gap-2">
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
              Studio admin
            </span>
          </Link>
          <button
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-col gap-1 px-3 py-5">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-white text-ink-950 shadow-soft"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <n.icon size={16} />
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto absolute inset-x-3 bottom-3 rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="text-[11px] uppercase tracking-wider text-white/45">
            Signed in
          </p>
          <p className="mt-1 truncate text-sm font-semibold">
            {user?.email ?? "Studio admin"}
          </p>
          <button
            onClick={signOut}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/10 px-3 py-2 text-xs font-semibold text-white/85 transition hover:bg-white/10"
          >
            <LogOut size={13} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-ink-100 bg-white/85 px-4 py-3 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-xl border border-ink-200 p-2 text-ink-700 lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={16} />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                Pulse Fitness · admin
              </p>
              <h1 className="font-display text-lg font-semibold tracking-tight text-ink-950">
                {currentTitle}
              </h1>
            </div>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Link
              to="/"
              className="rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-100"
            >
              View public site
            </Link>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <button
          aria-hidden
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-ink-950/40 backdrop-blur-sm lg:hidden"
        />
      )}
    </div>
  );
}
