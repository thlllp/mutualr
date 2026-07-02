import Link from "next/link";
import { auth, signOut } from "@/auth";

export async function Nav() {
  const session = await auth();

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold text-emerald-700">
          mutualr
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          {session?.user ? (
            <>
              <Link href="/board" className="text-stone-600 hover:text-stone-900">
                Board
              </Link>
              <Link
                href="/neighbors"
                className="text-stone-600 hover:text-stone-900"
              >
                Neighbors
              </Link>
              <Link
                href="/board/new"
                className="text-stone-600 hover:text-stone-900"
              >
                New post
              </Link>
              <Link href="/profile" className="text-stone-400 hover:text-stone-900">
                {session.user.name}
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <button className="text-stone-600 hover:text-stone-900">
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-stone-600 hover:text-stone-900">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-emerald-600 px-3 py-1.5 font-medium text-white hover:bg-emerald-700"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
