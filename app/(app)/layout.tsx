import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { ensureUser, getUser } from "@/lib/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  await ensureUser(
    userId,
    `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim() || clerkUser.emailAddresses[0]?.emailAddress || "Learner",
    clerkUser.emailAddresses[0]?.emailAddress ?? "",
    clerkUser.imageUrl,
  );

  const dbUser = await getUser(userId);

  return (
    <div className="flex h-screen bg-[#060608] overflow-hidden">
      <Sidebar xp={dbUser?.xp ?? 0} streak={dbUser?.streak ?? 0} userId={userId} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
