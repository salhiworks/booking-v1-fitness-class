import { Mail, MapPin, Phone, Instagram, Facebook, Linkedin } from "lucide-react";
import { Link } from "react-router-dom";
import type { BusinessSettings } from "../../lib/types";

type Props = { settings: BusinessSettings | null };

// Social profiles: fill in a real URL to show an icon (entries without one stay hidden).
const SOCIAL_LINKS = [
  { label: "Instagram", href: "", icon: Instagram },
  { label: "Facebook", href: "", icon: Facebook },
  { label: "LinkedIn", href: "", icon: Linkedin },
];

export default function Footer({ settings }: Props) {
  const name = settings?.business_name || "Pulse Fitness";
  const socialLinks = SOCIAL_LINKS.filter((s) => s.href);
  return (
    <footer className="bg-ink-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-2xl bg-white text-ink-950">
                <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
                  <path
                    d="M4 17h5l2-7 4 14 4-11 2 4h7"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="font-display text-xl font-semibold tracking-tight">
                {name}
              </span>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/65">
              A coach-led fitness studio for people who want to move better,
              build strength, and stay consistent. Small classes. Real
              technique. Honest progress.
            </p>
            {socialLinks.length > 0 && (
              <div className="mt-6 flex items-center gap-2">
                {socialLinks.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-white/80 transition hover:bg-white/5 hover:text-white"
                    aria-label={label}
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
              Studio
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <a href="#classes" className="hover:text-white">
                  Classes & sessions
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white">
                  About the studio
                </a>
              </li>
              <li>
                <a href="#book" className="hover:text-white">
                  Book a class
                </a>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white">
                  Studio admin
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
              Visit
            </p>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              {settings?.business_address && (
                <li className="flex items-start gap-3">
                  <MapPin size={14} className="mt-0.5 text-lime-300" />
                  <span>{settings.business_address}</span>
                </li>
              )}
              {settings?.business_phone && (
                <li className="flex items-center gap-3">
                  <Phone size={14} className="text-lime-300" />
                  <a
                    href={`tel:${settings.business_phone}`}
                    className="hover:text-white"
                  >
                    {settings.business_phone}
                  </a>
                </li>
              )}
              {settings?.business_email && (
                <li className="flex items-center gap-3">
                  <Mail size={14} className="text-lime-300" />
                  <a
                    href={`mailto:${settings.business_email}`}
                    className="hover:text-white"
                  >
                    {settings.business_email}
                  </a>
                </li>
              )}
              {!settings && (
                <li className="text-white/55">
                  Contact details will appear once the studio publishes them.
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {name}. All rights reserved.</p>
          <p>Train with intention. Move with confidence.</p>
        </div>
      </div>
    </footer>
  );
}
