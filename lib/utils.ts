import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export function xpToLevel(xp: number) { return Math.floor(xp / 500) + 1; }
export function xpProgressPct(xp: number) { return ((xp % 500) / 500) * 100; }
export function formatXP(xp: number) { return xp >= 1000 ? `${(xp/1000).toFixed(1)}k` : String(xp); }

export const BADGE_DEFINITIONS: Record<string, { name: string; icon: string }> = {
  first_quiz:      { name: "First Answer",    icon: "❓" },
  streak_3:        { name: "On a Roll",        icon: "🔥" },
  streak_7:        { name: "Week Warrior",     icon: "⚡" },
  course_complete: { name: "Graduate",         icon: "🎓" },
  quiz_perfect:    { name: "Perfect Score",    icon: "⭐" },
  holo_attendee:   { name: "Holonaut",         icon: "🌐" },
  mentor_session:  { name: "Mentee",           icon: "🛡️" },
  xp_1000:         { name: "Rising Star",      icon: "🚀" },
  xp_5000:         { name: "Knowledge Seeker", icon: "🏆" },
};

export const DIFFICULTY_COLORS: Record<string, string> = {
  beginner:     "#00cba9",
  intermediate: "#ffb84d",
  advanced:     "#ff7060",
};
