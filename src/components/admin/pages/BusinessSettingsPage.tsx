import { useEffect, useId, useState } from "react";
import {
  Building2,
  Clock,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  Sparkles,
  Timer,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import type { BusinessSettings } from "../../../lib/types";
import PageHeader from "../ui/PageHeader";
import { DEFAULT_TIME_ZONE, timeZoneOptions } from "../../../lib/businessTime";

type Form = {
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  slot_interval_minutes: string;
  booking_notice_hours: string;
  time_zone: string;
};

const TZ_REMINDER_KEY = "bookingV1:tzReminderDismissed";

const emptyForm: Form = {
  business_name: "",
  business_email: "",
  business_phone: "",
  business_address: "",
  slot_interval_minutes: "30",
  booking_notice_hours: "2",
  time_zone: DEFAULT_TIME_ZONE,
};

export default function BusinessSettingsPage() {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  // The saved time zone (no row yet = the default the booking flow uses).
  const [savedTimeZone, setSavedTimeZone] = useState<string | null>(
    DEFAULT_TIME_ZONE
  );
  const [tzReminderDismissed, setTzReminderDismissed] = useState(() => {
    try {
      return localStorage.getItem(TZ_REMINDER_KEY) === "1";
    } catch {
      return false;
    }
  });

  function dismissTzReminder() {
    setTzReminderDismissed(true);
    try {
      localStorage.setItem(TZ_REMINDER_KEY, "1");
    } catch {
      // Storage unavailable: hidden for this visit only.
    }
  }

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("business_settings")
        .select("*")
        .limit(1)
        .maybeSingle();
      if (data) {
        setSettings(data as BusinessSettings);
        setForm({
          business_name: data.business_name ?? "",
          business_email: data.business_email ?? "",
          business_phone: data.business_phone ?? "",
          business_address: data.business_address ?? "",
          slot_interval_minutes: String(data.slot_interval_minutes ?? 30),
          booking_notice_hours: String(data.booking_notice_hours ?? 2),
          time_zone: data.time_zone ?? DEFAULT_TIME_ZONE,
        });
        setSavedTimeZone(data.time_zone ?? null);
      }
      setLoading(false);
    })();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      business_name: form.business_name.trim(),
      business_email: form.business_email.trim(),
      business_phone: form.business_phone.trim(),
      business_address: form.business_address.trim(),
      slot_interval_minutes: parseInt(form.slot_interval_minutes, 10) || 30,
      booking_notice_hours: parseInt(form.booking_notice_hours, 10) || 0,
      time_zone: form.time_zone.trim() || DEFAULT_TIME_ZONE,
    };
    let err;
    if (settings) {
      const res = await supabase
        .from("business_settings")
        .update(payload)
        .eq("id", settings.id);
      err = res.error;
    } else {
      const res = await supabase.from("business_settings").insert(payload);
      err = res.error;
      if (!err) {
        const { data } = await supabase
          .from("business_settings")
          .select("*")
          .limit(1)
          .maybeSingle();
        if (data) setSettings(data as BusinessSettings);
      }
    }
    setSaving(false);
    if (err) {
      alert(err.message);
      return;
    }
    setSavedTimeZone(payload.time_zone);
    setSavedAt(new Date());
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-2xl bg-white/70" />
        ))}
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Studio"
        title="Studio settings"
        description="Your studio details power the public site and booking flow. Update them here to keep everything in sync."
      />

      <form onSubmit={save} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="card p-6 lg:col-span-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            Contact
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-ink-950">
            How clients reach you
          </h3>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Studio Name"
              icon={Building2}
              value={form.business_name}
              onChange={(v) => setForm({ ...form, business_name: v })}
              placeholder="Pulse Fitness Studio"
            />
            <Input
              label="Studio Email"
              icon={Mail}
              type="email"
              value={form.business_email}
              onChange={(v) => setForm({ ...form, business_email: v })}
              placeholder="hello@pulsefitness.studio"
            />
            <Input
              label="Studio Phone"
              icon={Phone}
              type="tel"
              value={form.business_phone}
              onChange={(v) => setForm({ ...form, business_phone: v })}
              placeholder="(555) 123‑4567"
            />
            <Input
              label="Studio Address"
              icon={MapPin}
              value={form.business_address}
              onChange={(v) => setForm({ ...form, business_address: v })}
              placeholder="221 Cedar Ave, Suite 3"
            />
          </div>
        </section>

        <section className="card p-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            Booking
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-ink-950">
            Booking rules
          </h3>
          <p className="mt-1 text-xs text-ink-500">
            These affect available time slots on the public booking page.
          </p>

          <div className="mt-5 space-y-4">
            <Input
              label="Slot Interval (minutes)"
              icon={Timer}
              type="number"
              value={form.slot_interval_minutes}
              onChange={(v) =>
                setForm({ ...form, slot_interval_minutes: v })
              }
              placeholder="30"
            />
            <Input
              label="Booking Notice (hours)"
              icon={Clock}
              type="number"
              value={form.booking_notice_hours}
              onChange={(v) =>
                setForm({ ...form, booking_notice_hours: v })
              }
              placeholder="2"
            />
            <div>
              <label className="label" htmlFor="settings-time-zone">Time Zone</label>
              <div className="relative">
                <Globe
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                />
                <select
                  id="settings-time-zone"
                  className="input pl-9"
                  value={form.time_zone}
                  onChange={(e) =>
                    setForm({ ...form, time_zone: e.target.value })
                  }
                >
                  {timeZoneOptions(form.time_zone).map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1.5 text-xs text-ink-500">
                Bookings, availability and booking notice use this time zone.
              </p>
              {savedTimeZone === DEFAULT_TIME_ZONE && !tzReminderDismissed && (
                <p className="mt-1.5 text-xs text-ink-500">
                  Is this your business&apos;s time zone? The sample setup uses{" "}
                  {DEFAULT_TIME_ZONE}. Choose yours so available times and
                  booking notice are right.{" "}
                  <button
                    type="button"
                    onClick={dismissTzReminder}
                    className="font-semibold text-ink-900 underline underline-offset-2 hover:text-ink-700"
                  >
                    It&apos;s correct
                  </button>
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-ink-100 bg-ink-50/50 p-4 text-xs text-ink-600">
            <Sparkles size={14} className="text-lime-600" />
            <p className="mt-2">
              Slot interval controls how often a class can start. Booking notice
              prevents last-minute reservations.
            </p>
          </div>
        </section>

        <div className="lg:col-span-3">
          <div className="flex items-center justify-between rounded-2xl border border-ink-100 bg-white px-5 py-4">
            <p role="status" className="text-xs text-ink-500">
              {savedAt
                ? `Saved ${savedAt.toLocaleTimeString()}`
                : "Changes apply to the public site immediately."}
            </p>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save size={14} /> Save settings
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}

function Input({
  label,
  icon: Icon,
  type = "text",
  value,
  onChange,
  placeholder,
}: {
  label: string;
  icon: LucideIcon;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <Icon
          size={14}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
        />
        <input
          id={id}
          type={type}
          className="input pl-9"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}
