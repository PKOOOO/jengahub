"use client";

import { useState, useRef, useEffect } from "react";
import { createHoloSession, joinHoloSession } from "@/lib/actions";
import type { Course } from "@/lib/db/schema";

interface HoloSession {
  id: string;
  title: string;
  roomCode: string;
  status: string;
  scheduledAt: Date | string;
  duration: number | null;
  maxAttendees: number | null;
  hostId: string;
  host?: { name: string };
  courseId?: string | null;
}

interface Props {
  sessions: HoloSession[];
  courses: Course[];
  userId: string;
  userName: string;
}

export function HoloClassroomClient({ sessions: initialSessions, courses, userId, userName }: Props) {
  const [sessions, setSessions] = useState(initialSessions);
  const [tab, setTab] = useState<"sessions" | "create" | "live">("sessions");
  const [activeSession, setActiveSession] = useState<HoloSession | null>(null);
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState<string | null>(null);

  // Create form state
  const [newTitle, setNewTitle] = useState("");
  const [newCourse, setNewCourse] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newDuration, setNewDuration] = useState("60");

  async function handleCreate() {
    if (!newTitle || !newDate) return;
    setCreating(true);
    try {
      const session = await createHoloSession(newTitle, newCourse || null, new Date(newDate), parseInt(newDuration));
      setSessions((prev) => [session as any, ...prev]);
      setNewTitle(""); setNewCourse(""); setNewDate(""); setNewDuration("60");
      setTab("sessions");
    } catch (e) { console.error(e); }
    setCreating(false);
  }

  async function handleJoin(session: HoloSession) {
    setJoining(session.id);
    try {
      await joinHoloSession(session.id);
      setActiveSession(session);
      setTab("live");
    } catch (e) { console.error(e); }
    setJoining(null);
  }

  const upcomingSessions = sessions.filter((s) => s.status !== "ended");
  const liveSessions = sessions.filter((s) => s.status === "live");

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 bg-[#16161f] p-1 rounded-xl mb-6 w-fit">
        {[
          { id: "sessions", label: "All Sessions", icon: "📋" },
          { id: "create", label: "Host a Room", icon: "➕" },
          ...(activeSession ? [{ id: "live", label: "Live Room", icon: "🔴" }] : []),
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? "bg-[#0e0e14] text-[#ede9ff]" : "text-[#6e6a8a] hover:text-[#9b97b8]"
            }`}
          >
            {t.icon} {t.label}
            {t.id === "live" && <span className="ml-1.5 w-1.5 h-1.5 bg-[#ff7060] rounded-full inline-block" />}
          </button>
        ))}
      </div>

      {/* Sessions list */}
      {tab === "sessions" && (
        <div className="space-y-4">
          {liveSessions.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 bg-[#00cba9] rounded-full animate-pulse" />
                <span className="text-xs font-semibold text-[#00cba9] uppercase tracking-wider">Live now</span>
              </div>
              {liveSessions.map((s) => <SessionCard key={s.id} session={s} courses={courses} userId={userId} onJoin={handleJoin} joining={joining === s.id} />)}
            </div>
          )}

          <div>
            <div className="text-xs font-semibold text-[#6e6a8a] uppercase tracking-wider mb-3">Upcoming</div>
            {upcomingSessions.filter((s) => s.status !== "live").length === 0 ? (
              <div className="text-center py-12 text-[#6e6a8a]">
                <div className="text-4xl mb-3">🌐</div>
                <div className="font-heading font-bold text-base mb-1">No sessions scheduled</div>
                <div className="text-sm mb-4">Be the first to host a holo-classroom.</div>
                <button onClick={() => setTab("create")} className="bg-[#8875ff] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#7c69f5] transition-colors">
                  Host a session
                </button>
              </div>
            ) : (
              upcomingSessions.filter((s) => s.status !== "live").map((s) => (
                <SessionCard key={s.id} session={s} courses={courses} userId={userId} onJoin={handleJoin} joining={joining === s.id} />
              ))
            )}
          </div>
        </div>
      )}

      {/* Create form */}
      {tab === "create" && (
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-6">
            <div className="font-heading font-bold text-base mb-5">Schedule a holo-classroom</div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-[#9b97b8] uppercase tracking-wider mb-1.5 block font-semibold">Session title</label>
                <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Transformer architecture deep dive" className="w-full bg-[#16161f] border border-white/[0.09] rounded-xl px-4 py-2.5 text-sm text-[#ede9ff] placeholder-[#6e6a8a] outline-none focus:border-[#8875ff55]" />
              </div>
              <div>
                <label className="text-xs text-[#9b97b8] uppercase tracking-wider mb-1.5 block font-semibold">Related course (optional)</label>
                <select value={newCourse} onChange={(e) => setNewCourse(e.target.value)} className="w-full bg-[#16161f] border border-white/[0.09] rounded-xl px-4 py-2.5 text-sm text-[#ede9ff] outline-none focus:border-[#8875ff55]">
                  <option value="">None</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.title}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#9b97b8] uppercase tracking-wider mb-1.5 block font-semibold">Date & time</label>
                <input type="datetime-local" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full bg-[#16161f] border border-white/[0.09] rounded-xl px-4 py-2.5 text-sm text-[#ede9ff] outline-none focus:border-[#8875ff55]" />
              </div>
              <div>
                <label className="text-xs text-[#9b97b8] uppercase tracking-wider mb-1.5 block font-semibold">Duration (minutes)</label>
                <select value={newDuration} onChange={(e) => setNewDuration(e.target.value)} className="w-full bg-[#16161f] border border-white/[0.09] rounded-xl px-4 py-2.5 text-sm text-[#ede9ff] outline-none focus:border-[#8875ff55]">
                  {["30","45","60","90","120"].map((d) => <option key={d} value={d}>{d} minutes</option>)}
                </select>
              </div>
              <button onClick={handleCreate} disabled={!newTitle || !newDate || creating} className="w-full bg-[#8875ff] text-white py-3 rounded-xl font-semibold text-sm hover:bg-[#7c69f5] disabled:opacity-40 transition-all">
                {creating ? "Creating…" : "Schedule session →"}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-[#00cba915] border border-[#00cba925] rounded-2xl p-5">
              <div className="text-2xl mb-2">🌐</div>
              <div className="font-heading font-bold text-sm mb-2">About holo-classrooms</div>
              <div className="text-xs text-[#6e6a8a] leading-relaxed">
                Host live virtual sessions where learners from anywhere can join your room. Attendees earn 25 XP per session. Claude can assist as a live teaching companion.
              </div>
            </div>
            <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-5">
              <div className="font-heading font-bold text-sm mb-3">Hosting tips</div>
              <div className="space-y-2 text-xs text-[#6e6a8a]">
                {["Use a clear, descriptive title", "Link to a course for better discovery", "Keep sessions under 90 minutes", "Let Claude help answer questions live"].map((tip) => (
                  <div key={tip} className="flex gap-2"><span className="text-[#8875ff]">→</span>{tip}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live room */}
      {tab === "live" && activeSession && (
        <LiveRoom session={activeSession} userName={userName} userId={userId} courses={courses} />
      )}
    </div>
  );
}

function SessionCard({ session, courses, userId, onJoin, joining }: {
  session: HoloSession;
  courses: Course[];
  userId: string;
  onJoin: (s: HoloSession) => void;
  joining: boolean;
}) {
  const course = courses.find((c) => c.id === session.courseId);
  const date = new Date(session.scheduledAt);
  const isLive = session.status === "live";
  const isHost = session.hostId === userId;

  return (
    <div className={`bg-[#0e0e14] border rounded-2xl p-5 flex items-center gap-4 mb-3 transition-all ${isLive ? "border-[#00cba933]" : "border-white/5 hover:border-white/10"}`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${isLive ? "bg-[#00cba915]" : "bg-[#16161f]"}`}>
        {course?.icon ?? "🌐"}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <div className="font-medium text-sm text-[#ede9ff] truncate">{session.title}</div>
          {isLive && <span className="text-[10px] bg-[#00cba9] text-black font-bold px-2 py-0.5 rounded-full flex-shrink-0">LIVE</span>}
        </div>
        <div className="text-xs text-[#6e6a8a]">
          {session.host?.name ?? "Host"} · {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {session.duration}min
        </div>
        {course && <div className="text-[10px] mt-0.5" style={{ color: course.color }}>{course.tag}</div>}
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="text-xs text-center">
          <div className="font-heading font-bold text-[#8875ff]">{session.roomCode}</div>
          <div className="text-[10px] text-[#6e6a8a]">Room code</div>
        </div>
        {!isHost && (
          <button
            onClick={() => onJoin(session)}
            disabled={joining}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${isLive ? "bg-[#00cba9] text-black hover:bg-[#00b898]" : "bg-[#8875ff] text-white hover:bg-[#7c69f5]"} disabled:opacity-40`}
          >
            {joining ? "Joining…" : isLive ? "Join live" : "Register"}
          </button>
        )}
        {isHost && <span className="text-xs text-[#6e6a8a] bg-[#16161f] px-3 py-1.5 rounded-lg">Your session</span>}
      </div>
    </div>
  );
}

function LiveRoom({ session, userName, userId, courses }: { session: HoloSession; userName: string; userId: string; courses: Course[] }) {
  const [messages, setMessages] = useState<{ name: string; text: string; isAI?: boolean }[]>([
    { name: "System", text: `Welcome to "${session.title}"! You've joined the live session. +25 XP earned 🎉`, isAI: true },
  ]);
  const [input, setInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [attendeeCount] = useState(Math.floor(Math.random() * 30) + 5);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    if (!input.trim()) return;
    const text = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { name: userName.split(" ")[0], text }]);

    // If message starts with @Claude, get AI response
    if (text.toLowerCase().startsWith("@claude")) {
      setAiLoading(true);
      try {
        const res = await fetch("/api/holo-ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: text.replace(/@claude/i, "").trim(), sessionTitle: session.title }),
        });
        const data = await res.json();
        setMessages((prev) => [...prev, { name: "Claude (AI)", text: data.reply, isAI: true }]);
      } catch {
        setMessages((prev) => [...prev, { name: "Claude (AI)", text: "I'm here to help! What would you like to know?", isAI: true }]);
      }
      setAiLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-[1fr_260px] gap-5 h-[calc(100vh-220px)]">
      {/* Main stage */}
      <div className="flex flex-col gap-4">
        {/* Holo stage visual */}
        <div className="bg-[#04201a] border border-[#00cba925] rounded-2xl p-6 relative overflow-hidden flex-shrink-0" style={{ minHeight: 180 }}>
          <div className="holo-scanline" />
          <div className="flex items-end justify-center gap-8 h-28">
            {/* Presenter */}
            <div className="flex flex-col items-center gap-2">
              <div className="w-14 h-20 bg-[#00cba9] rounded-[20px_20px_8px_8px] flex items-center justify-center">
                <span className="text-2xl">👤</span>
              </div>
              <span className="text-[10px] text-[#5dcaa5]">Instructor</span>
            </div>
            {/* Beam */}
            <div className="w-0.5 h-20 bg-gradient-to-t from-[#00cba9] to-transparent opacity-40 rounded" />
            {/* Screen */}
            <div className="bg-[#085041] border border-[#00cba944] rounded-xl p-3 min-w-[120px]">
              <div className="h-1.5 bg-[#00cba9] rounded opacity-60 mb-1.5" />
              <div className="h-1.5 bg-[#00cba9] rounded opacity-40 w-3/4 mb-1.5" />
              <div className="h-1.5 bg-[#00cba9] rounded opacity-60 mb-3" />
              <div className="h-8 bg-[#085041] border border-[#00cba944] rounded flex items-center justify-center">
                <span className="text-[10px] text-[#00cba9]">⚛ Live</span>
              </div>
            </div>
            <div className="w-0.5 h-20 bg-gradient-to-t from-[#00cba9] to-transparent opacity-40 rounded" />
            {/* Attendee grid */}
            <div className="grid grid-cols-3 gap-1.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-8 h-7 bg-[#085041] border border-[#00cba944] rounded flex items-center justify-center">
                  <span className="text-[10px]">👤</span>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute bottom-3 left-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-[#00cba9] rounded-full" />
            <span className="text-[11px] text-[#5dcaa5]">Broadcasting · {attendeeCount} attendees</span>
          </div>
          <div className="absolute top-3 right-3 bg-[#085041] border border-[#00cba944] rounded-lg px-2.5 py-1.5 text-[10px] text-[#00cba9] font-mono">
            {session.roomCode}
          </div>
        </div>

        {/* Chat */}
        <div className="flex-1 bg-[#0e0e14] border border-white/5 rounded-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-white/5 text-xs text-[#6e6a8a] flex-shrink-0">
            Live chat · Type <span className="text-[#8875ff]">@Claude</span> to ask the AI
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
            {messages.map((m, i) => (
              <div key={i} className={`text-xs leading-relaxed ${m.isAI ? "text-[#8875ff]" : "text-[#ede9ff]"}`}>
                <span className={`font-semibold mr-1 ${m.isAI ? "text-[#8875ff]" : "text-[#00cba9]"}`}>{m.name}:</span>
                {m.text}
              </div>
            ))}
            {aiLoading && <div className="text-xs text-[#8875ff]"><span className="font-semibold">Claude:</span> thinking…</div>}
            <div ref={bottomRef} />
          </div>
          <div className="px-4 py-3 border-t border-white/5 flex gap-2 flex-shrink-0">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} placeholder="Chat or @Claude to ask AI…" className="flex-1 bg-[#16161f] border border-white/[0.09] rounded-lg px-3 py-2 text-xs text-[#ede9ff] placeholder-[#6e6a8a] outline-none focus:border-[#8875ff55]" />
            <button onClick={handleSend} className="bg-[#8875ff] text-white px-4 py-2 rounded-lg text-xs font-semibold">Send</button>
          </div>
        </div>
      </div>

      {/* Session info sidebar */}
      <div className="space-y-4">
        <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-4">
          <div className="font-heading font-bold text-sm mb-3">{session.title}</div>
          <div className="space-y-2 text-xs text-[#6e6a8a]">
            <div className="flex justify-between"><span>Status</span><span className="text-[#00cba9] font-semibold">● Live</span></div>
            <div className="flex justify-between"><span>Attendees</span><span className="text-[#ede9ff]">{attendeeCount}</span></div>
            <div className="flex justify-between"><span>Duration</span><span className="text-[#ede9ff]">{session.duration}min</span></div>
            <div className="flex justify-between"><span>XP earned</span><span className="text-[#ffb84d]">+25</span></div>
          </div>
        </div>
        <div className="bg-[#8875ff15] border border-[#8875ff25] rounded-2xl p-4 text-xs text-[#6e6a8a] leading-relaxed">
          💡 Type <strong className="text-[#8875ff]">@Claude</strong> in chat to ask the AI instructor a question live during the session.
        </div>
      </div>
    </div>
  );
}
