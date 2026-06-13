import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-[#060608] flex flex-col overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-[500px] h-[400px] bg-[#8875ff08] rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[350px] bg-[#00cba908] rounded-full blur-3xl" />
        <div className="absolute inset-0" style={{ backgroundImage:"linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px)", backgroundSize:"48px 48px" }} />
      </div>

      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#8875ff] rounded-xl flex items-center justify-center text-lg animate-glow">🧱</div>
          <div>
            <div className="font-bold text-sm text-[#ede9ff]" style={{fontFamily:"'Clash Display',sans-serif"}}>Jenga Hub</div>
            <div className="text-[9px] text-[#6e6a8a] uppercase tracking-widest">Smart Learning</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/sign-in" className="text-sm text-[#9b97b8] hover:text-[#ede9ff] transition-colors px-4 py-2">Sign in</Link>
          <Link href="/sign-up" className="text-sm font-semibold bg-[#8875ff] text-white px-5 py-2.5 rounded-xl hover:bg-[#7c69f5] transition-all">Get started →</Link>
        </div>
      </nav>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-24">
        <div className="inline-flex items-center gap-2 bg-[#8875ff15] border border-[#8875ff30] rounded-full px-4 py-2 text-sm text-[#8875ff] mb-8 animate-fade-up">
          <span className="w-2 h-2 bg-[#00cba9] rounded-full"></span>
          AI Mentor Pods · Holo-Classrooms · Live Gamification
        </div>
        <h1 className="font-bold text-5xl md:text-7xl text-[#ede9ff] max-w-4xl leading-tight mb-6 animate-fade-up-1" style={{fontFamily:"'Clash Display',sans-serif"}}>
          Learn anything like it&apos;s <span className="text-[#8875ff]">meant</span> to be learned
        </h1>
        <p className="text-lg text-[#6e6a8a] max-w-xl leading-relaxed mb-10 animate-fade-up-2">
          Maths, Science, History, Literature and more — with a Claude-powered tutor, live holo-classrooms, and personal mentor pods.
        </p>
        <div className="flex items-center gap-4 animate-fade-up-3">
          <Link href="/sign-up" className="bg-[#8875ff] text-white font-semibold px-8 py-4 rounded-2xl hover:bg-[#7c69f5] transition-all hover:-translate-y-0.5 text-sm">Start learning free →</Link>
          <Link href="/sign-in" className="border border-white/10 text-[#9b97b8] font-medium px-8 py-4 rounded-2xl hover:border-white/20 hover:text-[#ede9ff] transition-all text-sm">Sign in</Link>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-16 animate-fade-up-4">
          {[["📚","6 subjects"],["🤖","Claude tutor"],["🌐","Holo-classrooms"],["🏆","Gamification"],["🛡️","Mentor pods"],["⚡","Real XP system"]].map(([icon,label]) => (
            <div key={label} className="flex items-center gap-2 bg-[#0e0e14] border border-white/5 rounded-full px-4 py-2 text-sm text-[#9b97b8]">
              <span>{icon}</span>{label}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
