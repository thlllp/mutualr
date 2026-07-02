import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { distanceMiles, zipsWithinRadius } from "@/lib/geo";
import { PostBadge } from "@/components/PostBadge";

export default async function BoardPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
  });
  if (!me) redirect("/login");

  const { type } = await searchParams;
  const typeFilter = type === "OFFER" || type === "REQUEST" ? type : undefined;

  const nearbyZips = zipsWithinRadius(me.zip, me.radiusMiles);

  const posts = await prisma.post.findMany({
    where: {
      author: { zip: { in: nearbyZips } },
      ...(typeFilter ? { type: typeFilter } : {}),
    },
    include: { author: true, comments: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const withDistance = posts
    .map((post) => ({
      post,
      distance: distanceMiles(me.zip, post.author.zip),
    }))
    .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">
            Nearby board
          </h1>
          <p className="text-sm text-stone-500">
            Within {me.radiusMiles} miles of {me.zip}
          </p>
        </div>
        <Link
          href="/board/new"
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          + New post
        </Link>
      </div>

      <div className="mt-4 flex gap-2 text-sm">
        <FilterLink current={typeFilter} value={undefined} label="All" />
        <FilterLink current={typeFilter} value="REQUEST" label="Requests" />
        <FilterLink current={typeFilter} value="OFFER" label="Offers" />
      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {withDistance.length === 0 && (
          <li className="rounded-lg border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">
            No posts nearby yet. Be the first to{" "}
            <Link href="/board/new" className="text-emerald-700 underline">
              post something
            </Link>
            .
          </li>
        )}

        {withDistance.map(({ post, distance }) => (
          <li
            key={post.id}
            className="rounded-lg border border-stone-200 bg-white p-4 transition hover:border-emerald-300"
          >
            <Link href={`/board/${post.id}`} className="block">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <PostBadge type={post.type} status={post.status} />
                    <span className="text-xs text-stone-400">
                      {post.category}
                    </span>
                  </div>
                  <h2 className="mt-1 font-medium text-stone-900">
                    {post.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm text-stone-600">
                    {post.description}
                  </p>
                </div>
              </div>
            </Link>
            <div className="mt-3 flex items-center gap-3 text-xs text-stone-400">
              <Link
                href={`/profile/${post.author.id}`}
                className="hover:text-emerald-700 hover:underline"
              >
                {post.author.name}
              </Link>
              <Link
                href={`/board/${post.id}`}
                className="flex items-center gap-3 hover:text-stone-600"
              >
                {distance !== null && <span>{distance.toFixed(1)} mi away</span>}
                <span>{post.comments.length} comments</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FilterLink({
  current,
  value,
  label,
}: {
  current: string | undefined;
  value: "REQUEST" | "OFFER" | undefined;
  label: string;
}) {
  const active = current === value;
  return (
    <Link
      href={value ? `/board?type=${value}` : "/board"}
      className={`rounded-full px-3 py-1 ${
        active
          ? "bg-stone-900 text-white"
          : "bg-white text-stone-600 border border-stone-200 hover:border-stone-400"
      }`}
    >
      {label}
    </Link>
  );
}
