import { auth } from "@clerk/nextjs/server";
import { generateText } from "ai";
import { AI_MODEL } from "@/lib/ai";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { question, sessionTitle } = await req.json();

  try {
    const { text } = await generateText({
      model: AI_MODEL,
      maxOutputTokens: 256,
      system: `You are Claude, a live teaching assistant in a holo-classroom session titled "${sessionTitle}".
Answer student questions concisely — 2-3 sentences max. This is a live class chat, not a lecture. Be accurate, clear, and encouraging.`,
      messages: [{ role: "user", content: question }],
    });
    return Response.json({ reply: text });
  } catch {
    return Response.json({ reply: "Brief connection issue — please try again!" });
  }
}
