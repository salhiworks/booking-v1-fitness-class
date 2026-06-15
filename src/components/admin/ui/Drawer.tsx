import { X } from "lucide-react";
import { useEffect } from "react";

export default function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <button
        aria-label="Close drawer"
        onClick={onClose}
        className="absolute inset-0 bg-ink-950/40 backdrop-blur-sm animate-fade-in"
      />
      <aside
        className={`absolute inset-y-0 right-0 flex w-full ${width} flex-col bg-white shadow-2xl animate-scale-in`}
      >
        <header className="flex items-start justify-between border-b border-ink-100 px-6 py-5">
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight text-ink-950">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-xs text-ink-500">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-ink-500 hover:bg-ink-100"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
        {footer && (
          <footer className="border-t border-ink-100 bg-ink-50/60 px-6 py-4">
            {footer}
          </footer>
        )}
      </aside>
    </div>
  );
}
