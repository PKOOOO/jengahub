import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getUser, getCourses, getUserProgress, getUserQuizResults, getUserBadges, getLeaderboard } from "@/lib/actions";
import { xpToLevel, xpProgressPct, DIFFICULTY_COLORS } from "@/lib/utils";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [user, courses, progressList, quizResults, badges, leaderboard] = await Promise.all([
    getUser(userId), getCourses(), getUserProgress(userId),
    getUserQuizResults(userId), getUserBadges(userId), getLeaderboard(10),
  ]);

  const progressMap = Object.fromEntries(progressList.map(p => [p.courseId, p]));
  const activeCourses = progressList.filter(p => p.progress > 0 && !p.completed);
  const correctCount  = quizResults.filter(r => r.correct).length;
  const level         = xpToLevel(user?.xp ?? 0);
  const xpPct         = xpProgressPct(user?.xp ?? 0);
  const rank          = leaderboard.findIndex(u => u.id === userId) + 1;

  return (
    <div className="p-8 max-w-5xl animate-fade-up">
      <div className="mb-8">
        <h1 className="font-bold text-4xl text-[#ede9ff] mb-2" style={{fontFamily:"'Clash Display',sans-serif"}}>Welcome back 👋</h1>
        <p className="text-[#6e6a8a] text-base">
          {activeCourses.length > 0 ? `${activeCourses.length} course${activeCourses.length>1?"s":""} in progress.` : "Start a course to begin your journey."}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          {label:"Total XP",       value:(user?.xp??0).toLocaleString(), icon:"⚡", color:"#8875ff"},
          {label:"Level",          value:level,                          icon:"🎮", color:"#00cba9"},
          {label:"Day Streak",     value:`${user?.streak??0}🔥`,        icon:"🔥", color:"#ffb84d"},
          {label:"Correct Answers",value:correctCount,                   icon:"✅", color:"#ff7060"},
        ].map((s,i) => (
          <div key={s.label} className={`bg-[#0e0e14] border border-white/5 rounded-2xl p-5 animate-fade-up-${i+1}`}>
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className="font-bold text-3xl mb-1" style={{fontFamily:"'Clash Display',sans-serif",color:s.color}}>{s.value}</div>
            <div className="text-sm text-[#6e6a8a]">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          {/* Active courses */}
          {activeCourses.length > 0 && (
            <div>
              <div className="font-bold text-xl mb-4" style={{fontFamily:"'Clash Display',sans-serif"}}>Continue learning</div>
              <div className="space-y-3">
                {activeCourses.slice(0,3).map(p => {
                  const course = courses.find(c => c.id === p.courseId);
                  if (!course) return null;
                  return (
                    <Link key={p.id} href="/courses">
                      <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-4 flex items-center gap-4 hover:border-white/10 transition-all">
                        <div className="text-3xl w-14 h-14 bg-[#16161f] rounded-xl flex items-center justify-center flex-shrink-0">{course.icon}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-base font-semibold mb-2 truncate">{course.title}</div>
                          <div className="h-2 bg-[#1e1e2a] rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-700" style={{width:`${p.progress}%`,background:course.color}} />
                          </div>
                        </div>
                        <div className="text-sm text-[#6e6a8a] flex-shrink-0 font-semibold">{p.progress}%</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Feature cards */}
          <div className="grid grid-cols-3 gap-3">
            {[
              {href:"/tutor",         bg:"#8875ff15", border:"#8875ff25", icon:"🤖", title:"AI Tutor",    sub:"Ask Claude anything"},
              {href:"/pods",          bg:"#00cba915", border:"#00cba925", icon:"🛡️", title:"Mentor Pod",  sub:"Personal AI sessions"},
              {href:"/holoclassroom", bg:"#ffb84d15", border:"#ffb84d25", icon:"🌐", title:"Holo-Class",  sub:"Live immersive rooms"},
            ].map(f => (
              <Link key={f.href} href={f.href}>
                <div className="rounded-2xl p-5 border transition-all cursor-pointer hover:-translate-y-0.5" style={{background:f.bg, borderColor:f.border}}>
                  <div className="text-3xl mb-3">{f.icon}</div>
                  <div className="font-bold text-base mb-1" style={{fontFamily:"'Clash Display',sans-serif"}}>{f.title}</div>
                  <div className="text-sm text-[#6e6a8a]">{f.sub}</div>
                </div>
              </Link>
            ))}
          </div>

          {/* Badges */}
          {badges.length > 0 && (
            <div>
              <div className="font-bold text-xl mb-4" style={{fontFamily:"'Clash Display',sans-serif"}}>Recent badges</div>
              <div className="flex flex-wrap gap-2">
                {badges.slice(0,8).map(b => (
                  <div key={b.id} className="flex items-center gap-2 bg-[#0e0e14] border border-white/5 rounded-xl px-4 py-2.5">
                    <span className="text-lg">{b.badgeIcon}</span>
                    <span className="text-sm text-[#9b97b8]">{b.badgeName}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-5">
            <div className="font-bold text-base mb-3" style={{fontFamily:"'Clash Display',sans-serif"}}>XP Progress</div>
            <div className="flex justify-between text-sm text-[#6e6a8a] mb-2">
              <span>Lv {level}</span><span>Lv {level+1}</span>
            </div>
            <div className="h-2.5 bg-[#1e1e2a] rounded-full overflow-hidden mb-2">
              <div className="h-full bg-[#8875ff] rounded-full transition-all" style={{width:`${xpPct}%`}} />
            </div>
            <div className="text-sm text-[#6e6a8a]">{Math.round(xpPct)}% to next level</div>
          </div>

          <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="font-bold text-base" style={{fontFamily:"'Clash Display',sans-serif"}}>Leaderboard</div>
              {rank > 0 && <div className="text-sm text-[#8875ff] font-semibold">You #{rank}</div>}
            </div>
            <div className="space-y-3">
              {leaderboard.slice(0,5).map((u,i) => (
                <div key={u.id} className={`flex items-center gap-2 ${u.id===userId?"text-[#00cba9]":"text-[#9b97b8]"}`}>
                  <span className="text-sm w-5 font-bold text-center" style={{color:i===0?"#ffb84d":i===1?"#aaa":i===2?"#cd7f32":undefined}}>
                    {i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}
                  </span>
                  <div className="w-7 h-7 rounded-full bg-[#8875ff] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                    {u.name.split(" ").map((n:string)=>n[0]).join("").slice(0,2)}
                  </div>
                  <span className="text-sm flex-1 truncate font-medium">{u.name.split(" ")[0]}</span>
                  <span className="text-sm font-bold" style={{color:u.id===userId?"#00cba9":"#8875ff"}}>{u.xp.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
