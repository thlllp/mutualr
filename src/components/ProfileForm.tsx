"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export function ProfileForm({
  initialName,
  initialBio,
  initialZip,
  initialRadiusMiles,
}: {
  initialName: string;
  initialBio: string;
  initialZip: string;
  initialRadiusMiles: number;
}) {
  const router = useRouter();
  const { update: updateSession } = useSession();
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [zip, setZip] = useState(initialZip);
  const [radiusMiles, setRadiusMiles] = useState(initialRadiusMiles);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  function updateField<T>(setter: (value: T) => void) {
    return (value: T) => {
      setSaved(false);
      setter(value);
    };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setLoading(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio, zip, radiusMiles }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Something went wrong");
        return;
      }

      setSaved(true);
      await updateSession({});
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      <Field label="Name">
        <input
          required
          value={name}
          onChange={(e) => updateField(setName)(e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Bio" hint="Tell your neighbors a bit about yourself">
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => updateField(setBio)(e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Zip code" hint="Used to show you posts nearby">
        <input
          required
          value={zip}
          onChange={(e) => updateField(setZip)(e.target.value)}
          className="input"
          inputMode="numeric"
          maxLength={5}
        />
      </Field>

      <Field label="Search radius" hint="How far to look for nearby posts">
        <select
          value={radiusMiles}
          onChange={(e) => updateField(setRadiusMiles)(Number(e.target.value))}
          className="input"
        >
          {[1, 2, 5, 10, 25, 50].map((mi) => (
            <option key={mi} value={mi}>
              {mi} miles
            </option>
          ))}
        </select>
      </Field>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-700">Profile saved.</p>}

      <button
        type="submit"
        disabled={loading}
        className="mt-2 self-start rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
      >
        {loading ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-stone-700">{label}</span>
      {children}
      {hint && <span className="text-xs text-stone-400">{hint}</span>}
    </label>
  );
}
