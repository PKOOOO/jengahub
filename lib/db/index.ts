import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const sql = neon(process.env.DATABASE_URL!);

// relations needed for .with() queries
import { relations } from "drizzle-orm";

export const usersRelations = relations(schema.users, ({ many }) => ({
  progress:       many(schema.userCourseProgress),
  quizResults:    many(schema.quizResults),
  chatMessages:   many(schema.chatMessages),
  mentorSessions: many(schema.mentorSessions),
  badges:         many(schema.userBadges),
  holoSessions:   many(schema.holoSessions, { relationName: "host" }),
  attendances:    many(schema.holoAttendees),
}));

export const coursesRelations = relations(schema.courses, ({ many }) => ({
  progress: many(schema.userCourseProgress),
  quizzes:  many(schema.quizzes),
}));

export const userCourseProgressRelations = relations(schema.userCourseProgress, ({ one }) => ({
  user:   one(schema.users,   { fields:[schema.userCourseProgress.userId],   references:[schema.users.id] }),
  course: one(schema.courses, { fields:[schema.userCourseProgress.courseId], references:[schema.courses.id] }),
}));

export const quizzesRelations = relations(schema.quizzes, ({ one, many }) => ({
  course:  one(schema.courses, { fields:[schema.quizzes.courseId], references:[schema.courses.id] }),
  results: many(schema.quizResults),
}));

export const quizResultsRelations = relations(schema.quizResults, ({ one }) => ({
  user: one(schema.users,   { fields:[schema.quizResults.userId],  references:[schema.users.id] }),
  quiz: one(schema.quizzes, { fields:[schema.quizResults.quizId],  references:[schema.quizzes.id] }),
}));

export const chatMessagesRelations = relations(schema.chatMessages, ({ one }) => ({
  user: one(schema.users, { fields:[schema.chatMessages.userId], references:[schema.users.id] }),
}));

export const mentorSessionsRelations = relations(schema.mentorSessions, ({ one }) => ({
  user: one(schema.users, { fields:[schema.mentorSessions.userId], references:[schema.users.id] }),
}));

export const holoSessionsRelations = relations(schema.holoSessions, ({ one, many }) => ({
  host:      one(schema.users,   { fields:[schema.holoSessions.hostId],   references:[schema.users.id],   relationName:"host" }),
  course:    one(schema.courses, { fields:[schema.holoSessions.courseId], references:[schema.courses.id] }),
  attendees: many(schema.holoAttendees),
}));

export const holoAttendeesRelations = relations(schema.holoAttendees, ({ one }) => ({
  session: one(schema.holoSessions, { fields:[schema.holoAttendees.sessionId], references:[schema.holoSessions.id] }),
  user:    one(schema.users,        { fields:[schema.holoAttendees.userId],    references:[schema.users.id] }),
}));

export const userBadgesRelations = relations(schema.userBadges, ({ one }) => ({
  user: one(schema.users, { fields:[schema.userBadges.userId], references:[schema.users.id] }),
}));

export const db = drizzle(sql, { schema: { ...schema, usersRelations, coursesRelations, userCourseProgressRelations, quizzesRelations, quizResultsRelations, chatMessagesRelations, mentorSessionsRelations, holoSessionsRelations, holoAttendeesRelations, userBadgesRelations } });
