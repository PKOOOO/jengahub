"use server";

import { db } from "./db";
import {
  users, courses, userCourseProgress, quizzes,
  quizResults, chatMessages, mentorSessions,
  holoSessions, holoAttendees, userBadges,
} from "./db/schema";
import { eq, desc, and } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { BADGE_DEFINITIONS, xpToLevel } from "./utils";

// ── helpers ──────────────────────────────────────────────────────────────────
async function addXP(userId: string, amount: number) {
  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
  if (!user) return;
  const newXP = user.xp + amount;
  await db.update(users).set({ xp: newXP, level: xpToLevel(newXP) }).where(eq(users.id, userId));
  if (newXP >= 1000 && user.xp < 1000) await awardBadge(userId, "xp_1000");
  if (newXP >= 5000 && user.xp < 5000) await awardBadge(userId, "xp_5000");
}

async function awardBadge(userId: string, badgeId: string) {
  const def = BADGE_DEFINITIONS[badgeId];
  if (!def) return;
  const existing = await db.query.userBadges.findFirst({
    where: and(eq(userBadges.userId, userId), eq(userBadges.badgeId, badgeId)),
  });
  if (!existing) {
    await db.insert(userBadges).values({ userId, badgeId, badgeName: def.name, badgeIcon: def.icon });
  }
}

// ── user ─────────────────────────────────────────────────────────────────────
export async function ensureUser(id: string, name: string, email: string, avatarUrl?: string) {
  const existing = await db.query.users.findFirst({ where: eq(users.id, id) });
  if (!existing) {
    await db.insert(users).values({ id, name, email, avatarUrl: avatarUrl ?? null, xp: 0, level: 1, streak: 0 });
  } else {
    await db.update(users).set({ lastActiveAt: new Date() }).where(eq(users.id, id));
  }
}

export async function getUser(userId: string) {
  return db.query.users.findFirst({ where: eq(users.id, userId) });
}

export async function getLeaderboard(limit = 20) {
  return db.select({ id: users.id, name: users.name, xp: users.xp, level: users.level, streak: users.streak })
    .from(users).orderBy(desc(users.xp)).limit(limit);
}

export async function getUserBadges(userId: string) {
  return db.query.userBadges.findMany({
    where: eq(userBadges.userId, userId),
    orderBy: [desc(userBadges.earnedAt)],
  });
}

// ── courses ───────────────────────────────────────────────────────────────────
export async function getCourses() {
  return db.query.courses.findMany({ orderBy: [courses.createdAt] });
}

export async function getUserProgress(userId: string) {
  return db.query.userCourseProgress.findMany({ where: eq(userCourseProgress.userId, userId) });
}

export async function updateCourseProgress(courseId: string, delta: number) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const course = await db.query.courses.findFirst({ where: eq(courses.id, courseId) });
  if (!course) throw new Error("Course not found");

  const existing = await db.query.userCourseProgress.findFirst({
    where: and(eq(userCourseProgress.userId, userId), eq(userCourseProgress.courseId, courseId)),
  });

  if (!existing) {
    const pct = Math.min(100, delta);
    await db.insert(userCourseProgress).values({
      userId, courseId, progress: pct,
      completedModules: Math.ceil((pct / 100) * course.totalModules),
      completed: pct >= 100,
      completedAt: pct >= 100 ? new Date() : null,
    });
    await addXP(userId, Math.floor((pct / 100) * course.xpReward));
  } else {
    const newPct = Math.min(100, existing.progress + delta);
    const wasCompleted = existing.completed;
    await db.update(userCourseProgress).set({
      progress: newPct,
      completedModules: Math.ceil((newPct / 100) * course.totalModules),
      completed: newPct >= 100,
      completedAt: newPct >= 100 && !wasCompleted ? new Date() : existing.completedAt,
    }).where(eq(userCourseProgress.id, existing.id));
    const xpGain = Math.floor(((newPct - existing.progress) / 100) * course.xpReward);
    if (xpGain > 0) await addXP(userId, xpGain);
    if (newPct >= 100 && !wasCompleted) await awardBadge(userId, "course_complete");
  }
  revalidatePath("/dashboard");
  revalidatePath("/courses");
}

