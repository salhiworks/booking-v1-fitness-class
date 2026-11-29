import { useEffect, useState } from "react";
import { CalendarDays, Loader2, Save } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import type { BusinessHour } from "../../../lib/types";
import { WEEKDAYS } from "../../../lib/availability";
import PageHeader from "../ui/PageHeader";

export default function BusinessHoursPage() {
  const [rows, setRows] = useState<BusinessHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("business_hours")
        .select("*")
        .order("weekday", { ascending: true });
      if (data) {
        // Ensure all 7 days are present in state (display only — existing rows stay editable)
        const byDay = new Map<number, BusinessHour>();
        (data as BusinessHour[]).forEach((r) => byDay.set(r.weekday, r));
        const padded: BusinessHour[] = WEEKDAYS.map(
          (w) =>
            byDay.get(w.value) ?? {
              id: `placeholder-${w.value}`,
              weekday: w.value,
              is_open: w.value !== 0,
              start_time: "09:00:00",
              end_time: "18:00:00",
            }
        );
        setRows(padded);
      }
      setLoading(false);
    })();
  }, []);

  function updateRow(idx: number, patch: Partial<BusinessHour>) {
    setRows((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, ...patch } : r))
    );
    setDirty(true);
  }

  async function save() {
    setSaving(true);
    try {
      for (const r of rows) {
        const payload = {
          weekday: r.weekday,
          is_open: r.is_open,
          start_time: r.start_time,
          end_time: r.end_time,
        };
        if (r.id.startsWith("placeholder-")) {
          await supabase.from("business_hours").insert(payload);
        } else {
          await supabase.from("business_hours").update(payload).eq("id", r.id);
        }
      }
      // re-load to grab real ids
      const { data } = await supabase
        .from("business_hours")
        .select("*")
        .order("weekday", { ascending: true });
      if (data) {
        const byDay = new Map<number, BusinessHour>();
        (data as BusinessHour[]).forEach((r) => byDay.set(r.weekday, r));
        setRows(WEEKDAYS.map((w) => byDay.get(w.value)!).filter(Boolean));
      }
      setDirty(false);
      setSavedAt(new Date());
    } catch (err: any) {
      alert(err?.message ?? "Failed to save business hours.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Schedule"
        title="Business hours"
        description="Define which days you're open and the hours bookings can be made. Changes flow into available booking slots immediately."
        actions={
          <button
            onClick={save}
            disabled={!dirty || saving}
            className="btn-primary disabled:bg-ink-200 disabled:text-ink-500 disabled:shadow-none"
          >
            {saving ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save size={14} /> Save changes
              </>
            )}
          </button>
        }
      />

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-2xl bg-white/70"
            />
          ))}
        </div>
      ) : (
        <div className="card divide-y divide-ink-100">
          {rows.map((row, idx) => {
            const dayLabel =
              WEEKDAYS.find((w) => w.value === row.weekday)?.long || "Day";
            return (
              <div
                key={row.weekday}
                className="grid grid-cols-1 items-center gap-3 px-5 py-4 sm:grid-cols-12"
              >
                <div className="col-span-3 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-ink-950 text-lime-300">
                    <CalendarDays size={16} />
                  </span>
                  <div>
                    <p className="font-display text-base font-semibold text-ink-950">
                      {dayLabel}
                    </p>
                    <p className="text-xs text-ink-500">
                      {row.is_open ? "Studio open" : "Studio closed"}
                    </p>
                  </div>
                </div>

                <div className="col-span-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateRow(idx, { is_open: !row.is_open })}
                    className={`relative h-6 w-11 rounded-full transition ${
                      row.is_open ? "bg-lime-400" : "bg-ink-200"
                    }`}
                    aria-pressed={row.is_open}
                    aria-label={`${dayLabel} open`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        row.is_open ? "left-[22px]" : "left-0.5"
                      }`}
                    />
                  </button>
                  <span className="text-xs font-semibold text-ink-600">
                    {row.is_open ? "Open" : "Closed"}
                  </span>
                </div>

                <div className="col-span-7 grid grid-cols-2 gap-3">
                  <TimeField
                    label="Opens"
                    value={row.start_time}
                    disabled={!row.is_open}
                    onChange={(v) => updateRow(idx, { start_time: v })}
                  />
                  <TimeField
                    label="Closes"
                    value={row.end_time}
                    disabled={!row.is_open}
                    onChange={(v) => updateRow(idx, { end_time: v })}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-xs text-ink-500">
        <span>
          Tip: Booking slots use these hours, your slot interval, and any
          blocked dates.
        </span>
        {savedAt && (
          <span className="text-emerald-700">
            Saved {savedAt.toLocaleTimeString()}
          </span>
        )}
      </div>
    </>
  );
}

function TimeField({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (v: string) => void;
}) {
  // Convert "HH:mm:ss" or "HH:mm" -> "HH:mm" for the input
  const display = (value || "").slice(0, 5);
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input
        type="time"
        className="input disabled:bg-ink-100 disabled:text-ink-400"
        value={display}
        disabled={disabled}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v.length === 5 ? `${v}:00` : v);
        }}
      />
    </label>
  );
}
