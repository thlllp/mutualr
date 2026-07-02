import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { zipsWithinRadius } from "@/lib/geo";
import { PostBadge } from "@/components/PostBadge";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;

  const [user, me] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      include: {
        posts: { orderBy: { createdAt: "desc" }, take: 20 },
      },
    }),
    prisma.user.findUnique({ where: { id: session.user.id } }),
  ]);

  if (!user) notFound();
  if (!me) redirect("/login");

  const isMe = user.id === session.user.id;
  const isNearby =
    isMe || zipsWithinRadius(me.zip, me.radiusMiles).includes(user.zip);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-lg border border-stone-200 bg-white p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-stone-900">
              {user.name}
            </h1>
            <p className="text-xs text-stone-400">
              Member since {user.createdAt.toLocaleDateString()}
            </p>
          </div>
          {isMe && (
            <Link
              href="/profile"
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-700 hover:border-stone-400"
            >
              Edit profile
            </Link>
          )}
        </div>

        {isNearby && user.bio && (
          <p className="mt-4 whitespace-pre-wrap text-sm text-stone-700">
            {user.bio}
          </p>
        )}

        {!isNearby && (
          <p className="mt-4 text-sm text-stone-500">
            This neighbor is outside your search radius, so their bio and
            posts aren&apos;t shown.
          </p>
        )}
      </div>

      {isNearby && (
        <div className="mt-6">
          <h2 className="text-sm font-medium text-stone-700">
            Posts by {user.name}
          </h2>

          <ul className="mt-3 flex flex-col gap-3">
            {user.posts.length === 0 && (
              <li className="rounded-lg border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">
                No posts yet.
              </li>
            )}

            {user.posts.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/board/${post.id}`}
                  className="block rounded-lg border border-stone-200 bg-white p-4 transition hover:border-emerald-300"
                >
                  <div className="flex items-center gap-2">
                    <PostBadge type={post.type} status={post.status} />
                    <span className="text-xs text-stone-400">
                      {post.category}
                    </span>
                  </div>
                  <h3 className="mt-1 font-medium text-stone-900">
                    {post.title}
                  </h3>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
