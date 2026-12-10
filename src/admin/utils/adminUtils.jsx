
export const money = (amount = 0) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

export const dateLabel = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const normalizedStatus = (status = "") => {
  return String(status)
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
};

export function StatusBadge({ status }) {
  const normalized = normalizedStatus(status);

  const styles = {
    placed: "bg-amber-50 text-amber-700",
    confirmed: "bg-blue-50 text-blue-700",
    processing: "bg-indigo-50 text-indigo-700",
    shipped: "bg-violet-50 text-violet-700",
    delivered: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-red-50 text-red-700",
    "return requested": "bg-orange-50 text-orange-700",
    returned: "bg-slate-100 text-slate-700",
    refunded: "bg-teal-50 text-teal-700",
    active: "bg-emerald-50 text-emerald-700",
    inactive: "bg-slate-100 text-slate-600",
  };

  const label = normalized
    ? normalized.replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "Unknown";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        styles[normalized] || "bg-stone-100 text-stone-700"
      }`}
    >
      {label}
    </span>
  );
}
