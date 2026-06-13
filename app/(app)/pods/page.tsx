import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getUser, getCourses } from "@/lib/actions";
import { MentorPodClient } from "@/components/pods/MentorPodClient";

export default async function PodsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const [user, courses] = await Promise.all([getUser(userId), getCourses()]);
  return (
    <div className="p-8 max-w-5xl animate-fade-up">
      <div className="mb-8">
        <h1 className="font-bold text-4xl text-[#ede9ff] mb-2" style={{fontFamily:"'Clash Display',sans-serif"}}>🛡️ Mentor Pods</h1>
        <p className="text-[#6e6a8a] text-base">Private AI sessions · Adaptive teaching styles · Earn XP per minute</p>
      </div>
      <MentorPodClient userName={user?.name ?? "Learner"} courses={courses} />
    </div>
  );
}
