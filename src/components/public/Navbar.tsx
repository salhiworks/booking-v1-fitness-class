import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, MoveUpRight } from "lucide-react";
import type { BusinessSettings } from "../../lib/types";

type Props = { settings: BusinessSettings | null };

const LINKS = [
  { href: "#classes", label: "Classes" },
  { href: "#about", label: "Studio" },
  { href: "#book", label: "Book" },
];

export default function Navbar({ settings }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const name = settings?.business_name || "Pulse Fitness";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled ? "py-2" : "py-4"
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-full border px-4 py-2 transition-all duration-300 ${
          scrolled
            ? "border-ink-200/70 bg-white/80 shadow-card backdrop-blur-xl"
            : "border-transparent bg-transparent"
        }`}
        style={{ marginInline: "1rem" }}
      >
        <a href="#top" className="flex items-center gap-2 pl-2">
          <Logo />
          <span className="font-display text-lg font-semibold tracking-tight text-ink-950">
            {name}
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-ink-700 transition hover:bg-ink-100 hover:text-ink-950"
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/admin"
            className="rounded-full px-4 py-2 text-sm font-medium text-ink-500 transition hover:text-ink-900"
          >
            Studio admin
          </Link>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <a href="#book" className="btn-primary">
            Book your class
            <MoveUpRight size={16} />
          </a>
        </div>

        <button
          aria-label="Open menu"
          className="rounded-full border border-ink-200 bg-white/80 p-2 md:hidden"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="mx-4 mt-2 rounded-2xl border border-ink-200 bg-white p-4 shadow-card md:hidden">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-3 text-sm font-medium text-ink-800 hover:bg-ink-100"
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/admin"
            className="block rounded-xl px-3 py-3 text-sm font-medium text-ink-500 hover:bg-ink-100"
          >
            Studio admin
          </Link>
          <a
            href="#book"
            onClick={() => setOpen(false)}
            className="btn-primary mt-2 w-full"
          >
            Book your class
            <MoveUpRight size={16} />
          </a>
        </div>
      )}
    </header>
  );
}

function Logo() {
  return (
    <span className="grid h-9 w-9 place-items-center rounded-2xl bg-ink-950 text-lime-300">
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
  );
}