// ── quizzes ───────────────────────────────────────────────────────────────────
export async function getQuizzes(courseId?: string) {
  if (courseId) return db.query.quizzes.findMany({ where: eq(quizzes.courseId, courseId) });
  return db.query.quizzes.findMany();
}

export async function getUserQuizResults(userId: string) {
  return db.query.quizResults.findMany({
    where: eq(quizResults.userId, userId),
    orderBy: [desc(quizResults.answeredAt)],
  });
}

export async function submitQuizAnswer(quizId: string, selectedIndex: number) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const quiz = await db.query.quizzes.findFirst({ where: eq(quizzes.id, quizId) });
  if (!quiz) throw new Error("Quiz not found");

  const correct = selectedIndex === quiz.correctIndex;
  const xpEarned = correct ? quiz.xpReward : 0;

  await db.insert(quizResults).values({ userId, quizId, selectedIndex, correct, xpEarned });
  if (correct) {
    await addXP(userId, xpEarned);
    const allCorrect = await db.query.quizResults.findMany({
      where: and(eq(quizResults.userId, userId), eq(quizResults.correct, true)),
    });
    if (allCorrect.length === 1) await awardBadge(userId, "first_quiz");
  }
  revalidatePath("/quiz");
  return { correct, xpEarned, explanation: quiz.explanation };
}

// ── chat ──────────────────────────────────────────────────────────────────────
export async function getChatHistory(userId: string) {
  return db.query.chatMessages.findMany({
    where: eq(chatMessages.userId, userId),
    orderBy: [chatMessages.createdAt],
    limit: 60,
  });
}

export async function saveChatMessage(role: "user" | "assistant", content: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  await db.insert(chatMessages).values({ userId, role, content });
}

// ── mentor sessions ───────────────────────────────────────────────────────────
export async function startMentorSession(topic: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const [session] = await db.insert(mentorSessions).values({ userId, topic }).returning();
  await awardBadge(userId, "mentor_session");
  return session;
}

export async function endMentorSession(sessionId: string, summary: string, duration: number) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const xpEarned = Math.min(100, duration * 2);
  await db.update(mentorSessions).set({ summary, duration, xpEarned, endedAt: new Date() })
    .where(eq(mentorSessions.id, sessionId));
  await addXP(userId, xpEarned);
}

// ── holo sessions ─────────────────────────────────────────────────────────────
export async function getHoloSessions() {
  const rows = await db.query.holoSessions.findMany({ orderBy: [holoSessions.scheduledAt] });
  // enrich with host name
  const enriched = await Promise.all(rows.map(async (s) => {
    const host = await db.query.users.findFirst({ where: eq(users.id, s.hostId) });
    return { ...s, host: host ? { name: host.name } : { name: "Host" } };
  }));
  return enriched;
}

export async function createHoloSession(title: string, courseId: string | null, scheduledAt: Date, duration: number) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const [session] = await db.insert(holoSessions).values({
    title, hostId: userId, courseId: courseId ?? undefined,
    roomCode, scheduledAt, duration, status: "scheduled",
  }).returning();
  revalidatePath("/holoclassroom");
  return session;
}

export async function joinHoloSession(sessionId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const existing = await db.query.holoAttendees.findFirst({
    where: and(eq(holoAttendees.sessionId, sessionId), eq(holoAttendees.userId, userId)),
  });
  if (!existing) {
    await db.insert(holoAttendees).values({ sessionId, userId, xpEarned: 25 });
    await addXP(userId, 25);
    await awardBadge(userId, "holo_attendee");
  }
  revalidatePath("/holoclassroom");
}
