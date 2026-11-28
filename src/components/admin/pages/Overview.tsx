import { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCheck,
  Clock4,
  Dumbbell,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";
import { format } from "date-fns";
import { supabase } from "../../../lib/supabase";
import type {
  Appointment,
  BusinessSettings,
  Service,
} from "../../../lib/types";
import PageHeader from "../ui/PageHeader";
import StatusBadge from "../ui/StatusBadge";
import { Link } from "react-router-dom";
import { combineDateAndTime } from "../../../lib/availability";
import { businessNow, resolveTimeZone } from "../../../lib/businessTime";

export default function Overview() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  // Business time zone for "upcoming"; null = use the device clock.
  const [zone, setZone] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [aRes, sRes, bRes] = await Promise.all([
          supabase
            .from("appointments")
            .select("*")
            .order("appointment_date", { ascending: false })
            .order("start_time", { ascending: false })
            .limit(200),
          supabase.from("services").select("*"),
          supabase.from("business_settings").select("*").limit(1).maybeSingle(),
        ]);
        if (!active) return;
        if (!bRes.error)
          setZone(resolveTimeZone(bRes.data as BusinessSettings | null));
        if (aRes.data) setAppointments(aRes.data as Appointment[]);
        if (sRes.data) setServices(sRes.data as Service[]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const now = zone ? businessNow(zone) : new Date();
    const upcoming = appointments
      .filter(
        (a) =>
          combineDateAndTime(a.appointment_date, a.start_time) >= now &&
          a.status !== "cancelled"
      )
      .sort(
        (a, b) =>
          combineDateAndTime(a.appointment_date, a.start_time).getTime() -
          combineDateAndTime(b.appointment_date, b.start_time).getTime()
      );
    return {
      total: appointments.length,
      pending: appointments.filter((a) => a.status === "pending").length,
      confirmed: appointments.filter((a) => a.status === "confirmed").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      cancelled: appointments.filter((a) => a.status === "cancelled").length,
      activeServices: services.filter((s) => s.is_active).length,
      upcoming,
    };
  }, [appointments, services, zone]);

  const recent = useMemo(
    () =>
      [...appointments]
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
        .slice(0, 6),
    [appointments]
  );

  const serviceMap = useMemo(
    () => Object.fromEntries(services.map((s) => [s.id, s])),
    [services]
  );

  return (
    <>
      <PageHeader
        eyebrow="Today's snapshot"
        title="How's the studio doing?"
        description="A glance at recent bookings, class capacity, and what's coming up next."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Upcoming appointments"
          value={stats.upcoming.length}
          icon={CalendarClock}
          accent="bg-lime-300 text-ink-950"
          trend="Next 30 days"
        />
        <StatCard
          label="Pending requests"
          value={stats.pending}
          icon={Clock4}
          accent="bg-amber-100 text-amber-700"
          trend="Awaiting confirmation"
        />
        <StatCard
          label="Completed sessions"
          value={stats.completed}
          icon={CheckCheck}
          accent="bg-emerald-100 text-emerald-700"
          trend="All-time"
        />
        <StatCard
          label="Active classes"
          value={stats.activeServices}
          icon={Dumbbell}
          accent="bg-ink-950 text-lime-300"
          trend={`${services.length} total`}
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Upcoming */}
        <section className="card lg:col-span-3">
          <header className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-ink-950">
                Upcoming appointments
              </h3>
              <p className="text-xs text-ink-500">
                The next sessions on your schedule
              </p>
            </div>
            <Link
              to="/admin/appointments"
              className="text-xs font-semibold text-ink-700 hover:text-ink-950"
            >
              View all →
            </Link>
          </header>
          <div className="divide-y divide-ink-100">
            {loading ? (
              <ListSkeleton />
            ) : stats.upcoming.length === 0 ? (
              <EmptyRow text="No upcoming sessions yet. New bookings will appear here." />
            ) : (
              stats.upcoming.slice(0, 6).map((a) => {
                const s = serviceMap[a.service_id];
                const start = combineDateAndTime(a.appointment_date, a.start_time);
                return (
                  <div key={a.id} className="flex items-center gap-4 px-6 py-4">
                    <div className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-ink-100 text-ink-700">
                      <span className="font-display text-sm font-bold">
                        {format(start, "d")}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-ink-900">{a.full_name}</p>
                      <p className="text-xs text-ink-500">
                        {s?.name || "Class"} ·{" "}
                        {format(start, "EEE, MMM d · h:mm a")}
                      </p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Recent */}
        <section className="card lg:col-span-2">
          <header className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
            <div>
              <h3 className="font-display text-base font-semibold text-ink-950">
                Recent activity
              </h3>
              <p className="text-xs text-ink-500">Latest bookings received</p>
            </div>
            <TrendingUp size={16} className="text-ink-400" />
          </header>
          <div className="divide-y divide-ink-100">
            {loading ? (
              <ListSkeleton />
            ) : recent.length === 0 ? (
              <EmptyRow text="No bookings yet." />
            ) : (
              recent.map((a) => {
                const s = serviceMap[a.service_id];
                return (
                  <div key={a.id} className="flex items-start gap-3 px-6 py-4">
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-lime-300 text-[11px] font-bold text-ink-950">
                      {a.full_name
                        .split(" ")
                        .slice(0, 2)
                        .map((p) => p[0]?.toUpperCase())
                        .join("")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-900">
                        {a.full_name}
                      </p>
                      <p className="truncate text-xs text-ink-500">
                        Booked {s?.name || "a class"} ·{" "}
                        {format(new Date(a.created_at), "MMM d")}
                      </p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ShortcutCard
          to="/admin/services"
          title="Manage classes"
          body="Add, edit, activate, or pause your class catalog."
          icon={Dumbbell}
        />
        <ShortcutCard
          to="/admin/hours"
          title="Edit studio hours"
          body="Set the open hours that drive available booking slots."
          icon={CalendarClock}
        />
        <ShortcutCard
          to="/admin/settings"
          title="Studio settings"
          body="Update contact info, booking notice, and slot interval."
          icon={Users}
        />
      </div>
    </>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  trend,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  accent: string;
  trend: string;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <span className={`grid h-10 w-10 place-items-center rounded-2xl ${accent}`}>
          <Icon size={18} />
        </span>
        <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-600">
          {trend}
        </span>
      </div>
      <p className="mt-5 font-display text-3xl font-semibold tracking-tight text-ink-950">
        {value}
      </p>
      <p className="mt-1 text-xs font-medium text-ink-500">{label}</p>
    </div>
  );
}

function ShortcutCard({
  to,
  title,
  body,
  icon: Icon,
}: {
  to: string;
  title: string;
  body: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      to={to}
      className="card group flex items-start gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-card"
    >
      <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-ink-950 text-lime-300">
        <Icon size={18} />
      </span>
      <div>
        <p className="font-display text-base font-semibold text-ink-950">
          {title}
        </p>
        <p className="mt-1 text-xs text-ink-500">{body}</p>
        <span className="mt-3 inline-flex text-xs font-semibold text-ink-800 group-hover:text-ink-950">
          Open →
        </span>
      </div>
    </Link>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-1 p-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-14 animate-pulse rounded-xl bg-ink-100/70" />
      ))}
    </div>
  );
}

function EmptyRow({ text }: { text: string }) {
  return (
    <div className="px-6 py-8 text-center text-sm text-ink-500">{text}</div>
  );
}
