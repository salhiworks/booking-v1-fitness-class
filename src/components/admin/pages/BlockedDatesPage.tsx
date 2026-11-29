import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Calendar, Loader2, Plus, ShieldOff, Trash2 } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import type { BlockedDate } from "../../../lib/types";
import PageHeader from "../ui/PageHeader";
import { combineDateAndTime } from "../../../lib/availability";

export default function BlockedDatesPage() {
  const [items, setItems] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("blocked_dates")
      .select("*")
      .order("blocked_date", { ascending: true });
    if (data) setItems(data as BlockedDate[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return;
    setAdding(true);
    const { error } = await supabase.from("blocked_dates").insert({
      blocked_date: date,
      reason: reason.trim() || null,
    });
    setAdding(false);
    if (error) {
      alert(error.message);
      return;
    }
    setDate("");
    setReason("");
    await load();
  }

  async function remove(id: string) {
    setRemovingId(id);
    const previous = items;
    setItems((p) => p.filter((x) => x.id !== id));
    const { error } = await supabase.from("blocked_dates").delete().eq("id", id);
    setRemovingId(null);
    if (error) {
      setItems(previous);
      alert(error.message);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Time off"
        title="Blocked dates"
        description="Block specific dates from booking — holidays, studio events, or coach time off. These dates won't be available to clients."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={add}
          className="card h-fit p-6 lg:sticky lg:top-24"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            Add a blocked date
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-ink-950">
            Pick a date to block
          </h3>

          <div className="mt-5 space-y-3">
            <div>
              <label className="label" htmlFor="blocked-date">Date</label>
              <div className="relative">
                <Calendar
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                />
                <input
                  id="blocked-date"
                  type="date"
                  required
                  className="input pl-9"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="blocked-reason">Reason (optional)</label>
              <input
                id="blocked-reason"
                className="input"
                placeholder="Studio closed for renovation"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={120}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={adding || !date}
            className="btn-primary mt-5 w-full disabled:bg-ink-200 disabled:text-ink-500 disabled:shadow-none"
          >
            {adding ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Adding...
              </>
            ) : (
              <>
                <Plus size={14} /> Block this date
              </>
            )}
          </button>
        </form>

        <div className="lg:col-span-2">
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-2xl bg-white/70"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="card flex flex-col items-center px-8 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ink-950 text-lime-300">
                <ShieldOff size={22} />
              </span>
              <p className="mt-5 font-display text-2xl font-semibold text-ink-950">
                No blocked dates
              </p>
              <p className="mt-1 max-w-md text-sm text-ink-500">
                When you block a date, clients won&apos;t be able to book on
                that day.
              </p>
            </div>
          ) : (
            <ul className="card divide-y divide-ink-100">
              {items.map((b) => {
                const d = combineDateAndTime(b.blocked_date, "00:00:00");
                return (
                  <li
                    key={b.id}
                    className="flex items-center justify-between gap-3 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-ink-100 text-ink-700">
                        <span className="font-display text-sm font-bold">
                          {format(d, "d")}
                        </span>
                      </div>
                      <div>
                        <p className="font-display text-base font-semibold text-ink-950">
                          {format(d, "EEEE, MMM d, yyyy")}
                        </p>
                        <p className="text-xs text-ink-500">
                          {b.reason || "No reason given"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => remove(b.id)}
                      disabled={removingId === b.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                    >
                      {removingId === b.id ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Trash2 size={12} />
                      )}
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
