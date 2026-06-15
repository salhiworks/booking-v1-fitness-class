import type { AppointmentStatus } from "../../../lib/types";

const styles: Record<AppointmentStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-red-200 bg-red-50 text-red-600",
  completed: "border-ink-200 bg-ink-100 text-ink-700",
};

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span className={`badge ${styles[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
      {status}
    </span>
  );
}
