import { useEffect, useState } from "react";
import {
  Clock,
  DollarSign,
  Dumbbell,
  Loader2,
  Pencil,
  Plus,
  Power,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import type { Service } from "../../../lib/types";
import PageHeader from "../ui/PageHeader";
import Drawer from "../ui/Drawer";
import { formatCurrency, formatDuration } from "../../../lib/format";

type FormState = {
  name: string;
  description: string;
  duration_minutes: string;
  price: string;
  is_active: boolean;
};

const emptyForm: FormState = {
  name: "",
  description: "",
  duration_minutes: "45",
  price: "25",
  is_active: true,
};

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("services")
      .select("*")
      .order("created_at", { ascending: true });
    if (data) setServices(data as Service[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setDrawerOpen(true);
  }

  function openEdit(s: Service) {
    setEditing(s);
    setForm({
      name: s.name,
      description: s.description ?? "",
      duration_minutes: String(s.duration_minutes),
      price: String(s.price),
      is_active: s.is_active,
    });
    setDrawerOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      duration_minutes: parseInt(form.duration_minutes, 10) || 30,
      price: parseFloat(form.price) || 0,
      is_active: form.is_active,
    };
    let err;
    if (editing) {
      const res = await supabase
        .from("services")
        .update(payload)
        .eq("id", editing.id);
      err = res.error;
    } else {
      const res = await supabase.from("services").insert(payload);
      err = res.error;
    }
    setSaving(false);
    if (err) {
      alert(err.message);
      return;
    }
    setDrawerOpen(false);
    await load();
  }

  async function toggleActive(s: Service) {
    setTogglingId(s.id);
    setServices((prev) =>
      prev.map((x) => (x.id === s.id ? { ...x, is_active: !s.is_active } : x))
    );
    const { error } = await supabase
      .from("services")
      .update({ is_active: !s.is_active })
      .eq("id", s.id);
    if (error) {
      setServices((prev) =>
        prev.map((x) => (x.id === s.id ? { ...x, is_active: s.is_active } : x))
      );
      alert(error.message);
    }
    setTogglingId(null);
  }

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="Classes & services"
        description="Add new classes, edit details, or pause anything you're not running this term. Active classes appear on the public site."
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> New class
          </button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl bg-white/70" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="card flex flex-col items-center px-8 py-16 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ink-950 text-lime-300">
            <Dumbbell size={22} />
          </span>
          <p className="mt-5 font-display text-2xl font-semibold text-ink-950">
            Add your first class
          </p>
          <p className="mt-1 max-w-md text-sm text-ink-500">
            Your studio doesn&apos;t have any classes yet. Add one and it will
            appear on the booking site.
          </p>
          <button onClick={openCreate} className="btn-primary mt-6">
            <Plus size={16} /> New class
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <article
              key={s.id}
              className={`card flex flex-col p-5 transition ${
                s.is_active ? "" : "opacity-75"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`badge ${
                      s.is_active
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-ink-200 bg-ink-100 text-ink-600"
                    }`}
                  >
                    {s.is_active ? "Active" : "Paused"}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-semibold text-ink-950">
                    {s.name}
                  </h3>
                </div>
                <button
                  onClick={() => openEdit(s)}
                  className="rounded-full border border-ink-200 p-2 text-ink-700 hover:bg-ink-100"
                  aria-label="Edit"
                  title="Edit class"
                >
                  <Pencil size={14} />
                </button>
              </div>
              <p className="mt-2 line-clamp-3 text-sm text-ink-600">
                {s.description || "No description yet."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className="chip">
                  <Clock size={11} />
                  {formatDuration(s.duration_minutes)}
                </span>
                <span className="chip">
                  <DollarSign size={11} />
                  {formatCurrency(s.price)}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-ink-100 pt-4">
                <button
                  onClick={() => openEdit(s)}
                  className="text-xs font-semibold text-ink-700 hover:text-ink-950"
                >
                  Edit details
                </button>
                <button
                  onClick={() => toggleActive(s)}
                  disabled={togglingId === s.id}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    s.is_active
                      ? "border border-ink-200 text-ink-700 hover:bg-ink-100"
                      : "bg-ink-950 text-white hover:bg-ink-800"
                  }`}
                >
                  {togglingId === s.id ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Power size={12} />
                  )}
                  {s.is_active ? "Pause" : "Activate"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? "Edit class" : "New class"}
        subtitle={
          editing
            ? "Updates apply immediately to the public site."
            : "Add a class clients can book."
        }
        footer={
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-ink-500">
              {form.is_active
                ? "Will be visible on the public site."
                : "Saved as paused — hidden from booking page."}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button
                form="service-form"
                type="submit"
                disabled={saving || !form.name.trim()}
                className="btn-primary"
              >
                {saving ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Saving...
                  </>
                ) : (
                  "Save class"
                )}
              </button>
            </div>
          </div>
        }
      >
        <form id="service-form" onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label" htmlFor="service-name">Class name</label>
            <input
              id="service-name"
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="HIIT Fitness Class"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="service-description">Short description</label>
            <textarea
              id="service-description"
              className="input min-h-[110px] resize-none"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="A coach-led conditioning session focused on technique and intensity."
              maxLength={400}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="service-duration">Duration (minutes)</label>
              <input
                id="service-duration"
                type="number"
                min={5}
                step={5}
                className="input"
                value={form.duration_minutes}
                onChange={(e) =>
                  setForm({ ...form, duration_minutes: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="service-price">Price</label>
              <input
                id="service-price"
                type="number"
                min={0}
                step="0.01"
                className="input"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-ink-100 bg-ink-50/40 p-4">
            <div>
              <p className="text-sm font-semibold text-ink-900">
                Visible on public booking page
              </p>
              <p className="text-xs text-ink-500">
                Paused classes stay here in the dashboard.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setForm((f) => ({ ...f, is_active: !f.is_active }))
              }
              className={`relative h-6 w-11 rounded-full transition ${
                form.is_active ? "bg-lime-400" : "bg-ink-200"
              }`}
              aria-pressed={form.is_active}
              aria-label={`${form.name.trim() || "This class"} visible on public booking page`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                  form.is_active ? "left-[22px]" : "left-0.5"
                }`}
              />
            </button>
          </div>
        </form>
      </Drawer>
    </>
  );
}
