"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { xpToLevel, xpProgressPct, formatXP } from "@/lib/utils";

const NAV = [
  { href:"/dashboard",     icon:"⌂",  label:"Dashboard" },
  { href:"/courses",       icon:"📚", label:"Courses" },
  { href:"/tutor",         icon:"🤖", label:"AI Tutor" },
  { href:"/pods",          icon:"🛡️", label:"Mentor Pods" },
  { href:"/holoclassroom", icon:"🌐", label:"Holo-Classroom" },
  { href:"/quiz",          icon:"❓", label:"Quizzes" },
  { href:"/leaderboard",   icon:"🏆", label:"Leaderboard" },
];

export function Sidebar({ xp, streak, userId }: { xp: number; streak: number; userId: string }) {
  const pathname = usePathname();
  const level = xpToLevel(xp);
  const pct   = xpProgressPct(xp);

  return (
    <aside className="w-[260px] flex-shrink-0 bg-[#0e0e14] border-r border-white/5 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#8875ff] rounded-[10px] flex items-center justify-center text-xl animate-glow">🧱</div>
          <div>
            <div className="font-bold text-lg text-[#ede9ff]" style={{fontFamily:"'Clash Display',sans-serif"}}>Jenga Hub</div>
            <div className="text-xs text-[#6e6a8a] uppercase tracking-widest">AI Education</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
        <div className="text-xs text-[#6e6a8a] uppercase tracking-widest px-3 pt-2 pb-2 font-semibold">Learn</div>
        {NAV.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl text-base font-medium transition-all ${active ? "bg-[#8875ff18] text-[#8875ff]" : "text-[#6e6a8a] hover:text-[#9b97b8] hover:bg-white/[0.03]"}`}>
              <span className="text-xl w-6 text-center">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* XP bar */}
      <div className="px-5 py-4 border-t border-white/5">
        <div className="flex justify-between text-sm text-[#6e6a8a] mb-2">
          <span>Level {level}</span>
          <span>{formatXP(xp)} XP</span>
        </div>
        <div className="h-2 bg-[#1e1e2a] rounded-full overflow-hidden">
          <div className="h-full bg-[#8875ff] rounded-full transition-all duration-700" style={{width:`${pct}%`}} />
        </div>
        {streak > 0 && <div className="mt-2 text-sm text-[#ffb84d]">🔥 {streak}-day streak</div>}
      </div>

      {/* User */}
      <div className="px-5 py-4 border-t border-white/5 flex items-center gap-3">
        <UserButton afterSignOutUrl="/" />
        <div className="min-w-0">
          <div className="text-sm font-medium text-[#ede9ff] truncate">My Account</div>
          <div className="text-xs text-[#6e6a8a]">Lv {level} · {formatXP(xp)} XP</div>
        </div>
      </div>
    </aside>
  );
}
