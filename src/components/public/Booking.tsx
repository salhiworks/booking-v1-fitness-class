import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  User,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { format } from "date-fns";
import { supabase } from "../../lib/supabase";
import { studioImages } from "../../lib/imageMap";
import {
  formatDateISO,
  formatTimeDB,
  generateTimeSlots,
  isDateSelectable,
  WEEKDAYS,
} from "../../lib/availability";
import { formatCurrency, formatDuration } from "../../lib/format";
import {
  businessNow,
  businessToday,
  resolveTimeZone,
} from "../../lib/businessTime";
import type {
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from "../../lib/types";

type Props = {
  services: Service[];
  settings: BusinessSettings | null;
  loadFailed?: boolean;
  // The catalog tables don't exist yet (fresh database, setup SQL not run).
  catalogMissing?: boolean;
  onRetryLoad?: () => void;
};

type Notice = { title: string; body?: string; onRetry?: () => void };

const LOAD_ERROR = "We couldn't load the available times. Please try again.";

// Setup messages for the site owner: a fresh database vs an older one.
const FRESH_DATABASE: Notice = {
  title: "Online booking isn't set up yet.",
  body: "Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor.",
};
const OUTDATED_DATABASE: Notice = {
  title: "Online booking needs a database update.",
  body: 'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.',
};

type Step = 1 | 2 | 3 | 4;

export default function Booking({
  services,
  settings,
  loadFailed = false,
  catalogMissing = false,
  onRetryLoad,
}: Props) {
  // The business time zone; null = settings row without a valid time_zone.
  const zone = resolveTimeZone(settings);
  const [step, setStep] = useState<Step>(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Availability data
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [blocked, setBlocked] = useState<BlockedDate[]>([]);
  const [loadingAvail, setLoadingAvail] = useState(false);
  const [availFailed, setAvailFailed] = useState(false);
  const [availAttempt, setAvailAttempt] = useState(0);

  // Calendar month being viewed
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const d = zone ? businessToday(zone) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // Load availability once a service is selected
  useEffect(() => {
    if (!selectedService) return;
    let active = true;
    (async () => {
      setLoadingAvail(true);
      setAvailFailed(false);
      try {
        const [hoursRes, blockedRes] = await Promise.all([
          supabase.from("business_hours").select("*"),
          supabase.from("blocked_dates").select("*"),
        ]);
        if (!active) return;
        if (hoursRes.error || blockedRes.error) setAvailFailed(true);
        if (hoursRes.data) setHours(hoursRes.data as BusinessHour[]);
        if (blockedRes.data) setBlocked(blockedRes.data as BlockedDate[]);
      } catch {
        if (active) setAvailFailed(true);
      } finally {
        if (active) setLoadingAvail(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [selectedService, availAttempt]);

  function retryLoad() {
    if (loadFailed) onRetryLoad?.();
    setAvailAttempt((n) => n + 1);
  }

  // Shown instead of the class times: never "all times free" on an error.
  const bookingNotice: Notice | null =
    catalogMissing
      ? FRESH_DATABASE
      : loadFailed || availFailed
      ? { title: LOAD_ERROR, onRetry: retryLoad }
      : !zone
      ? settings?.time_zone === undefined
        ? OUTDATED_DATABASE
        : {
            title: "Online booking isn't set up yet.",
            body: "Site owner: choose your business time zone in the dashboard Settings.",
          }
      : null;

  // Group classes: several students may request the same class, so existing
  // requests never remove a class time. Visitors cannot read bookings at all.

  const slots = useMemo<TimeSlot[]>(() => {
    if (!selectedService || !selectedDate || !zone) return [];
    return generateTimeSlots({
      date: selectedDate,
      service: selectedService,
      hours,
      settings,
      blocked,
      now: businessNow(zone),
    });
  }, [selectedService, selectedDate, hours, settings, blocked, zone]);

  // ---- handlers ----
  function pickService(s: Service) {
    setSelectedService(s);
    setSelectedDate(null);
    setSelectedSlot(null);
    setStep(2);
    setTimeout(() => {
      document
        .getElementById("book")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  function pickDate(date: Date) {
    setSelectedDate(date);
    setSelectedSlot(null);
  }

  function pickSlot(slot: TimeSlot) {
    setSelectedSlot(slot);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService || !selectedDate || !selectedSlot) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service_id: selectedService.id,
        appointment_date: formatDateISO(selectedSlot.start),
        start_time: formatTimeDB(selectedSlot.start),
        end_time: formatTimeDB(selectedSlot.end),
        status: "pending" as const,
        notes: form.notes.trim() || null,
      };
      // IMPORTANT: insert only — do NOT chain .select() (public can insert but not read).
      const { error } = await supabase.from("appointments").insert(payload);
      if (error) {
        if (error.code === "23P01") {
          setSubmitError(
            error.message || "That time was just booked. Please choose another time."
          );
          setSelectedSlot(null);
          setStep(2);
          return;
        }
        setSubmitError(error.message || "Something went wrong. Please try again.");
        return;
      }
      setStep(4);
    } catch (err: any) {
      setSubmitError(err?.message ?? "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setStep(1);
    setSelectedService(null);
    setSelectedDate(null);
    setSelectedSlot(null);
    setForm({ full_name: "", email: "", phone: "", notes: "" });
    setSubmitError(null);
  }

  // ---- render ----
  return (
    <section
      id="book"
      className="relative overflow-hidden bg-ink-950 py-24 text-white sm:py-32"
    >
      <div className="absolute inset-0 -z-10">
        <img
          src={studioImages.bookingAccent}
          alt=""
          className="h-full w-full object-cover opacity-25"
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/95 via-ink-950/90 to-ink-950" />
        <div className="absolute -top-20 right-1/4 h-72 w-72 rounded-full bg-lime-500/20 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="chip-dark">
              <CalendarCheck size={12} /> Booking
            </span>
            <h2 className="mt-4 max-w-2xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Reserve your fitness class
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-white/65">
              Pick a class, choose a time that works, and request your spot.
              Confirmation comes to your inbox.
            </p>
          </div>
          <Stepper step={step} />
        </header>

        <div className="mt-12">
          <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white text-ink-900 shadow-2xl shadow-black/40">
            {step === 1 && (
              <Step1
                services={services}
                onPick={pickService}
                selected={selectedService}
                loadNotice={
                  catalogMissing
                    ? FRESH_DATABASE
                    : loadFailed
                    ? { title: LOAD_ERROR, onRetry: retryLoad }
                    : null
                }
              />
            )}
            {step === 2 && selectedService && (
              <Step2
                service={selectedService}
                viewMonth={viewMonth}
                setViewMonth={setViewMonth}
                hours={hours}
                blocked={blocked}
                selectedDate={selectedDate}
                pickDate={pickDate}
                slots={slots}
                selectedSlot={selectedSlot}
                pickSlot={pickSlot}
                loading={loadingAvail}
                onBack={() => setStep(1)}
                onContinue={() => {
                  setSubmitError(null);
                  setStep(3);
                }}
                timeZone={zone}
                notice={submitError}
                bookingNotice={bookingNotice}
              />
            )}
            {step === 3 && selectedService && selectedSlot && (
              <Step3
                form={form}
                setForm={setForm}
                service={selectedService}
                slot={selectedSlot}
                submitting={submitting}
                submitError={submitError}
                onBack={() => setStep(2)}
                onSubmit={handleSubmit}
              />
            )}
            {step === 4 && selectedService && selectedSlot && (
              <Step4
                service={selectedService}
                slot={selectedSlot}
                form={form}
                settings={settings}
                onReset={reset}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// =============================================================
// Stepper
// =============================================================
function Stepper({ step }: { step: Step }) {
  const items = [
    { n: 1, label: "Choose class" },
    { n: 2, label: "Pick a time" },
    { n: 3, label: "Your details" },
    { n: 4, label: "Requested" },
  ];
  return (
    <ol className="flex flex-wrap gap-2">
      {items.map((it) => {
        const done = step > it.n;
        const active = step === it.n;
        return (
          <li
            key={it.n}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur ${
              active
                ? "border-lime-300/60 bg-lime-300/10 text-lime-200"
                : done
                ? "border-white/15 bg-white/10 text-white/85"
                : "border-white/10 bg-white/5 text-white/45"
            }`}
          >
            <span
              className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${
                active
                  ? "bg-lime-300 text-ink-950"
                  : done
                  ? "bg-white/20 text-white"
                  : "bg-white/10 text-white/60"
              }`}
            >
              {done ? <CheckCircle2 size={12} /> : it.n}
            </span>
            {it.label}
          </li>
        );
      })}
    </ol>
  );
}

// =============================================================
// Step 1 — Choose service
// =============================================================
function Step1({
  services,
  onPick,
  selected,
  loadNotice,
}: {
  services: Service[];
  selected: Service | null;
  onPick: (s: Service) => void;
  loadNotice: Notice | null;
}) {
  return (
    <div className="p-6 sm:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
        <Sparkles size={14} className="text-lime-600" />
        Step 1 · Choose your class
      </div>
      <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">
        Which session are you booking?
      </h3>
      <p className="mt-1 max-w-xl text-sm text-ink-500">
        Pick the format that fits today. You can always switch on your next
        booking.
      </p>

      {loadNotice ? (
        <div className="mt-8">
          <EmptyState {...loadNotice} />
        </div>
      ) : services.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
          Classes will appear here once the studio publishes them.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const active = selected?.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => onPick(s)}
                className={`group relative flex h-full flex-col rounded-2xl border p-5 text-left transition ${
                  active
                    ? "border-ink-950 bg-ink-950 text-white shadow-card"
                    : "border-ink-200 bg-white hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-card"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1 rounded-full border border-current/20 bg-current/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                    {formatDuration(s.duration_minutes)}
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      active ? "text-lime-300" : "text-ink-950"
                    }`}
                  >
                    {formatCurrency(s.price)}
                  </span>
                </div>
                <p className="mt-4 font-display text-lg font-semibold leading-tight">
                  {s.name}
                </p>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    active ? "text-white/70" : "text-ink-500"
                  }`}
                >
                  {s.description ||
                    "A focused, coach-led training session for steady progress."}
                </p>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold">
                  {active ? "Selected" : "Choose this class"}
                  <ArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// =============================================================
// Step 2 — Calendar + slots
// =============================================================
function Step2(props: {
  service: Service;
  viewMonth: Date;
  setViewMonth: (d: Date) => void;
  hours: BusinessHour[];
  blocked: BlockedDate[];
  selectedDate: Date | null;
  pickDate: (d: Date) => void;
  slots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  pickSlot: (s: TimeSlot) => void;
  loading: boolean;
  onBack: () => void;
  onContinue: () => void;
  timeZone: string | null;
  notice?: string | null;
  bookingNotice: Notice | null;
}) {
  const {
    service,
    viewMonth,
    setViewMonth,
    hours,
    blocked,
    selectedDate,
    pickDate,
    slots,
    selectedSlot,
    pickSlot,
    loading,
    onBack,
    onContinue,
    timeZone,
    notice,
    bookingNotice,
  } = props;

  const today = timeZone ? businessToday(timeZone) : new Date();
  today.setHours(0, 0, 0, 0);

  function shiftMonth(delta: number) {
    setViewMonth(
      new Date(viewMonth.getFullYear(), viewMonth.getMonth() + delta, 1)
    );
  }

  const cells = useMemo(() => buildMonthCells(viewMonth), [viewMonth]);
  const monthLabel = format(viewMonth, "MMMM yyyy");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5">
      {/* Calendar */}
      <div className="border-b border-ink-100 p-6 sm:p-10 lg:col-span-3 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
          <CalendarIcon size={14} className="text-lime-600" />
          Step 2 · Pick a date and time
        </div>
        <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink-950">
          When works for you?
        </h3>
        <p className="mt-1 text-sm text-ink-500">
          Available slots respect studio hours, blocked dates, and existing
          bookings.
        </p>

        <div className="mt-6 rounded-2xl border border-ink-100 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="grid h-9 w-9 place-items-center rounded-full border border-ink-200 hover:bg-ink-100"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <p className="font-display text-lg font-semibold tracking-tight text-ink-950">
              {monthLabel}
            </p>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="grid h-9 w-9 place-items-center rounded-full border border-ink-200 hover:bg-ink-100"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wider text-ink-400">
            {WEEKDAYS.map((d) => (
              <div key={d.value} className="py-2">
                {d.short}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((cell, i) => {
              if (!cell) return <div key={i} />;
              const date = cell;
              const isPast = date < today;
              const sameMonth = date.getMonth() === viewMonth.getMonth();
              const selectable =
                !isPast &&
                sameMonth &&
                isDateSelectable({ date, hours, blocked });
              const isSelected =
                selectedDate &&
                formatDateISO(selectedDate) === formatDateISO(date);
              const isToday =
                formatDateISO(today) === formatDateISO(date);

              return (
                <button
                  key={i}
                  type="button"
                  disabled={!selectable}
                  onClick={() => pickDate(date)}
                  className={`relative aspect-square rounded-xl text-sm font-semibold transition ${
                    isSelected
                      ? "bg-ink-950 text-white shadow-card"
                      : selectable
                      ? "bg-white text-ink-900 hover:bg-ink-100"
                      : "cursor-not-allowed bg-transparent text-ink-300 line-through"
                  }`}
                >
                  {date.getDate()}
                  {isToday && !isSelected && (
                    <span className="absolute inset-x-0 bottom-1 mx-auto block h-1 w-1 rounded-full bg-lime-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Slots */}
      <div className="flex flex-col p-6 sm:p-10 lg:col-span-2">
        <div className="rounded-2xl border border-ink-100 bg-ink-50/60 p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink-950 text-lime-300">
              <Clock size={18} />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                Booking
              </p>
              <p className="font-display text-base font-semibold text-ink-950">
                {service.name}
              </p>
              <p className="text-xs text-ink-500">
                {formatDuration(service.duration_minutes)} ·{" "}
                {formatCurrency(service.price)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex-1">
          {notice && (
            <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {notice}
            </div>
          )}
          {bookingNotice ? (
            <EmptyState {...bookingNotice} />
          ) : !selectedDate ? (
            <EmptyState
              title="Pick a date"
              body="Select an available day on the left to view open class times."
            />
          ) : loading ? (
            <Loading />
          ) : slots.length === 0 ? (
            <EmptyState
              title="No times on this date"
              body="That date has no open class times or is outside our studio hours. Try another day."
            />
          ) : (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                {format(selectedDate, "EEEE, MMM d")} · {slots.length} times
              </p>
              <div className="mt-3 grid max-h-[300px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                {slots.map((s) => {
                  const active =
                    selectedSlot &&
                    selectedSlot.start.getTime() === s.start.getTime();
                  return (
                    <button
                      key={s.start.toISOString()}
                      type="button"
                      onClick={() => pickSlot(s)}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                        active
                          ? "border-ink-950 bg-ink-950 text-white shadow-card"
                          : "border-ink-200 bg-white text-ink-800 hover:border-ink-400"
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-2">
          <button type="button" onClick={onBack} className="btn-ghost">
            <ArrowLeft size={14} /> Back
          </button>
          <button
            type="button"
            disabled={!selectedSlot || !!bookingNotice}
            onClick={onContinue}
            className="btn-primary disabled:bg-ink-200 disabled:text-ink-400 disabled:shadow-none"
          >
            Continue
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

// =============================================================
// Step 3 — Details
// =============================================================
function Step3({
  form,
  setForm,
  service,
  slot,
  submitting,
  submitError,
  onBack,
  onSubmit,
}: {
  form: { full_name: string; email: string; phone: string; notes: string };
  setForm: React.Dispatch<
    React.SetStateAction<{
      full_name: string;
      email: string;
      phone: string;
      notes: string;
    }>
  >;
  service: Service;
  slot: TimeSlot;
  submitting: boolean;
  submitError: string | null;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const valid =
    form.full_name.trim().length > 1 &&
    /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email) &&
    form.phone.trim().length >= 6;

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-5">
      <div className="p-6 sm:p-10 lg:col-span-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
          <User size={14} className="text-lime-600" />
          Step 3 · Your details
        </div>
        <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink-950">
          Tell us who&apos;s coming
        </h3>
        <p className="mt-1 text-sm text-ink-500">
          We&apos;ll send you a confirmation and a reminder before class.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="booking-full-name"
            label="Full name"
            icon={User}
            placeholder="Jordan Hayes"
            value={form.full_name}
            onChange={(v) => setForm((f) => ({ ...f, full_name: v }))}
            autoComplete="name"
          />
          <Field
            id="booking-email"
            label="Email"
            icon={Mail}
            type="email"
            placeholder="jordan@example.com"
            value={form.email}
            onChange={(v) => setForm((f) => ({ ...f, email: v }))}
            autoComplete="email"
          />
          <Field
            id="booking-phone"
            label="Phone"
            icon={Phone}
            type="tel"
            placeholder="(555) 123‑4567"
            value={form.phone}
            onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
            autoComplete="tel"
          />
          <div className="sm:col-span-2">
            <label htmlFor="booking-notes" className="label">Anything we should know (optional)</label>
            <textarea
              id="booking-notes"
              className="input min-h-[110px] resize-none"
              placeholder="Injuries to work around, first time at the studio, etc."
              value={form.notes}
              onChange={(e) =>
                setForm((f) => ({ ...f, notes: e.target.value }))
              }
              maxLength={500}
            />
          </div>
        </div>

        {submitError && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          <button type="button" onClick={onBack} className="btn-ghost">
            <ArrowLeft size={14} /> Back
          </button>
          <button
            type="submit"
            disabled={!valid || submitting}
            className="btn-primary disabled:bg-ink-200 disabled:text-ink-400 disabled:shadow-none"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Sending request...
              </>
            ) : (
              <>
                Request my spot
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>

      <aside className="border-t border-ink-100 bg-ink-50/60 p-6 sm:p-10 lg:col-span-2 lg:border-l lg:border-t-0">
        <Summary service={service} slot={slot} />
      </aside>
    </form>
  );
}

function Field({
  id,
  label,
  icon: Icon,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string;
  label: string;
  icon: LucideIcon;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <Icon
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
        />
        <input
          id={id}
          type={type}
          required
          className="input pl-10"
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}

function Summary({ service, slot }: { service: Service; slot: TimeSlot }) {
  return (
    <div className="sticky top-24 rounded-2xl border border-ink-100 bg-white p-5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
        Appointment summary
      </p>
      <p className="mt-2 font-display text-xl font-semibold text-ink-950">
        {service.name}
      </p>
      <div className="mt-4 space-y-3 text-sm">
        <Row label="Date" value={format(slot.start, "EEEE, MMM d, yyyy")} />
        <Row
          label="Time"
          value={`${format(slot.start, "h:mm a")} – ${format(slot.end, "h:mm a")}`}
        />
        <Row label="Duration" value={formatDuration(service.duration_minutes)} />
        <Row label="Price" value={formatCurrency(service.price)} highlight />
      </div>
      <p className="mt-5 text-xs leading-relaxed text-ink-500">
        You&apos;ll receive a confirmation by email. Need to reschedule? Just
        reply to the email and our team will help.
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-ink-500">{label}</span>
      <span
        className={`text-right font-semibold ${
          highlight ? "text-lg text-ink-950" : "text-ink-900"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

// =============================================================
// Step 4 — Confirmation
// =============================================================
function Step4({
  service,
  slot,
  form,
  settings,
  onReset,
}: {
  service: Service;
  slot: TimeSlot;
  form: { full_name: string; email: string; phone: string; notes: string };
  settings: BusinessSettings | null;
  onReset: () => void;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5">
      <div role="status" className="bg-ink-950 p-8 text-white sm:p-12 lg:col-span-2">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime-300 text-ink-950">
          <CheckCircle2 size={24} />
        </span>
        <h3 className="mt-6 font-display text-3xl font-semibold tracking-tight">
          Request received.
        </h3>
        <p className="mt-2 text-white/70">
          Thanks, {form.full_name.split(" ")[0]}. We&apos;ve received your
          request and our team will confirm by email shortly.
        </p>
        <div className="mt-8 space-y-3 text-sm">
          <ConfirmRow label="Class" value={service.name} />
          <ConfirmRow
            label="Date"
            value={format(slot.start, "EEEE, MMM d, yyyy")}
          />
          <ConfirmRow
            label="Time"
            value={`${format(slot.start, "h:mm a")} – ${format(slot.end, "h:mm a")}`}
          />
          <ConfirmRow label="Email" value={form.email} />
        </div>
      </div>

      <div className="p-8 sm:p-12 lg:col-span-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
          What happens next
        </p>
        <ol className="mt-4 space-y-4 text-sm">
          {[
            "We'll email a confirmation within the hour.",
            "Arrive 5 minutes before class. Bring water and a smile.",
            "We provide all the equipment — just dress to move.",
          ].map((t, i) => (
            <li
              key={i}
              className="flex items-start gap-3 rounded-2xl border border-ink-100 bg-white p-4"
            >
              <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full bg-ink-950 text-xs font-bold text-lime-300">
                {i + 1}
              </span>
              <span className="text-ink-700">{t}</span>
            </li>
          ))}
        </ol>

        {settings?.business_address && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-ink-100 bg-ink-50/50 p-4 text-sm text-ink-700">
            <MapPin size={16} className="mt-0.5 text-lime-600" />
            <div>
              <p className="font-semibold text-ink-900">
                {settings.business_name || "Pulse Fitness"}
              </p>
              <p>{settings.business_address}</p>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="button" onClick={onReset} className="btn-primary">
            Book another class
            <ArrowRight size={16} />
          </button>
          <a href="#classes" className="btn-outline">
            Back to classes
          </a>
        </div>
      </div>
    </div>
  );
}

function ConfirmRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
      <span className="text-white/55">{label}</span>
      <span className="text-right font-semibold">{value}</span>
    </div>
  );
}

// =============================================================
// Helpers
// =============================================================
function EmptyState({ title, body, onRetry }: Notice) {
  return (
    <div className="grid h-full place-items-center rounded-2xl border border-dashed border-ink-200 bg-white p-6 text-center">
      <div>
        <p className="font-display text-lg font-semibold text-ink-900">
          {title}
        </p>
        {body && <p className="mt-1 text-xs text-ink-500">{body}</p>}
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-outline mt-4">
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="grid h-full place-items-center">
      <div className="flex items-center gap-2 text-sm text-ink-500">
        <Loader2 size={16} className="animate-spin" /> Loading availability...
      </div>
    </div>
  );
}

function buildMonthCells(viewMonth: Date): (Date | null)[] {
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const out: (Date | null)[] = [];
  for (let i = 0; i < firstDay; i++) out.push(null);
  for (let d = 1; d <= daysInMonth; d++) out.push(new Date(year, month, d));
  while (out.length % 7 !== 0) out.push(null);
  return out;
}
