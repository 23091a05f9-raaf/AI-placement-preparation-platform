import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertInterview } from "@shared/schema";

export function useInterviews() {
  return useQuery({
    queryKey: [api.interviews.list.path],
    queryFn: async () => {
      const res = await fetch(api.interviews.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch interviews");
      return api.interviews.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateInterview() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertInterview) => {
      const res = await fetch(api.interviews.create.path, {
        method: api.interviews.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create interview");
      return api.interviews.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.interviews.list.path] });
      toast({ title: "Interview Ready", description: "Your AI interviewer is ready." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not create interview.", variant: "destructive" });
    }
  });
}

export function useAnswerInterview() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, questionIndex, answer }: { id: number, questionIndex: number, answer: string }) => {
      const url = buildUrl(api.interviews.answer.path, { id });
      const res = await fetch(url, {
        method: api.interviews.answer.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionIndex, answer }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to submit answer");
      return api.interviews.answer.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.interviews.list.path] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to evaluate answer.", variant: "destructive" });
    }
  });
}
