import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/ProfileForm";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!me) redirect("/login");

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold text-stone-900">Your profile</h1>
      <p className="mt-1 text-sm text-stone-500">{me.email}</p>
      <p className="text-xs text-stone-400">
        Member since {me.createdAt.toLocaleDateString()}
      </p>

      <ProfileForm
        initialName={me.name}
        initialBio={me.bio ?? ""}
        initialZip={me.zip}
        initialRadiusMiles={me.radiusMiles}
      />
    </div>
  );
}
