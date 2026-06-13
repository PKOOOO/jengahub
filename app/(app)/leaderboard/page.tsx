import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getLeaderboard, getUser, getUserBadges } from "@/lib/actions";
import { xpToLevel } from "@/lib/utils";

export default async function LeaderboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [leaderboard, user, badges] = await Promise.all([
    getLeaderboard(20), getUser(userId), getUserBadges(userId),
  ]);
  const myRank  = leaderboard.findIndex(u => u.id === userId) + 1;
  const medals  = ["🥇","🥈","🥉"];
  const avatarColors = ["#8875ff","#00cba9","#ffb84d","#ff7060","#ff6eb0","#a78bfa"];

  return (
    <div className="p-8 max-w-3xl animate-fade-up">
      <div className="mb-8">
        <h1 className="font-bold text-4xl text-[#ede9ff] mb-2" style={{fontFamily:"'Clash Display',sans-serif"}}>🏆 Leaderboard</h1>
        <p className="text-[#6e6a8a] text-base">Top learners by XP · Earn XP from courses, quizzes &amp; sessions</p>
      </div>

      {myRank > 0 && (
        <div className="bg-[#00cba915] border border-[#00cba930] rounded-2xl p-5 mb-6 flex items-center gap-4">
          <div className="text-3xl">{myRank<=3 ? medals[myRank-1] : `#${myRank}`}</div>
          <div className="flex-1">
            <div className="text-base font-semibold text-[#ede9ff]">Your ranking</div>
            <div className="text-sm text-[#6e6a8a]">
              Level {xpToLevel(user?.xp??0)} · {(user?.xp??0).toLocaleString()} XP
              {user?.streak ? ` · 🔥 ${user.streak}-day streak` : ""}
            </div>
          </div>
          <div className="text-right">
            <div className="font-bold text-2xl text-[#00cba9]" style={{fontFamily:"'Clash Display',sans-serif"}}>#{myRank}</div>
            <div className="text-sm text-[#6e6a8a]">of {leaderboard.length}</div>
          </div>
        </div>
      )}

      <div className="space-y-2 mb-8">
        {leaderboard.length === 0 && (
          <div className="text-center py-16 text-[#6e6a8a]">
            <div className="text-5xl mb-4">🏆</div>
            <div className="font-bold text-xl mb-2" style={{fontFamily:"'Clash Display',sans-serif"}}>No learners yet</div>
            <div className="text-base">Be the first to earn XP!</div>
          </div>
        )}
        {leaderboard.map((entry, i) => {
          const isMe = entry.id === userId;
          const initials = entry.name.split(" ").map((n:string)=>n[0]).join("").slice(0,2).toUpperCase();
          const avatarColor = avatarColors[i % avatarColors.length];
          return (
            <div key={entry.id} className={`flex items-center gap-4 p-5 rounded-2xl border transition-all ${isMe ? "bg-[#00cba915] border-[#00cba933]" : "bg-[#0e0e14] border-white/5 hover:border-white/10"}`}>
              <div className="font-bold text-xl w-8 text-center flex-shrink-0" style={{fontFamily:"'Clash Display',sans-serif",color:i===0?"#ffb84d":i===1?"#aaaacc":i===2?"#cd7f32":"#6e6a8a"}}>
                {i < 3 ? medals[i] : i+1}
              </div>
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-base font-bold flex-shrink-0"
                style={{background:avatarColor, color:avatarColor==="#ffb84d"?"#000":"#fff"}}>
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`font-semibold text-base ${isMe?"text-[#00cba9]":"text-[#ede9ff]"}`}>
                  {entry.name}{isMe && <span className="ml-2 text-sm opacity-70">(you)</span>}
                </div>
                <div className="text-sm text-[#6e6a8a]">
                  Level {entry.level}{entry.streak > 0 ? ` · 🔥 ${entry.streak}-day streak` : ""}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="font-bold text-xl" style={{fontFamily:"'Clash Display',sans-serif",color:isMe?"#00cba9":avatarColor}}>
                  {entry.xp.toLocaleString()}
                </div>
                <div className="text-sm text-[#6e6a8a]">XP</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-[#0e0e14] border border-white/5 rounded-2xl p-6 mb-6">
        <div className="font-bold text-lg mb-5" style={{fontFamily:"'Clash Display',sans-serif"}}>How to earn XP</div>
        <div className="grid grid-cols-2 gap-4">
          {[["❓","Correct quiz answer","+50 XP"],["📚","Complete a course","+200–400 XP"],["🛡️","Mentor pod session","+2 XP/min"],["🌐","Attend holo-classroom","+25 XP"]].map(([icon,action,xp]) => (
            <div key={action} className="flex items-center gap-3 p-4 bg-[#16161f] rounded-xl">
              <span className="text-2xl">{icon}</span>
              <div>
                <div className="text-sm font-medium text-[#ede9ff]">{action}</div>
                <div className="text-sm text-[#8875ff] font-semibold">{xp}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {badges.length > 0 && (
        <div>
          <div className="font-bold text-lg mb-4" style={{fontFamily:"'Clash Display',sans-serif"}}>Your badges</div>
          <div className="flex flex-wrap gap-3">
            {badges.map(b => (
              <div key={b.id} className="flex items-center gap-2 bg-[#0e0e14] border border-white/5 rounded-xl px-4 py-3">
                <span className="text-xl">{b.badgeIcon}</span>
                <span className="text-sm text-[#9b97b8] font-medium">{b.badgeName}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
