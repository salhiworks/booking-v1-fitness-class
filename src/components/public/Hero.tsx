import {
  ArrowRight,
  Calendar,
  Users,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { studioImages } from "../../lib/imageMap";
import type { BusinessSettings } from "../../lib/types";

type Props = { settings: BusinessSettings | null };

export default function Hero({ settings }: Props) {
  const name = settings?.business_name || "Pulse Fitness";
  return (
    <section
      id="top"
      className="relative isolate overflow-hidden bg-ink-950 pb-24 pt-32 text-white sm:pb-32 sm:pt-40"
    >
      {/* Background image with gradient */}
      <div className="absolute inset-0 -z-10">
        <img
          src={studioImages.heroPrimary}
          alt="Fitness studio interior with bright training space"
          className="h-full w-full object-cover opacity-70"
          onError={(e) => ((e.currentTarget.style.display = "none"))}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950 via-ink-950/85 to-ink-950/60" />
        <div className="absolute inset-0 bg-grid-soft opacity-40 mix-blend-overlay" />
        <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-lime-400/30 blur-3xl" />
        <div className="absolute -bottom-24 right-20 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left column: copy */}
          <div className="lg:col-span-7">
            <span className="chip-dark mb-6 animate-fade-in">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-300" />
              </span>
              New term starting · Small group spots open
            </span>

            <h1 className="animate-fade-in font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Train with{" "}
              <span className="relative inline-block">
                <span className="relative z-10 italic text-lime-300">
                  intention.
                </span>
                <svg
                  className="absolute -bottom-2 left-0 z-0 w-full text-lime-300/60"
                  viewBox="0 0 200 14"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <path
                    d="M2 11 Q 60 2 120 7 T 198 5"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <br />
              Move with confidence.
            </h1>

            <p
              className="mt-6 max-w-xl text-lg leading-relaxed text-white/75 animate-fade-in"
              style={{ animationDelay: "60ms" }}
            >
              {name} is a coach-led fitness studio for people who want to feel
              strong, mobile, and consistent. Small classes, real technique,
              honest progress.
            </p>

            <div
              className="mt-8 flex flex-wrap items-center gap-3 animate-fade-in"
              style={{ animationDelay: "120ms" }}
            >
              <a href="#book" className="btn-primary">
                Reserve your fitness class
                <ArrowRight size={16} />
              </a>
              <a
                href="#classes"
                className="btn border border-white/15 bg-white/5 text-white backdrop-blur hover:bg-white/10"
              >
                Browse classes
              </a>
            </div>

            <dl
              className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-8 animate-fade-in"
              style={{ animationDelay: "180ms" }}
            >
              <Stat label="Coach‑led classes" value="6 / week" icon={Calendar} />
              <Stat label="Max group size" value="10 clients" icon={Users} />
              <Stat label="Studio rating" value="4.9 · 320+" icon={Sparkles} />
            </dl>
          </div>

          {/* Right column: image cards */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="relative h-[560px]">
              <FloatingCard
                src={studioImages.heroSecondary}
                alt="Coach leading small group training"
                className="absolute right-0 top-0 h-[330px] w-[300px] rotate-[3deg]"
                badge={{ label: "Strength · Coach Maya", tone: "lime" }}
              />
              <FloatingCard
                src={studioImages.heroBadge}
                alt="Functional movement training"
                className="absolute left-0 top-44 h-[260px] w-[260px] -rotate-[4deg]"
                badge={{ label: "Mobility · 45 min", tone: "white" }}
              />
              <div className="absolute bottom-0 left-12 right-12 rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/60">
                      Next class
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold">
                      HIIT Fitness · 6:30 PM
                    </p>
                  </div>
                  <span className="chip-dark">3 spots</span>
                </div>
                <div className="mt-3 flex -space-x-2">
                  {[
                    "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=facearea&facepad=2.4&w=80&h=80&q=80",
                    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=facearea&facepad=2.4&w=80&h=80&q=80",
                    "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=facearea&facepad=2.4&w=80&h=80&q=80",
                  ].map((src) => (
                    <img
                      key={src}
                      src={src}
                      alt=""
                      className="h-8 w-8 rounded-full border-2 border-ink-950 object-cover"
                    />
                  ))}
                  <span className="grid h-8 min-w-8 place-items-center rounded-full border-2 border-ink-950 bg-lime-300 px-2 text-[11px] font-bold text-ink-950">
                    +7
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <div>
      <Icon size={16} className="text-lime-300" />
      <dt className="mt-2 text-[11px] uppercase tracking-wider text-white/55">
        {label}
      </dt>
      <dd className="mt-1 font-display text-xl font-semibold">{value}</dd>
    </div>
  );
}

function FloatingCard({
  src,
  alt,
  className,
  badge,
}: {
  src: string;
  alt: string;
  className?: string;
  badge?: { label: string; tone: "lime" | "white" };
}) {
  return (
    <div
      className={`group overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-2xl shadow-ink-950/40 backdrop-blur-xl transition-transform duration-500 hover:rotate-0 hover:scale-[1.02] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover"
        loading="lazy"
        onError={(e) => ((e.currentTarget.style.opacity = "0"))}
      />
      {badge && (
        <span
          className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
            badge.tone === "lime"
              ? "bg-lime-300 text-ink-950"
              : "bg-white/85 text-ink-900"
          }`}
        >
          {badge.label}
        </span>
      )}
    </div>
  );
}
