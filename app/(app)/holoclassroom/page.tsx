import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getHoloSessions, getCourses, getUser } from "@/lib/actions";
import { HoloClassroomClient } from "@/components/holoclassroom/HoloClassroomClient";

export default async function HoloClassroomPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const [sessions, courses, user] = await Promise.all([getHoloSessions(), getCourses(), getUser(userId)]);
  return (
    <div className="p-8 max-w-5xl animate-fade-up">
      <div className="mb-8">
        <h1 className="font-bold text-3xl text-[#ede9ff] mb-1" style={{fontFamily:"'Clash Display',sans-serif"}}>🌐 Holo-Classroom</h1>
        <p className="text-[#6e6a8a] text-sm">Live sessions · Join or host · +25 XP per session · Type @Claude in chat for AI answers</p>
      </div>
      <HoloClassroomClient sessions={sessions} courses={courses} userId={userId} userName={user?.name ?? "Learner"} />
    </div>
  );
}
