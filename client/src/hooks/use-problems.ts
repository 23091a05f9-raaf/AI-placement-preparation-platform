import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useProblems() {
  return useQuery({
    queryKey: [api.problems.list.path],
    queryFn: async () => {
      const res = await fetch(api.problems.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch problems");
      return api.problems.list.responses[200].parse(await res.json());
    },
  });
}

export function useProblemProgress() {
  return useQuery({
    queryKey: [api.problems.progress.path],
    queryFn: async () => {
      const res = await fetch(api.problems.progress.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch progress");
      return api.problems.progress.responses[200].parse(await res.json());
    },
  });
}

export function useToggleProblem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.problems.toggleProgress.path, { id });
      const res = await fetch(url, {
        method: api.problems.toggleProgress.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to toggle problem status");
      return api.problems.toggleProgress.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.problems.progress.path] });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not update progress.", variant: "destructive" });
    }
  });
}
