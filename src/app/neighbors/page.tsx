import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { distanceMiles, zipsWithinRadius } from "@/lib/geo";

export default async function NeighborsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
  });
  if (!me) redirect("/login");

  const nearbyZips = zipsWithinRadius(me.zip, me.radiusMiles);

  const neighbors = await prisma.user.findMany({
    where: {
      id: { not: me.id },
      zip: { in: nearbyZips },
    },
    include: { _count: { select: { posts: true } } },
  });

  const withDistance = neighbors
    .map((neighbor) => ({
      neighbor,
      distance: distanceMiles(me.zip, neighbor.zip),
    }))
    .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-xl font-semibold text-stone-900">Neighbors</h1>
      <p className="text-sm text-stone-500">
        Within {me.radiusMiles} miles of {me.zip}
      </p>

      <ul className="mt-6 flex flex-col gap-3">
        {withDistance.length === 0 && (
          <li className="rounded-lg border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">
            No neighbors in range yet. Try widening your search radius on
            your{" "}
            <Link href="/profile" className="text-emerald-700 underline">
              profile
            </Link>
            .
          </li>
        )}

        {withDistance.map(({ neighbor, distance }) => (
          <li key={neighbor.id}>
            <Link
              href={`/profile/${neighbor.id}`}
              className="block rounded-lg border border-stone-200 bg-white p-4 transition hover:border-emerald-300"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-medium text-stone-900">
                    {neighbor.name}
                  </h2>
                  {neighbor.bio && (
                    <p className="mt-1 line-clamp-2 text-sm text-stone-600">
                      {neighbor.bio}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3 text-xs text-stone-400">
                {distance !== null && <span>{distance.toFixed(1)} mi away</span>}
                <span>
                  {neighbor._count.posts} post
                  {neighbor._count.posts === 1 ? "" : "s"}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
