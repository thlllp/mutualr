const TYPE_STYLES: Record<string, string> = {
  OFFER: "bg-emerald-100 text-emerald-800",
  REQUEST: "bg-amber-100 text-amber-800",
};

const STATUS_STYLES: Record<string, string> = {
  OPEN: "",
  CLAIMED: "bg-blue-100 text-blue-800",
  COMPLETED: "bg-stone-200 text-stone-500 line-through",
};

export function PostBadge({
  type,
  status,
}: {
  type: string;
  status: string;
}) {
  const style = status !== "OPEN" ? STATUS_STYLES[status] : TYPE_STYLES[type];
  const label = status !== "OPEN" ? status : type === "OFFER" ? "Offer" : "Request";

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}
    >
      {label.charAt(0) + label.slice(1).toLowerCase()}
    </span>
  );
}
