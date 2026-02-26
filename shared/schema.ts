import { sql } from "drizzle-orm";
import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  streak: integer("streak").default(0),
});

export const interviews = pgTable("interviews", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  role: text("role").notNull(),
  difficulty: text("difficulty").notNull(),
  // Array of { q: string, a: string, feedback: string, score: number }
  questions: jsonb("questions").notNull(), 
  createdAt: timestamp("created_at").defaultNow(),
});

export const resumes = pgTable("resumes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  score: integer("score"),
  feedback: text("feedback"),
  skills: jsonb("skills"), // Array of suggested skills strings
  createdAt: timestamp("created_at").defaultNow(),
});

export const problems = pgTable("problems", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  difficulty: text("difficulty").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
});

export const userProblems = pgTable("user_problems", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  problemId: integer("problem_id").notNull(),
  completed: boolean("completed").default(false),
});

export const studyPlans = pgTable("study_plans", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  // Array of { id: string, title: string, completed: boolean }
  tasks: jsonb("tasks").notNull(), 
  createdAt: timestamp("created_at").defaultNow(),
});

// Zod schemas for inserts
export const insertUserSchema = createInsertSchema(users).pick({ username: true, password: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const insertInterviewSchema = createInsertSchema(interviews).omit({ id: true, userId: true, questions: true, createdAt: true });
export type InsertInterview = z.infer<typeof insertInterviewSchema>;
export type Interview = typeof interviews.$inferSelect;

export const insertResumeSchema = createInsertSchema(resumes).omit({ id: true, userId: true, score: true, feedback: true, skills: true, createdAt: true });
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type Resume = typeof resumes.$inferSelect;

export const insertProblemSchema = createInsertSchema(problems).omit({ id: true });
export type InsertProblem = z.infer<typeof insertProblemSchema>;
export type Problem = typeof problems.$inferSelect;

export const insertUserProblemSchema = createInsertSchema(userProblems).omit({ id: true, userId: true });
export type InsertUserProblem = z.infer<typeof insertUserProblemSchema>;
export type UserProblem = typeof userProblems.$inferSelect;

export const insertStudyPlanSchema = createInsertSchema(studyPlans).omit({ id: true, userId: true, createdAt: true });
export type InsertStudyPlan = z.infer<typeof insertStudyPlanSchema>;
export type StudyPlan = typeof studyPlans.$inferSelect;
