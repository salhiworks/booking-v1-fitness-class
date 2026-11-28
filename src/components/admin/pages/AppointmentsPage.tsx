import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  CalendarClock,
  Loader2,
  Mail,
  Phone,
  Search,
  StickyNote,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import type {
  Appointment,
  AppointmentStatus,
  Service,
} from "../../../lib/types";
import { combineDateAndTime } from "../../../lib/availability";
import PageHeader from "../ui/PageHeader";
import StatusBadge from "../ui/StatusBadge";
import Drawer from "../ui/Drawer";

const STATUSES: AppointmentStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
];

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | AppointmentStatus>("all");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<Appointment | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [a, s] = await Promise.all([
        supabase
          .from("appointments")
          .select("*")
          .order("appointment_date", { ascending: false })
          .order("start_time", { ascending: false }),
        supabase.from("services").select("*"),
      ]);
      if (cancelled) return;
      if (a.data) setAppointments(a.data as Appointment[]);
      if (s.data) setServices(s.data as Service[]);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const serviceMap = useMemo(
    () => Object.fromEntries(services.map((s) => [s.id, s])),
    [services]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appointments.filter((a) => {
      if (filter !== "all" && a.status !== filter) return false;
      if (!q) return true;
      const haystack = `${a.full_name} ${a.email} ${a.phone} ${
        serviceMap[a.service_id]?.name ?? ""
      }`.toLowerCase();
      return haystack.includes(q);
    });
  }, [appointments, filter, query, serviceMap]);

  const counts = useMemo(() => {
    const out: Record<string, number> = { all: appointments.length };
    for (const s of STATUSES) out[s] = 0;
    for (const a of appointments) out[a.status] = (out[a.status] || 0) + 1;
    return out;
  }, [appointments]);

  async function updateStatus(a: Appointment, status: AppointmentStatus) {
    setUpdating(true);
    const previous = a.status;
    setAppointments((prev) =>
      prev.map((x) => (x.id === a.id ? { ...x, status } : x))
    );
    if (active?.id === a.id) setActive({ ...a, status });
    const { error } = await supabase
      .from("appointments")
      .update({ status })
      .eq("id", a.id);
    if (error) {
      // revert
      setAppointments((prev) =>
        prev.map((x) => (x.id === a.id ? { ...x, status: previous } : x))
      );
      setActive((cur) => (cur?.id === a.id ? { ...cur, status: previous } : cur));
      alert(
        error.code === "23P01"
          ? "This time overlaps another booking."
          : `Failed to update: ${error.message}`
      );
    }
    setUpdating(false);
  }

  return (
    <>
      <PageHeader
        eyebrow="Schedule"
        title="Appointments"
        description="Every booking received through the public site, in one place."
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-ink-100 bg-white p-1 shadow-soft">
          {(["all", ...STATUSES] as const).map((s) => {
            const active = filter === s;
            return (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                  active
                    ? "bg-ink-950 text-white"
                    : "text-ink-700 hover:bg-ink-100"
                }`}
              >
                {s}
                <span
                  className={`ml-1.5 rounded-full px-1.5 text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-ink-100 text-ink-600"
                  }`}
                >
                  {counts[s] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, class..."
            className="input pl-9 sm:w-80"
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="hidden grid-cols-12 gap-3 border-b border-ink-100 bg-ink-50/60 px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-ink-500 sm:grid">
          <div className="col-span-3">Client</div>
          <div className="col-span-3">Class</div>
          <div className="col-span-3">When</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>

        {loading ? (
          <div className="space-y-1 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-ink-100/70" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <CalendarClock size={26} className="mx-auto text-ink-300" />
            <p className="mt-3 font-display text-lg font-semibold text-ink-900">
              No appointments yet
            </p>
            <p className="mt-1 text-sm text-ink-500">
              When clients book a class, you&apos;ll see it here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-ink-100">
            {filtered.map((a) => {
              const s = serviceMap[a.service_id];
              const start = combineDateAndTime(a.appointment_date, a.start_time);
              return (
                <li
                  key={a.id}
                  className="grid cursor-pointer grid-cols-1 gap-3 px-6 py-4 transition hover:bg-ink-50/40 sm:grid-cols-12 sm:items-center"
                  onClick={() => setActive(a)}
                >
                  <div className="col-span-3 flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-lime-300 text-[11px] font-bold text-ink-950">
                      {a.full_name
                        .split(" ")
                        .slice(0, 2)
                        .map((p) => p[0]?.toUpperCase())
                        .join("")}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink-900">
                        {a.full_name}
                      </p>
                      <p className="truncate text-xs text-ink-500">{a.email}</p>
                    </div>
                  </div>
                  <div className="col-span-3 text-sm text-ink-700">
                    <p className="font-semibold">{s?.name || "Class"}</p>
                    <p className="text-xs text-ink-500">
                      {s?.duration_minutes ?? "—"} min
                    </p>
                  </div>
                  <div className="col-span-3 text-sm text-ink-700">
                    <p className="font-semibold">
                      {format(start, "EEE, MMM d")}
                    </p>
                    <p className="text-xs text-ink-500">
                      {format(start, "h:mm a")}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="col-span-1 text-right">
                    <span className="text-xs font-semibold text-ink-600">
                      View →
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Drawer
        open={!!active}
        onClose={() => setActive(null)}
        title={active?.full_name || "Appointment"}
        subtitle={active ? format(new Date(active.created_at), "PPp") : ""}
        footer={
          active && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] uppercase tracking-wider text-ink-500">
                Update status
              </p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    disabled={updating || active.status === s}
                    onClick={() => updateStatus(active, s)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      active.status === s
                        ? "bg-ink-950 text-white"
                        : "border border-ink-200 text-ink-700 hover:bg-ink-100"
                    } disabled:cursor-not-allowed`}
                  >
                    {updating && active.status !== s ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      s
                    )}
                  </button>
                ))}
              </div>
            </div>
          )
        }
      >
        {active && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-ink-100 bg-ink-50/40 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                Class
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-ink-950">
                {serviceMap[active.service_id]?.name || "Class"}
              </p>
              <p className="mt-2 text-sm text-ink-700">
                {format(
                  combineDateAndTime(active.appointment_date, active.start_time),
                  "EEEE, MMM d, yyyy · h:mm a"
                )}{" "}
                –{" "}
                {format(
                  combineDateAndTime(active.appointment_date, active.end_time),
                  "h:mm a"
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <DetailRow icon={Mail} label="Email" value={active.email} />
              <DetailRow icon={Phone} label="Phone" value={active.phone} />
              {active.notes && (
                <DetailRow
                  icon={StickyNote}
                  label="Notes"
                  value={active.notes}
                />
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-ink-100 bg-white p-3.5">
      <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-ink-100 text-ink-700">
        <Icon size={14} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
          {label}
        </p>
        <p className="mt-0.5 break-words text-sm text-ink-900">{value}</p>
      </div>
    </div>
  );
}
