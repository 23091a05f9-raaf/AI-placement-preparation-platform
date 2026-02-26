import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertStudyPlan } from "@shared/schema";

export function useStudyPlans() {
  return useQuery({
    queryKey: [api.studyPlans.list.path],
    queryFn: async () => {
      const res = await fetch(api.studyPlans.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch study plans");
      return api.studyPlans.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateStudyPlan() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertStudyPlan) => {
      const res = await fetch(api.studyPlans.create.path, {
        method: api.studyPlans.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create study plan");
      return api.studyPlans.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.studyPlans.list.path] });
      toast({ title: "Plan Created", description: "Your study plan is ready." });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not create study plan.", variant: "destructive" });
    }
  });
}

export function useUpdateStudyPlan() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, title, tasks }: { id: number, title: string, tasks: any }) => {
      const url = buildUrl(api.studyPlans.update.path, { id });
      const res = await fetch(url, {
        method: api.studyPlans.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, tasks }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update study plan");
      return api.studyPlans.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.studyPlans.list.path] });
    },
  });
}

export function useDeleteStudyPlan() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.studyPlans.delete.path, { id });
      const res = await fetch(url, {
        method: api.studyPlans.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete study plan");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.studyPlans.list.path] });
      toast({ title: "Plan Deleted" });
    },
  });
}
