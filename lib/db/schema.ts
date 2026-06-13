import {
  pgTable, text, integer, boolean, timestamp, uuid, jsonb,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id:           text("id").primaryKey(),
  name:         text("name").notNull(),
  email:        text("email").notNull().unique(),
  avatarUrl:    text("avatar_url"),
  xp:           integer("xp").default(0).notNull(),
  level:        integer("level").default(1).notNull(),
  streak:       integer("streak").default(0).notNull(),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  createdAt:    timestamp("created_at").defaultNow().notNull(),
});

export const courses = pgTable("courses", {
  id:           uuid("id").primaryKey().defaultRandom(),
  title:        text("title").notNull(),
  description:  text("description").notNull(),
  tag:          text("tag").notNull(),
  icon:         text("icon").notNull(),
  color:        text("color").notNull(),
  totalModules: integer("total_modules").default(10).notNull(),
  xpReward:     integer("xp_reward").default(200).notNull(),
  difficulty:   text("difficulty").notNull().default("beginner"),
  createdAt:    timestamp("created_at").defaultNow().notNull(),
});

export const userCourseProgress = pgTable("user_course_progress", {
  id:               uuid("id").primaryKey().defaultRandom(),
  userId:           text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  courseId:         uuid("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  progress:         integer("progress").default(0).notNull(),
  completedModules: integer("completed_modules").default(0).notNull(),
  completed:        boolean("completed").default(false).notNull(),
  startedAt:        timestamp("started_at").defaultNow().notNull(),
  completedAt:      timestamp("completed_at"),
});

export const quizzes = pgTable("quizzes", {
  id:           uuid("id").primaryKey().defaultRandom(),
  courseId:     uuid("course_id").references(() => courses.id, { onDelete: "cascade" }).notNull(),
  question:     text("question").notNull(),
  options:      jsonb("options").$type<string[]>().notNull(),
  correctIndex: integer("correct_index").notNull(),
  explanation:  text("explanation").notNull(),
  xpReward:     integer("xp_reward").default(50).notNull(),
  createdAt:    timestamp("created_at").defaultNow().notNull(),
});

export const quizResults = pgTable("quiz_results", {
  id:            uuid("id").primaryKey().defaultRandom(),
  userId:        text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  quizId:        uuid("quiz_id").references(() => quizzes.id, { onDelete: "cascade" }).notNull(),
  selectedIndex: integer("selected_index").notNull(),
  correct:       boolean("correct").notNull(),
  xpEarned:      integer("xp_earned").default(0).notNull(),
  answeredAt:    timestamp("answered_at").defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id:            uuid("id").primaryKey().defaultRandom(),
  userId:        text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  role:          text("role").notNull(),
  content:       text("content").notNull(),
  courseContext: text("course_context"),
  createdAt:     timestamp("created_at").defaultNow().notNull(),
});

export const mentorSessions = pgTable("mentor_sessions", {
  id:        uuid("id").primaryKey().defaultRandom(),
  userId:    text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  topic:     text("topic").notNull(),
  summary:   text("summary"),
  duration:  integer("duration").default(0),
  xpEarned:  integer("xp_earned").default(0),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  endedAt:   timestamp("ended_at"),
});

export const holoSessions = pgTable("holo_sessions", {
  id:           uuid("id").primaryKey().defaultRandom(),
  title:        text("title").notNull(),
  hostId:       text("host_id").references(() => users.id).notNull(),
  courseId:     uuid("course_id").references(() => courses.id),
  roomCode:     text("room_code").notNull().unique(),
  scheduledAt:  timestamp("scheduled_at").notNull(),
  duration:     integer("duration").default(60),
  maxAttendees: integer("max_attendees").default(50),
  status:       text("status").default("scheduled").notNull(),
  createdAt:    timestamp("created_at").defaultNow().notNull(),
});

export const holoAttendees = pgTable("holo_attendees", {
  id:        uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").references(() => holoSessions.id, { onDelete: "cascade" }).notNull(),
  userId:    text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  joinedAt:  timestamp("joined_at").defaultNow().notNull(),
  xpEarned:  integer("xp_earned").default(25),
});

export const userBadges = pgTable("user_badges", {
  id:        uuid("id").primaryKey().defaultRandom(),
  userId:    text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  badgeId:   text("badge_id").notNull(),
  badgeName: text("badge_name").notNull(),
  badgeIcon: text("badge_icon").notNull(),
  earnedAt:  timestamp("earned_at").defaultNow().notNull(),
});

export type User               = typeof users.$inferSelect;
export type Course             = typeof courses.$inferSelect;
export type UserCourseProgress = typeof userCourseProgress.$inferSelect;
export type Quiz               = typeof quizzes.$inferSelect;
export type QuizResult         = typeof quizResults.$inferSelect;
export type ChatMessage        = typeof chatMessages.$inferSelect;
export type MentorSession      = typeof mentorSessions.$inferSelect;
export type HoloSession        = typeof holoSessions.$inferSelect;
export type UserBadge          = typeof userBadges.$inferSelect;
