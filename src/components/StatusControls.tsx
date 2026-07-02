"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["OPEN", "CLAIMED", "COMPLETED"] as const;

export function StatusControls({
  postId,
  status,
}: {
  postId: string;
  status: (typeof STATUSES)[number];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function setStatus(next: (typeof STATUSES)[number]) {
    setLoading(true);
    await fetch(`/api/posts/${postId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-stone-500">Mark as:</span>
      {STATUSES.map((s) => (
        <button
          key={s}
          disabled={loading || s === status}
          onClick={() => setStatus(s)}
          className={`rounded-full px-3 py-1 ${
            s === status
              ? "bg-stone-900 text-white"
              : "border border-stone-200 text-stone-600 hover:border-stone-400"
          } disabled:cursor-default`}
        >
          {s.charAt(0) + s.slice(1).toLowerCase()}
        </button>
      ))}
    </div>
  );
}
