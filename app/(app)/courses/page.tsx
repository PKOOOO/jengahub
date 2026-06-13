import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getCourses, getUserProgress, updateCourseProgress } from "@/lib/actions";
import { DIFFICULTY_COLORS } from "@/lib/utils";

export default async function CoursesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const [courses, progressList] = await Promise.all([getCourses(), getUserProgress(userId)]);
  const progressMap = Object.fromEntries(progressList.map(p => [p.courseId, p]));

  return (
    <div className="p-8 max-w-5xl animate-fade-up">
      <div className="mb-8">
        <h1 className="font-bold text-4xl text-[#ede9ff] mb-2" style={{fontFamily:"'Clash Display',sans-serif"}}>Courses</h1>
        <p className="text-[#6e6a8a] text-base">{courses.length} courses available · Earn XP as you progress</p>
      </div>
      <div className="grid grid-cols-2 gap-5">
        {courses.map(course => {
          const prog = progressMap[course.id];
          const pct  = prog?.progress ?? 0;
          const done = prog?.completed ?? false;
          return (
            <div key={course.id} className="bg-[#0e0e14] border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-all">
              <div className="p-6 border-b border-white/5" style={{background:`${course.color}10`}}>
                <div className="text-sm font-semibold uppercase tracking-widest mb-3" style={{color:course.color}}>{course.tag}</div>
                <div className="font-bold text-2xl text-[#ede9ff] mb-3" style={{fontFamily:"'Clash Display',sans-serif"}}>{course.icon} {course.title}</div>
                <div className="text-sm text-[#6e6a8a] leading-relaxed">{course.description}</div>
                <div className="flex items-center gap-3 mt-4">
                  <span className="text-sm px-3 py-1 rounded-full font-semibold" style={{background:`${DIFFICULTY_COLORS[course.difficulty]}20`,color:DIFFICULTY_COLORS[course.difficulty]}}>
                    {course.difficulty}
                  </span>
                  <span className="text-sm text-[#6e6a8a]">{course.totalModules} modules</span>
                  <span className="text-sm text-[#6e6a8a]">⚡ +{course.xpReward} XP</span>
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between text-sm text-[#6e6a8a] mb-2">
                  <span>{prog?.completedModules??0}/{course.totalModules} modules</span>
                  <span style={{color:course.color,fontWeight:700}}>{pct}%</span>
                </div>
                <div className="h-2 bg-[#1e1e2a] rounded-full overflow-hidden mb-5">
                  <div className="h-full rounded-full transition-all duration-700" style={{width:`${pct}%`,background:course.color}} />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#6e6a8a]">⚡ +{course.xpReward} XP on completion</span>
                  <form action={async () => { "use server"; await updateCourseProgress(course.id, 12); }}>
                    <button type="submit" className="text-sm font-semibold px-5 py-2.5 rounded-xl border transition-all hover:-translate-y-px"
                      style={{background:pct>0?course.color:"transparent",color:pct>0?(course.color==="#ffb84d"?"#000":"#fff"):course.color,borderColor:course.color}}>
                      {done ? "✓ Completed" : pct===0 ? "Start" : "Continue"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
