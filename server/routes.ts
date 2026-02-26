import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  // Require auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    next();
  };

  // Interviews
  app.post(api.interviews.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.interviews.create.input.parse(req.body);
      // Generate questions via OpenAI
      const aiResponse = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are an expert technical interviewer. Generate 3 technical interview questions for the following role and difficulty. Return JSON with a 'questions' array containing objects with 'q' (the question string)." },
          { role: "user", content: `Role: ${input.role}, Difficulty: ${input.difficulty}` }
        ],
        response_format: { type: "json_object" }
      });
      
      const content = aiResponse.choices[0]?.message?.content;
      if (!content) throw new Error("Failed to generate questions");
      const parsed = JSON.parse(content);
      const questions = (parsed.questions || []).map((q: any) => ({ q: q.q || q, a: "", feedback: "", score: 0 }));

      const interview = await storage.createInterview(req.user!.id, { ...input, questions });
      res.status(201).json(interview);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.interviews.list.path, requireAuth, async (req, res) => {
    const interviews = await storage.getInterviews(req.user!.id);
    res.json(interviews);
  });

  app.post(api.interviews.answer.path, requireAuth, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { questionIndex, answer } = api.interviews.answer.input.parse(req.body);
      
      const interviews = await storage.getInterviews(req.user!.id);
      const interview = interviews.find(i => i.id === id);
      if (!interview) return res.status(404).json({ message: "Interview not found" });

      const questions = [...(interview.questions as any[])];
      if (!questions[questionIndex]) return res.status(400).json({ message: "Invalid question index" });

      // Evaluate answer via OpenAI
      const aiResponse = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are an expert technical interviewer. Evaluate the answer to the interview question. Return JSON with 'score' (0-100) and 'feedback' (string with constructive feedback)." },
          { role: "user", content: `Question: ${questions[questionIndex].q}\nAnswer: ${answer}` }
        ],
        response_format: { type: "json_object" }
      });

      const evalData = JSON.parse(aiResponse.choices[0]?.message?.content || '{"score": 0, "feedback": "Evaluation failed"}');
      
      questions[questionIndex] = {
        ...questions[questionIndex],
        a: answer,
        score: evalData.score,
        feedback: evalData.feedback
      };

      const updated = await storage.updateInterview(id, { questions });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // Resumes
  app.post(api.resumes.analyze.path, requireAuth, async (req, res) => {
    try {
      const input = api.resumes.analyze.input.parse(req.body);
      
      const aiResponse = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "You are an expert ATS and resume analyzer. Evaluate the provided resume content. Return JSON with 'score' (0-100 ATS score), 'feedback' (string), and 'skills' (array of strings, suggested skills to add)." },
          { role: "user", content: `Resume Content: ${input.content}` }
        ],
        response_format: { type: "json_object" }
      });

      const evalData = JSON.parse(aiResponse.choices[0]?.message?.content || '{"score": 0, "feedback": "Failed", "skills": []}');

      const resume = await storage.createResume(req.user!.id, {
        content: input.content,
        score: evalData.score,
        feedback: evalData.feedback,
        skills: evalData.skills || []
      });

      res.status(201).json(resume);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.resumes.list.path, requireAuth, async (req, res) => {
    const resumes = await storage.getResumes(req.user!.id);
    res.json(resumes);
  });

  // Problems
  app.get(api.problems.list.path, async (req, res) => {
    const problems = await storage.getProblems();
    res.json(problems);
  });

  app.get(api.problems.progress.path, requireAuth, async (req, res) => {
    const progress = await storage.getUserProblems(req.user!.id);
    res.json(progress);
  });

  app.post(api.problems.toggleProgress.path, requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const progress = await storage.toggleUserProblem(req.user!.id, id);
    res.json(progress);
  });

  // Study Plans
  app.post(api.studyPlans.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.studyPlans.create.input.parse(req.body);
      const plan = await storage.createStudyPlan(req.user!.id, input);
      res.status(201).json(plan);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.studyPlans.list.path, requireAuth, async (req, res) => {
    const plans = await storage.getStudyPlans(req.user!.id);
    res.json(plans);
  });

  app.put(api.studyPlans.update.path, requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    try {
      const updated = await storage.updateStudyPlan(id, req.body);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete(api.studyPlans.delete.path, requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    await storage.deleteStudyPlan(id);
    res.status(204).end();
  });

  // Seed DB with some problems if empty
  const existingProblems = await storage.getProblems();
  if (existingProblems.length === 0) {
    const sampleProblems = [
      { title: "Two Sum", difficulty: "Easy", category: "Arrays & Hashing", description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target." },
      { title: "Valid Anagram", difficulty: "Easy", category: "Arrays & Hashing", description: "Given two strings s and t, return true if t is an anagram of s, and false otherwise." },
      { title: "LRU Cache", difficulty: "Medium", category: "Linked List", description: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache." },
      { title: "Merge K Sorted Lists", difficulty: "Hard", category: "Linked List", description: "You are given an array of k linked-lists lists, each linked-list is sorted in ascending order." }
    ];
    for (const p of sampleProblems) {
      await storage.createProblem(p);
    }
  }

  return httpServer;
}
