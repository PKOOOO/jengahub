import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getQuizzes, getCourses, getUserQuizResults } from "@/lib/actions";
import { QuizClient } from "@/components/quiz/QuizClient";

export default async function QuizPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [allQuizzes, courses, results] = await Promise.all([
    getQuizzes(),
    getCourses(),
    getUserQuizResults(userId),
  ]);

  return (
    <div className="p-8 max-w-3xl animate-fade-up">
      <div className="mb-8">
        <h1 className="font-bold text-4xl text-[#ede9ff] mb-2" style={{fontFamily:"'Clash Display',sans-serif"}}>❓ Quizzes</h1>
        <p className="text-[#6e6a8a] text-base">{allQuizzes.length} questions · +50 XP per correct answer</p>
      </div>
      <QuizClient
        quizzes={allQuizzes}
        courses={courses}
        prevResults={results.map(r => ({ quizId: r.quizId, correct: r.correct }))}
      />
    </div>
  );
}
