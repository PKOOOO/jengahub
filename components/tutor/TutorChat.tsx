"use client";
import { useState, useRef, useEffect } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ChatMessage } from "@/lib/db/schema";

const SUGGESTIONS = [
  "Solve 3x² − 12 = 0",
  "Explain photosynthesis",
  "What caused World War I?",
  "How does Newton's 2nd law work?",
  "Analyse a Shakespeare sonnet",
  "What is the periodic table?",
];

const WELCOME = "Hey! I'm your tutor powered by Claude. I can help with **Maths, Biology, Chemistry, Physics, English, History** and more. What would you like to study today?";

function messageText(m: UIMessage): string {
  return m.parts.map(p => (p.type === "text" ? p.text : "")).join("");
}

function toUIMessages(dbMessages: ChatMessage[]): UIMessage[] {
  if (dbMessages.length === 0) {
    return [{
      id: "welcome",
      role: "assistant",
      parts: [{ type: "text", text: WELCOME }],
    }];
  }
  return dbMessages.map(m => ({
    id: m.id,
    role: m.role as "user" | "assistant",
    parts: [{ type: "text", text: m.content }],
  }));
}

interface Props {
  initialMessages: ChatMessage[];
  userName: string;
}

export function TutorChat({ initialMessages, userName }: Props) {
  const initials = userName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");

  const [initialUIMessages] = useState(() => toUIMessages(initialMessages));

  const { messages, sendMessage, status } = useChat({
    messages: initialUIMessages,
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  function send(text?: string) {
    const q = (text ?? input).trim();
    if (!q || isBusy) return;
    setInput("");
    sendMessage({ text: q });
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-8 py-4 border-b border-white/5 flex gap-2 flex-wrap flex-shrink-0">
        {SUGGESTIONS.map(s => (
          <button key={s} onClick={() => send(s)}
            className="text-sm px-4 py-2 bg-[#16161f] border border-white/5 rounded-full text-[#6e6a8a] hover:text-[#9b97b8] hover:border-white/10 transition-all">
            {s}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6 flex flex-col gap-5">
        {messages.map((m, i) => {
          const text = messageText(m);
          const isLastAssistant = i === messages.length - 1 && m.role === "assistant";
          return (
            <div key={m.id} className={`flex gap-4 items-start ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${m.role === "user" ? "bg-[#00cba9] text-black" : "bg-[#8875ff] text-white"}`}>
                {m.role === "user" ? initials : "🎓"}
              </div>
              <div className={`max-w-[72%] px-5 py-4 text-base leading-relaxed break-words ${
                m.role === "user"
                  ? "bg-[#16161f] border border-white/5 rounded-[16px_4px_16px_16px] text-[#ede9ff] whitespace-pre-wrap"
                  : "bg-[#8875ff12] border border-[#8875ff22] rounded-[4px_16px_16px_16px] text-[#ede9ff]"
              }`}>
                {m.role === "assistant" ? (
                  text ? (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        p:      ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                        strong: ({ children }) => <strong className="font-semibold text-[#ede9ff]">{children}</strong>,
                        em:     ({ children }) => <em className="italic">{children}</em>,
                        ul:     ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
                        ol:     ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
                        li:     ({ children }) => <li className="text-[#cbc8e0]">{children}</li>,
                        code:   ({ children, className }) => {
                          const isBlock = className?.includes("language-");
                          return isBlock
                            ? <code className="block bg-[#0e0e14] rounded-lg px-4 py-3 text-sm font-mono text-[#a5d6a7] my-2 overflow-x-auto">{children}</code>
                            : <code className="bg-[#0e0e14] rounded px-1.5 py-0.5 text-sm font-mono text-[#a5d6a7]">{children}</code>;
                        },
                        blockquote: ({ children }) => <blockquote className="border-l-2 border-[#8875ff] pl-4 text-[#9b97b8] italic my-2">{children}</blockquote>,
                        h1: ({ children }) => <h1 className="font-bold text-xl mb-2 text-[#ede9ff]">{children}</h1>,
                        h2: ({ children }) => <h2 className="font-bold text-lg mb-2 text-[#ede9ff]">{children}</h2>,
                        h3: ({ children }) => <h3 className="font-semibold mb-1 text-[#ede9ff]">{children}</h3>,
                      }}
                    >
                      {text}
                    </ReactMarkdown>
                  ) : isBusy && isLastAssistant ? (
                    <span className="flex gap-1.5 py-1">
                      {[0, 1, 2].map(j => (
                        <span key={j} className="inline-block w-2 h-2 bg-[#8875ff] rounded-full"
                          style={{ animation: `pulseDot 1.2s ${j * 0.15}s ease infinite` }} />
                      ))}
                    </span>
                  ) : null
                ) : text}
              </div>
            </div>
          );
        })}
        {status === "submitted" && messages[messages.length - 1]?.role !== "assistant" && (
          <div className="flex gap-4 items-start">
            <div className="w-10 h-10 rounded-full bg-[#8875ff] text-white flex items-center justify-center text-sm font-bold flex-shrink-0">🎓</div>
            <div className="bg-[#8875ff12] border border-[#8875ff22] rounded-[4px_16px_16px_16px] px-5 py-4 flex gap-1.5">
              {[0, 1, 2].map(j => (
                <span key={j} className="inline-block w-2 h-2 bg-[#8875ff] rounded-full"
                  style={{ animation: `pulseDot 1.2s ${j * 0.15}s ease infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="px-8 py-6 border-t border-white/5 flex-shrink-0">
        <div className="flex gap-3">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
            placeholder="Ask anything — maths, science, history, literature…"
            className="flex-1 bg-[#16161f] border border-white/[0.09] rounded-xl px-5 py-4 text-base text-[#ede9ff] placeholder-[#6e6a8a] outline-none focus:border-[#8875ff55] transition-colors"
          />
          <button onClick={() => send()} disabled={isBusy || !input.trim()}
            className="bg-[#8875ff] text-white px-6 py-4 rounded-xl text-base font-semibold hover:bg-[#7c69f5] disabled:opacity-40 transition-all">
            {isBusy ? "…" : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
