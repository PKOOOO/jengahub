"use client";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { startMentorSession, endMentorSession } from "@/lib/actions";
import type { Course } from "@/lib/db/schema";

const STYLES = [
  { id:"explain",   label:"Explainer",  icon:"📖", desc:"Clear step-by-step teaching" },
  { id:"socratic",  label:"Socratic",   icon:"🔍", desc:"Questions that make you think" },
  { id:"analogy",   label:"Analogist",  icon:"🌉", desc:"Real-world comparisons" },
  { id:"challenge", label:"Challenger", icon:"⚔️", desc:"Pushes your boundaries" },
];

interface Props { userName: string; courses: Course[]; }

export function MentorPodClient({ userName, courses }: Props) {
  const [phase,     setPhase]     = useState<"setup"|"active"|"done">("setup");
  const [courseId,  setCourseId]  = useState("");
  const [customTopic, setCustom]  = useState("");
  const [style,     setStyle]     = useState("explain");
  const [sessionId, setSessionId] = useState<string|null>(null);
  const [messages,  setMessages]  = useState<{role:"user"|"assistant";content:string}[]>([]);
  const [input,     setInput]     = useState("");
  const [loading,   setLoading]   = useState(false);
  const [elapsed,   setElapsed]   = useState(0);
  const [xpEarned,  setXpEarned]  = useState(0);
  const startRef  = useRef(0);
  const timerRef  = useRef<ReturnType<typeof setInterval>>();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages]);

  useEffect(() => {
    if (phase === "active") {
      startRef.current = Date.now();
      timerRef.current = setInterval(() => {
        const secs = Math.floor((Date.now() - startRef.current) / 1000);
        setElapsed(secs);
        setXpEarned(Math.min(100, Math.floor(secs / 30)));
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const topic = courseId ? (courses.find(c=>c.id===courseId)?.title ?? customTopic) : customTopic;
  const fmt   = (s:number) => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  async function handleStart() {
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const session = await startMentorSession(topic);
      setSessionId(session.id);
      const res  = await fetch("/api/mentor", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ topic, style, messages:[] }),
      });
      const data = await res.json();
      setMessages([{ role:"assistant", content: data.reply }]);
      setPhase("active");
    } catch {
      setMessages([{ role:"assistant", content:`Hi ${userName}! Ready to explore "${topic}"? What do you already know?` }]);
      setPhase("active");
    }
    setLoading(false);
  }

  async function handleSend() {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    const next = [...messages, { role:"user" as const, content:text }];
    setMessages(next);
    setLoading(true);
    try {
      const res  = await fetch("/api/mentor", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ topic, style, messages: next }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role:"assistant", content: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role:"assistant", content:"Connection blip — try again!" }]);
    }
    setLoading(false);
  }

  async function handleEnd() {
    clearInterval(timerRef.current);
    const duration = Math.floor((Date.now() - startRef.current) / 60000);
    if (sessionId) {
      const summary = messages.filter(m=>m.role==="user").slice(-1)[0]?.content ?? topic;
      await endMentorSession(sessionId, summary, duration);
    }
    setPhase("done");
  }

  /* ── SETUP ── */
  if (phase === "setup") return (
    <div className="grid grid-cols-2 gap-6">
      <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-7">
        <div className="font-bold text-xl mb-6" style={{fontFamily:"'Clash Display',sans-serif"}}>Configure your pod</div>
        <div className="mb-5">
          <label className="text-sm text-[#9b97b8] uppercase tracking-wider mb-3 block font-semibold">Choose a course</label>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {courses.map(c => (
              <button key={c.id} onClick={() => { setCourseId(c.id); setCustom(""); }}
                className={`text-left p-3 rounded-xl border text-sm transition-all ${courseId===c.id ? "border-[#8875ff] bg-[#8875ff15] text-[#8875ff]" : "border-white/5 text-[#6e6a8a] hover:border-white/10"}`}>
                <div className="text-xl mb-1">{c.icon}</div>
                <div className="font-semibold leading-snug">{c.title}</div>
              </button>
            ))}
          </div>
          <input value={customTopic} onChange={e => { setCustom(e.target.value); setCourseId(""); }}
            placeholder="Or type a custom topic…"
            className="w-full bg-[#16161f] border border-white/[0.09] rounded-xl px-4 py-3 text-base text-[#ede9ff] placeholder-[#6e6a8a] outline-none focus:border-[#8875ff55]" />
        </div>
        <div className="mb-7">
          <label className="text-sm text-[#9b97b8] uppercase tracking-wider mb-3 block font-semibold">Teaching style</label>
          <div className="grid grid-cols-2 gap-2">
            {STYLES.map(s => (
              <button key={s.id} onClick={() => setStyle(s.id)}
                className={`p-4 rounded-xl border text-left transition-all ${style===s.id ? "border-[#00cba9] bg-[#00cba915] text-[#00cba9]" : "border-white/5 text-[#6e6a8a] hover:border-white/10"}`}>
                <span className="text-2xl">{s.icon}</span>
                <div className="font-bold text-sm mt-2">{s.label}</div>
                <div className="text-xs opacity-70 mt-1">{s.desc}</div>
              </button>
            ))}
          </div>
        </div>
        <button onClick={handleStart} disabled={!topic.trim() || loading}
          className="w-full bg-[#8875ff] text-white py-4 rounded-xl font-semibold text-base hover:bg-[#7c69f5] disabled:opacity-40 transition-all">
          {loading ? "Starting…" : "Start mentor session →"}
        </button>
      </div>
      <div className="space-y-4">
        <div className="bg-[#8875ff15] border border-[#8875ff25] rounded-2xl p-6">
          <div className="text-3xl mb-3">🛡️</div>
          <div className="font-bold text-lg mb-2" style={{fontFamily:"'Clash Display',sans-serif"}}>What is a Mentor Pod?</div>
          <div className="text-sm text-[#6e6a8a] leading-relaxed">A private, adaptive session with Claude as your personal mentor — tailored to your learning style and topic in real time.</div>
        </div>
        <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-6">
          <div className="font-bold text-lg mb-4" style={{fontFamily:"'Clash Display',sans-serif"}}>XP rewards</div>
          <div className="space-y-3 text-sm text-[#6e6a8a]">
            <div className="flex justify-between"><span>Per 30 seconds</span><span className="text-[#00cba9] font-semibold">+1 XP</span></div>
            <div className="flex justify-between"><span>Session badge</span><span className="text-[#00cba9] font-semibold">🛡️ Mentee</span></div>
            <div className="flex justify-between"><span>Cap per session</span><span className="text-[#00cba9] font-semibold">+100 XP</span></div>
          </div>
        </div>
      </div>
    </div>
  );

  /* ── DONE ── */
  if (phase === "done") return (
    <div className="max-w-md bg-[#0e0e14] border border-white/5 rounded-2xl p-12 text-center">
      <div className="text-6xl mb-5">🎓</div>
      <div className="font-bold text-3xl mb-3" style={{fontFamily:"'Clash Display',sans-serif"}}>Session complete!</div>
      <div className="text-[#6e6a8a] text-base mb-8">Great work in your mentor pod.</div>
      <div className="grid grid-cols-2 gap-4 mb-10">
        <div className="bg-[#16161f] rounded-xl p-5">
          <div className="font-bold text-2xl text-[#8875ff]" style={{fontFamily:"'Clash Display',sans-serif"}}>{fmt(elapsed)}</div>
          <div className="text-sm text-[#6e6a8a] mt-1">Duration</div>
        </div>
        <div className="bg-[#16161f] rounded-xl p-5">
          <div className="font-bold text-2xl text-[#ffb84d]" style={{fontFamily:"'Clash Display',sans-serif"}}>+{xpEarned}</div>
          <div className="text-sm text-[#6e6a8a] mt-1">XP earned</div>
        </div>
      </div>
      <button onClick={() => { setPhase("setup"); setMessages([]); setElapsed(0); setXpEarned(0); setSessionId(null); }}
        className="bg-[#8875ff] text-white px-8 py-4 rounded-xl text-base font-semibold hover:bg-[#7c69f5] transition-colors">
        New session
      </button>
    </div>
  );

  /* ── ACTIVE ── */
  return (
    <div className="grid grid-cols-[1fr_280px] gap-5" style={{height:"calc(100vh - 180px)"}}>
      <div className="bg-[#0e0e14] border border-white/5 rounded-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between flex-shrink-0">
          <div>
            <div className="text-base font-semibold">Pod Active · {topic}</div>
            <div className="text-sm text-[#6e6a8a]">⏱ {fmt(elapsed)} · +{xpEarned} XP</div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 text-sm text-[#00cba9]"><span className="w-2 h-2 bg-[#00cba9] rounded-full"/>Live</span>
            <button onClick={handleEnd} className="text-sm text-[#ff7060] border border-[#ff706033] px-4 py-2 rounded-lg hover:bg-[#ff706015] transition-colors">End</button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-4 items-start ${m.role==="user"?"flex-row-reverse":""}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${m.role==="user"?"bg-[#00cba9] text-black":"bg-[#8875ff] text-white"}`}>
                {m.role==="user" ? userName.slice(0,2).toUpperCase() : "🛡️"}
              </div>
              <div className={`max-w-[75%] px-5 py-4 text-base leading-relaxed break-words ${m.role==="user" ? "bg-[#16161f] border border-white/5 rounded-[16px_4px_16px_16px] whitespace-pre-wrap" : "bg-[#8875ff12] border border-[#8875ff22] rounded-[4px_16px_16px_16px]"}`}>
                {m.role === "assistant" ? (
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
                    {m.content}
                  </ReactMarkdown>
                ) : m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-[#8875ff] text-white flex items-center justify-center">🛡️</div>
              <div className="bg-[#8875ff12] border border-[#8875ff22] rounded-[4px_16px_16px_16px] px-5 py-4 flex gap-1.5">
                {[0,1,2].map(j=><span key={j} className="w-2 h-2 bg-[#8875ff] rounded-full" style={{animation:`pulseDot 1.2s ${j*0.15}s ease infinite`}}/>)}
              </div>
            </div>
          )}
          <div ref={bottomRef}/>
        </div>

        <div className="px-6 py-5 border-t border-white/5 flex gap-3 flex-shrink-0">
          <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&handleSend()}
            placeholder="Reply to your mentor…"
            className="flex-1 bg-[#16161f] border border-white/[0.09] rounded-xl px-5 py-4 text-base text-[#ede9ff] placeholder-[#6e6a8a] outline-none focus:border-[#8875ff55]"/>
          <button onClick={handleSend} disabled={loading||!input.trim()}
            className="bg-[#8875ff] text-white px-6 py-4 rounded-xl text-base font-semibold hover:bg-[#7c69f5] disabled:opacity-40 transition-all">Send</button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-5">
          <div className="font-bold text-base mb-4" style={{fontFamily:"'Clash Display',sans-serif"}}>Session stats</div>
          <div className="space-y-3 text-sm">
            {[["Duration",fmt(elapsed)],["Messages",String(messages.filter(m=>m.role==="user").length)],["XP earned",`+${xpEarned}`],["Style",STYLES.find(s=>s.id===style)?.label??""]].map(([l,v])=>(
              <div key={l} className="flex justify-between">
                <span className="text-[#6e6a8a]">{l}</span>
                <span className={l==="XP earned"?"text-[#ffb84d] font-semibold":l==="Style"?"text-[#00cba9]":"text-[#ede9ff] font-medium"}>{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-[#00cba915] border border-[#00cba925] rounded-2xl p-4 text-sm text-[#6e6a8a] leading-relaxed">
          💡 Try saying <strong className="text-[#ede9ff]">"quiz me"</strong> or <strong className="text-[#ede9ff]">"give me a harder example"</strong> to push the session further.
        </div>
      </div>
    </div>
  );
}
