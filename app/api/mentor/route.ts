import { auth } from "@clerk/nextjs/server";
import { generateText } from "ai";
import { AI_MODEL } from "@/lib/ai";

const styleMap: Record<string, string> = {
  socratic:  "Use the Socratic method — guide with questions, never give answers directly.",
  explain:   "Explain clearly step-by-step. Check for understanding after each concept.",
  analogy:   "Use real-world analogies for every abstract concept.",
  challenge: "Push the learner hard. Pose harder questions after each explanation.",
};

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { topic, style, messages } = await req.json();

  try {
    const { text } = await generateText({
      model: AI_MODEL,
      maxOutputTokens: 512,
      system: `You are a personal AI mentor on Jenga Hub tutoring a student on "${topic}".
Teaching style: ${styleMap[style] ?? styleMap.explain}
Be encouraging, adaptive, and focused. Keep responses under 150 words.`,
      messages: messages.length > 0
        ? messages.slice(-15)
        : [{ role: "user", content: `Start my session on "${topic}". Greet me warmly and ask one question to gauge my level.` }],
    });
    return Response.json({ reply: text });
  } catch (e) {
    console.error("[/api/mentor]", e);
    return Response.json({ reply: "I'm having trouble connecting. Please try again in a moment." });
  }
}
