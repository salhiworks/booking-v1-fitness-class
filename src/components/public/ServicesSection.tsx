import { ArrowUpRight, Clock, Sparkles, Users } from "lucide-react";
import type { Service } from "../../lib/types";
import { formatCurrency, formatDuration } from "../../lib/format";
import { serviceImage } from "../../lib/imageMap";

type Props = {
  services: Service[];
  loading: boolean;
};

export default function ServicesSection({ services, loading }: Props) {
  return (
    <section id="classes" className="relative bg-[#f7f7f5] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="chip">
              <Sparkles size={12} className="text-lime-600" /> Classes & sessions
            </span>
            <h2 className="mt-4 max-w-2xl font-display text-4xl font-semibold tracking-tight text-ink-950 sm:text-5xl">
              Choose a class. Show up. <br />
              We coach every rep.
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-ink-600">
            From beginner-friendly classes to focused strength sessions and
            small group training — every class is led by a coach who actually
            watches your form.
          </p>
        </header>

        <div className="mt-14">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[420px] animate-pulse rounded-3xl bg-white/60"
                />
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 bg-white p-12 text-center">
              <p className="font-display text-2xl font-semibold text-ink-900">
                Classes launching soon
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
                Our coaches are finalizing the class schedule. Check back in
                shortly to reserve your first session.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s, i) => (
                <ServiceCard key={s.id} service={s} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  index,
}: {
  service: Service;
  index: number;
}) {
  const img = serviceImage(service.name, index);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-30px_rgba(11,15,28,0.35)]">
      <div className="relative h-56 overflow-hidden">
        <img
          src={img}
          alt={`${service.name} session`}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-ink-900 backdrop-blur">
          <Clock size={12} /> {formatDuration(service.duration_minutes)}
        </span>
        <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-lime-300 px-3 py-1 text-[11px] font-bold text-ink-950">
          {formatCurrency(service.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-ink-950">
          {service.name}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-600">
          {service.description || "A coach-led fitness session designed for steady progress."}
        </p>

        <ul className="mt-5 flex flex-wrap gap-2 text-[11px] font-medium text-ink-600">
          <li className="chip">
            <Users size={11} /> Small group
          </li>
          <li className="chip">All levels welcome</li>
          <li className="chip">Coach‑led</li>
        </ul>

        <div className="mt-auto pt-6">
          <a
            href={`#book?service=${service.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink-950 transition-colors hover:text-ink-700"
          >
            Reserve a spot
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-950 text-lime-300 transition-transform group-hover:rotate-45">
              <ArrowUpRight size={16} />
            </span>
          </a>
        </div>
      </div>
    </article>
  );
}
