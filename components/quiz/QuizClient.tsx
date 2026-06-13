"use client";
import { useState } from "react";
import { submitQuizAnswer } from "@/lib/actions";
import type { Quiz, Course } from "@/lib/db/schema";

interface Props {
  quizzes: Quiz[];
  courses: Course[];
  prevResults: { quizId: string; correct: boolean }[];
}

export function QuizClient({ quizzes, courses, prevResults }: Props) {
  const [idx,       setIdx]       = useState(0);
  const [selected,  setSelected]  = useState<number|null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [feedback,  setFeedback]  = useState<{correct:boolean;xpEarned:number;explanation:string}|null>(null);
  const [aiExp,     setAiExp]     = useState("");
  const [score,     setScore]     = useState(0);
  const [done,      setDone]      = useState(false);
  const [loading,   setLoading]   = useState(false);

  const quiz   = quizzes[idx];
  const course = quiz ? courses.find(c => c.id === quiz.courseId) : null;

  async function handleSubmit() {
    if (selected === null || !quiz || loading) return;
    setLoading(true);
    try {
      const result = await submitQuizAnswer(quiz.id, selected);
      setFeedback(result);
      setSubmitted(true);
      if (result.correct) setScore(s => s + 1);
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: quiz.question, correctAnswer: quiz.options[quiz.correctIndex], baseExplanation: result.explanation }),
      });
      if (res.ok) { const d = await res.json(); setAiExp(d.explanation); }
    } catch { /* show base explanation */ }
    setLoading(false);
  }

  function handleNext() {
    if (idx < quizzes.length - 1) {
      setIdx(i => i + 1); setSelected(null); setSubmitted(false); setFeedback(null); setAiExp("");
    } else { setDone(true); }
  }

  function handleReset() {
    setIdx(0); setSelected(null); setSubmitted(false); setFeedback(null); setAiExp(""); setScore(0); setDone(false);
  }

  if (!quiz) return (
    <div className="text-center py-16 text-[#6e6a8a]">
      <div className="text-5xl mb-4">📭</div>
      <div className="font-bold text-xl mb-2" style={{fontFamily:"'Clash Display',sans-serif"}}>No quizzes yet</div>
      <div className="text-base">Run <code className="bg-[#16161f] px-2 py-0.5 rounded text-[#8875ff]">npm run db:seed</code> to add questions.</div>
    </div>
  );

  if (done) {
    const pct = Math.round((score / quizzes.length) * 100);
    return (
      <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-12 text-center animate-fade-up">
        <div className="text-7xl mb-5">{pct >= 80 ? "🏆" : pct >= 50 ? "🎉" : "💪"}</div>
        <div className="font-bold text-3xl mb-3" style={{fontFamily:"'Clash Display',sans-serif"}}>Quiz complete!</div>
        <div className="text-[#6e6a8a] text-base mb-8">
          You scored <span className="text-[#00cba9] font-bold text-lg">{score} / {quizzes.length}</span>
        </div>
        <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto mb-10">
          <div className="bg-[#16161f] rounded-xl p-5">
            <div className="font-bold text-3xl text-[#8875ff]" style={{fontFamily:"'Clash Display',sans-serif"}}>{pct}%</div>
            <div className="text-sm text-[#6e6a8a] mt-1">Accuracy</div>
          </div>
          <div className="bg-[#16161f] rounded-xl p-5">
            <div className="font-bold text-3xl text-[#ffb84d]" style={{fontFamily:"'Clash Display',sans-serif"}}>+{score*50}</div>
            <div className="text-sm text-[#6e6a8a] mt-1">XP earned</div>
          </div>
        </div>
        <button onClick={handleReset} className="bg-[#8875ff] text-white px-8 py-4 rounded-xl text-base font-semibold hover:bg-[#7c69f5] transition-colors">
          Try again
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="h-2 bg-[#1e1e2a] rounded-full overflow-hidden mb-6">
        <div className="h-full bg-[#8875ff] rounded-full transition-all duration-500" style={{width:`${(idx/quizzes.length)*100}%`}} />
      </div>

      <div className="bg-[#0e0e14] border border-white/5 rounded-2xl overflow-hidden">
        <div className="p-7 bg-[#16161f] border-b border-white/5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold uppercase tracking-widest px-3 py-1.5 rounded-full"
              style={{color:course?.color??"#8875ff", background:`${course?.color??"#8875ff"}18`}}>
              {course?.tag ?? "Quiz"}
            </span>
            <span className="text-sm text-[#6e6a8a]">{idx+1} / {quizzes.length} · Score: {score}/{idx}</span>
          </div>
          <div className="text-lg font-semibold leading-relaxed text-[#ede9ff]">{quiz.question}</div>
        </div>

        <div className="p-6 flex flex-col gap-3">
          {(quiz.options as string[]).map((opt, i) => {
            let cls = "bg-[#16161f] border-white/[0.09] text-[#ede9ff]";
            if (submitted) {
              if (i === quiz.correctIndex)                        cls = "bg-[#00cba915] border-[#00cba966] text-[#00cba9]";
              else if (i === selected && selected !== quiz.correctIndex) cls = "bg-[#ff706015] border-[#ff706066] text-[#ff7060]";
              else                                                cls = "bg-[#16161f] border-white/[0.05] text-[#6e6a8a]";
            } else if (selected === i) {
              cls = "bg-[#8875ff15] border-[#8875ff55] text-[#8875ff]";
            }
            return (
              <button key={i} disabled={submitted} onClick={() => setSelected(i)}
                className={`flex items-center gap-4 px-5 py-4 rounded-xl border text-base text-left transition-all ${cls}`}>
                <span className="w-8 h-8 rounded-full border border-current flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {"ABCD"[i]}
                </span>
                <span className="flex-1">{opt}</span>
                {submitted && i === quiz.correctIndex && <span className="ml-auto text-xl">✓</span>}
                {submitted && i === selected && selected !== quiz.correctIndex && <span className="ml-auto text-xl">✗</span>}
              </button>
            );
          })}
        </div>

        {submitted && (
          <div className="mx-6 mb-6 p-5 bg-[#8875ff12] border border-[#8875ff22] rounded-xl">
            <div className="text-sm font-semibold text-[#8875ff] mb-2 flex items-center gap-2">
              ⚛ Claude&apos;s explanation
              {!aiExp && <span className="opacity-50 font-normal">(loading…)</span>}
            </div>
            <div className="text-sm text-[#ede9ff] leading-relaxed">{aiExp || feedback?.explanation}</div>
          </div>
        )}

        <div className="px-6 pb-6 flex justify-between items-center">
          <div className="text-sm text-[#6e6a8a]">⚡ +50 XP per correct answer</div>
          {!submitted ? (
            <button onClick={handleSubmit} disabled={selected===null||loading}
              className="px-6 py-3 rounded-xl text-sm font-semibold border transition-all disabled:opacity-40"
              style={{
                background:   selected!==null ? "#8875ff" : "transparent",
                color:        selected!==null ? "#fff"    : "#6e6a8a",
                borderColor:  selected!==null ? "#8875ff" : "rgba(255,255,255,0.09)",
              }}>
              {loading ? "Submitting…" : "Submit"}
            </button>
          ) : (
            <button onClick={handleNext}
              className="px-6 py-3 bg-[#00cba9] text-black text-sm font-semibold rounded-xl hover:bg-[#00b898] transition-colors">
              {idx < quizzes.length-1 ? "Next →" : "Results →"}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
