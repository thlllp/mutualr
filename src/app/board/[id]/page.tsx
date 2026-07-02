import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { distanceMiles } from "@/lib/geo";
import { PostBadge } from "@/components/PostBadge";
import { CommentForm } from "@/components/CommentForm";
import { StatusControls } from "@/components/StatusControls";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { id } = await params;

  const [post, me] = await Promise.all([
    prisma.post.findUnique({
      where: { id },
      include: {
        author: true,
        comments: { include: { author: true }, orderBy: { createdAt: "asc" } },
      },
    }),
    prisma.user.findUnique({ where: { id: session.user.id } }),
  ]);

  if (!post) notFound();
  if (!me) redirect("/login");

  const distance = distanceMiles(me.zip, post.author.zip);
  const isAuthor = post.authorId === session.user.id;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-lg border border-stone-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <PostBadge type={post.type} status={post.status} />
          <span className="text-xs text-stone-400">{post.category}</span>
        </div>

        <h1 className="mt-2 text-xl font-semibold text-stone-900">
          {post.title}
        </h1>

        <div className="mt-1 flex items-center gap-3 text-sm text-stone-500">
          <Link
            href={`/profile/${post.author.id}`}
            className="hover:text-emerald-700 hover:underline"
          >
            {post.author.name}
          </Link>
          {distance !== null && <span>{distance.toFixed(1)} mi away</span>}
          <span>{post.createdAt.toLocaleDateString()}</span>
        </div>

        <p className="mt-4 whitespace-pre-wrap text-stone-700">
          {post.description}
        </p>

        {isAuthor && (
          <div className="mt-4 border-t border-stone-100 pt-4">
            <StatusControls postId={post.id} status={post.status} />
          </div>
        )}
      </div>

      <div className="mt-6">
        <h2 className="text-sm font-medium text-stone-700">
          {post.comments.length} comment{post.comments.length === 1 ? "" : "s"}
        </h2>

        <ul className="mt-3 flex flex-col gap-3">
          {post.comments.map((comment) => (
            <li
              key={comment.id}
              className="rounded-lg border border-stone-200 bg-white p-3"
            >
              <div className="flex items-center gap-2 text-xs text-stone-400">
                <Link
                  href={`/profile/${comment.author.id}`}
                  className="font-medium text-stone-600 hover:text-emerald-700 hover:underline"
                >
                  {comment.author.name}
                </Link>
                <span>{comment.createdAt.toLocaleString()}</span>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-stone-700">
                {comment.body}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-4">
          <CommentForm postId={post.id} />
        </div>
      </div>
    </div>
  );
}
