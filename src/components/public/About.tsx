import { Award, HeartPulse, ShieldCheck, Sparkles } from "lucide-react";
import { studioImages } from "../../lib/imageMap";
import type { BusinessSettings } from "../../lib/types";

type Props = { settings: BusinessSettings | null };

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Technique first",
    body: "Every rep gets coaching cues. Move well, lift safely, build longevity.",
  },
  {
    icon: HeartPulse,
    title: "Energy that lifts you",
    body: "Small groups, friendly faces. The kind of room that makes you show up.",
  },
  {
    icon: Award,
    title: "Coach-led classes",
    body: "Every class is led by a coach who adjusts strength, mobility, and conditioning work to your level.",
  },
];

export default function About({ settings }: Props) {
  const name = settings?.business_name || "Pulse Fitness";
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-white py-24 sm:py-32"
    >
      <div className="absolute inset-x-0 -top-32 -z-10 h-72 bg-gradient-to-b from-ink-50/80 to-transparent" />

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-16 px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left: image collage */}
        <div className="relative lg:col-span-6">
          <div className="grid grid-cols-6 grid-rows-6 gap-3 sm:gap-4">
            <div className="col-span-4 row-span-4 overflow-hidden rounded-3xl border border-ink-100 shadow-card">
              <img
                src={studioImages.aboutFloor}
                alt="Bright training floor with weights and mats"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="col-span-2 row-span-3 col-start-5 overflow-hidden rounded-3xl border border-ink-100 shadow-card">
              <img
                src={studioImages.aboutCoach}
                alt="Coach demonstrating a movement"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="col-span-2 row-span-3 col-start-5 row-start-4 overflow-hidden rounded-3xl border border-ink-100 bg-ink-950 p-5 text-white shadow-card">
              <p className="text-[11px] uppercase tracking-wider text-white/60">
                How it works
              </p>
              <p className="mt-2 font-display text-3xl font-semibold leading-none">
                Book
              </p>
              <p className="mt-1 text-xs text-white/70">
                your class online
              </p>
              <div className="mt-4 h-px w-full bg-white/10" />
              <p className="mt-3 text-xs leading-relaxed text-white/65">
                Arrive a few minutes early and your coach takes it from there.
              </p>
            </div>
            <div className="col-span-3 row-span-2 col-start-1 row-start-5 overflow-hidden rounded-3xl border border-ink-100 shadow-card">
              <img
                src="https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80"
                alt="Mobility class stretching"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="col-span-3 row-span-2 col-start-4 row-start-7 hidden overflow-hidden rounded-3xl">
              <img
                src="https://images.unsplash.com/photo-1517963879433-6ad2b056d712?auto=format&fit=crop&w=900&q=80"
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="absolute -bottom-6 left-6 hidden items-center gap-3 rounded-full border border-ink-100 bg-white px-4 py-2 shadow-card sm:flex">
            <Sparkles size={14} className="text-lime-600" />
            <span className="text-xs font-semibold text-ink-700">
              Small groups, coach-led classes
            </span>
          </div>
        </div>

        {/* Right: copy */}
        <div className="lg:col-span-6">
          <span className="chip">
            <Sparkles size={12} className="text-lime-600" /> Inside {name}
          </span>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink-950 sm:text-5xl">
            A studio built around coaching,{" "}
            <span className="italic text-ink-500">not noise.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-600">
            We&apos;re a small team of coaches who care about how you move. No
            crowded gym floor, no shouting trainers — just well-programmed
            classes, real attention, and a community that turns up.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PILLARS.map((p) => (
              <div
                key={p.title}
                className="rounded-2xl border border-ink-100 bg-white p-5 transition hover:border-ink-200 hover:shadow-soft"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink-950 text-lime-300">
                  <p.icon size={18} />
                </span>
                <p className="mt-4 font-display text-base font-semibold text-ink-950">
                  {p.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
                  {p.body}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a href="#book" className="btn-dark">
              Schedule your session
            </a>
            <a href="#classes" className="btn-outline">
              See the schedule
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
