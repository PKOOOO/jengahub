import { auth } from "@clerk/nextjs/server";
import { generateText } from "ai";
import { AI_MODEL } from "@/lib/ai";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { question, correctAnswer, baseExplanation } = await req.json();

  try {
    const { text } = await generateText({
      model: AI_MODEL,
      maxOutputTokens: 200,
      messages: [{
        role: "user",
        content: `Quiz: "${question}"\nCorrect answer: "${correctAnswer}"\nBase explanation: ${baseExplanation}\n\nWrite a 2-sentence deeper explanation of WHY this is correct. Be concise and insightful.`,
      }],
    });
    return Response.json({ explanation: text });
  } catch {
    return Response.json({ explanation: baseExplanation });
  }
}
