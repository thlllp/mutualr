import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function Home() {
  const session = await auth();
  if (session?.user) redirect("/board");

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-4xl font-semibold tracking-tight text-stone-900">
        Help your neighbors.
        <br />
        No money involved.
      </h1>
      <p className="mt-4 max-w-md text-lg text-stone-600">
        mutualr is a board for people who live near each other to offer and
        ask for help — moving a couch, watching a pet, fixing a leaky faucet —
        no cash, no strings.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/signup"
          className="rounded-lg bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-700"
        >
          Get started
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-stone-300 px-5 py-2.5 font-medium text-stone-700 hover:border-stone-400"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
