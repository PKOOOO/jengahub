import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getChatHistory, getUser } from "@/lib/actions";
import { TutorChat } from "@/components/tutor/TutorChat";

export default async function TutorPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const [history, user] = await Promise.all([getChatHistory(userId), getUser(userId)]);
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <div className="px-8 py-5 border-b border-white/5 flex-shrink-0">
        <h1 className="font-bold text-3xl text-[#ede9ff] mb-1" style={{fontFamily:"'Clash Display',sans-serif"}}>🤖 AI Tutor</h1>
        <p className="text-sm text-[#6e6a8a]">Powered by Claude · Chat history saved · Ask anything about any subject</p>
      </div>
      <TutorChat initialMessages={history} userName={user?.name ?? "Learner"} />
    </div>
  );
}
