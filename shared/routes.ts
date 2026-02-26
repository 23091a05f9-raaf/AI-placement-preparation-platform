import { z } from 'zod';
import { 
  insertUserSchema, users,
  insertInterviewSchema, interviews,
  insertResumeSchema, resumes,
  insertProblemSchema, problems,
  insertUserProblemSchema, userProblems,
  insertStudyPlanSchema, studyPlans
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/register' as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: insertUserSchema,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/user' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    }
  },
  interviews: {
    create: {
      method: 'POST' as const,
      path: '/api/interviews' as const,
      input: insertInterviewSchema,
      responses: { 201: z.custom<typeof interviews.$inferSelect>(), 401: errorSchemas.unauthorized }
    },
    list: {
      method: 'GET' as const,
      path: '/api/interviews' as const,
      responses: { 200: z.array(z.custom<typeof interviews.$inferSelect>()), 401: errorSchemas.unauthorized }
    },
    answer: {
      method: 'POST' as const,
      path: '/api/interviews/:id/answer' as const,
      input: z.object({ questionIndex: z.number(), answer: z.string() }),
      responses: { 200: z.custom<typeof interviews.$inferSelect>(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound }
    }
  },
  resumes: {
    analyze: {
      method: 'POST' as const,
      path: '/api/resumes/analyze' as const,
      input: insertResumeSchema,
      responses: { 201: z.custom<typeof resumes.$inferSelect>(), 401: errorSchemas.unauthorized }
    },
    list: {
      method: 'GET' as const,
      path: '/api/resumes' as const,
      responses: { 200: z.array(z.custom<typeof resumes.$inferSelect>()), 401: errorSchemas.unauthorized }
    }
  },
  problems: {
    list: {
      method: 'GET' as const,
      path: '/api/problems' as const,
      responses: { 200: z.array(z.custom<typeof problems.$inferSelect>()) }
    },
    toggleProgress: {
      method: 'POST' as const,
      path: '/api/problems/:id/toggle' as const,
      responses: { 200: z.custom<typeof userProblems.$inferSelect>(), 401: errorSchemas.unauthorized }
    },
    progress: {
      method: 'GET' as const,
      path: '/api/problems/progress' as const,
      responses: { 200: z.array(z.custom<typeof userProblems.$inferSelect>()), 401: errorSchemas.unauthorized }
    }
  },
  studyPlans: {
    create: {
      method: 'POST' as const,
      path: '/api/study-plans' as const,
      input: insertStudyPlanSchema,
      responses: { 201: z.custom<typeof studyPlans.$inferSelect>(), 401: errorSchemas.unauthorized }
    },
    list: {
      method: 'GET' as const,
      path: '/api/study-plans' as const,
      responses: { 200: z.array(z.custom<typeof studyPlans.$inferSelect>()), 401: errorSchemas.unauthorized }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/study-plans/:id' as const,
      input: z.object({ title: z.string(), tasks: z.any() }),
      responses: { 200: z.custom<typeof studyPlans.$inferSelect>(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/study-plans/:id' as const,
      responses: { 204: z.void(), 401: errorSchemas.unauthorized, 404: errorSchemas.notFound }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
