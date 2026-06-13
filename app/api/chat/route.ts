import { auth } from "@clerk/nextjs/server";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { db } from "@/lib/db";
import { chatMessages } from "@/lib/db/schema";
import { AI_MODEL } from "@/lib/ai";

function messageText(m: UIMessage): string {
  return m.parts.map(p => (p.type === "text" ? p.text : "")).join("");
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return new Response("Unauthorized", { status: 401 });

  const { messages }: { messages: UIMessage[] } = await req.json();

  // Save the new user message (always the last one in the array)
  const lastUser = messages[messages.length - 1];
  if (lastUser?.role === "user") {
    await db.insert(chatMessages).values({ userId, role: "user", content: messageText(lastUser) });
  }

  try {
    const result = streamText({
      model: AI_MODEL,
      system: `You are an expert tutor on Jenga Hub, an online education platform for school students.
You cover all school subjects: Mathematics, Biology, Chemistry, Physics, English Literature, World History, Geography, Computer Science, and more.
Be clear, concise, encouraging, and accurate. Use analogies, worked examples, and step-by-step explanations.
Format your answers with markdown — use **bold** for key terms, bullet points for lists, and numbered steps for procedures.
Keep responses under 250 words unless a worked example genuinely requires more.`,
      messages: await convertToModelMessages(messages),
      maxOutputTokens: 1024,
      onFinish: async ({ text }) => {
        await db.insert(chatMessages).values({ userId, role: "assistant", content: text });
      },
    });
    return result.toUIMessageStreamResponse();
  } catch (e) {
    console.error("[/api/chat]", e);
    return new Response(`Error: ${e instanceof Error ? e.message : String(e)}`, { status: 500 });
  }
}
