import { db } from "./db";
import {
  users, interviews, resumes, problems, userProblems, studyPlans,
  type User, type InsertUser,
  type Interview, type InsertInterview,
  type Resume, type InsertResume,
  type Problem, type InsertProblem,
  type UserProblem, type InsertUserProblem,
  type StudyPlan, type InsertStudyPlan
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getInterviews(userId: string): Promise<Interview[]>;
  createInterview(userId: string, interview: Omit<InsertInterview, 'userId'> & { questions: any[] }): Promise<Interview>;
  updateInterview(id: number, interview: Partial<Interview>): Promise<Interview>;

  getResumes(userId: string): Promise<Resume[]>;
  createResume(userId: string, resume: Omit<InsertResume, 'userId'> & { score: number, feedback: string, skills: string[] }): Promise<Resume>;

  getProblems(): Promise<Problem[]>;
  createProblem(problem: InsertProblem): Promise<Problem>;
  
  getUserProblems(userId: string): Promise<UserProblem[]>;
  toggleUserProblem(userId: string, problemId: number): Promise<UserProblem>;

  getStudyPlans(userId: string): Promise<StudyPlan[]>;
  createStudyPlan(userId: string, plan: Omit<InsertStudyPlan, 'userId'>): Promise<StudyPlan>;
  updateStudyPlan(id: number, plan: Partial<StudyPlan>): Promise<StudyPlan>;
  deleteStudyPlan(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getInterviews(userId: string): Promise<Interview[]> {
    return await db.select().from(interviews).where(eq(interviews.userId, userId));
  }

  async createInterview(userId: string, interview: Omit<InsertInterview, 'userId'> & { questions: any[] }): Promise<Interview> {
    const [created] = await db.insert(interviews).values({ ...interview, userId }).returning();
    return created;
  }

  async updateInterview(id: number, updates: Partial<Interview>): Promise<Interview> {
    const [updated] = await db.update(interviews).set(updates).where(eq(interviews.id, id)).returning();
    return updated;
  }

  async getResumes(userId: string): Promise<Resume[]> {
    return await db.select().from(resumes).where(eq(resumes.userId, userId));
  }

  async createResume(userId: string, resume: Omit<InsertResume, 'userId'> & { score: number, feedback: string, skills: string[] }): Promise<Resume> {
    const [created] = await db.insert(resumes).values({ ...resume, userId }).returning();
    return created;
  }

  async getProblems(): Promise<Problem[]> {
    return await db.select().from(problems);
  }

  async createProblem(problem: InsertProblem): Promise<Problem> {
    const [created] = await db.insert(problems).values(problem).returning();
    return created;
  }

  async getUserProblems(userId: string): Promise<UserProblem[]> {
    return await db.select().from(userProblems).where(eq(userProblems.userId, userId));
  }

  async toggleUserProblem(userId: string, problemId: number): Promise<UserProblem> {
    const [existing] = await db.select().from(userProblems).where(and(eq(userProblems.userId, userId), eq(userProblems.problemId, problemId)));
    if (existing) {
      const [updated] = await db.update(userProblems).set({ completed: !existing.completed }).where(eq(userProblems.id, existing.id)).returning();
      return updated;
    }
    const [created] = await db.insert(userProblems).values({ userId, problemId, completed: true }).returning();
    return created;
  }

  async getStudyPlans(userId: string): Promise<StudyPlan[]> {
    return await db.select().from(studyPlans).where(eq(studyPlans.userId, userId));
  }

  async createStudyPlan(userId: string, plan: Omit<InsertStudyPlan, 'userId'>): Promise<StudyPlan> {
    const [created] = await db.insert(studyPlans).values({ ...plan, userId }).returning();
    return created;
  }

  async updateStudyPlan(id: number, updates: Partial<StudyPlan>): Promise<StudyPlan> {
    const [updated] = await db.update(studyPlans).set(updates).where(eq(studyPlans.id, id)).returning();
    return updated;
  }

  async deleteStudyPlan(id: number): Promise<void> {
    await db.delete(studyPlans).where(eq(studyPlans.id, id));
  }
}

export const storage = new DatabaseStorage();
