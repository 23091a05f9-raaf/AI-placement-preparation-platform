import { useState } from "react";
import { motion } from "framer-motion";
import { useProblems, useProblemProgress, useToggleProblem } from "@/hooks/use-problems";
import { Code2, CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function PracticePage() {
  const { data: problems } = useProblems();
  const { data: progress } = useProblemProgress();
  const toggleMutation = useToggleProblem();

  const [filter, setFilter] = useState<string>("All");

  const completedIds = new Set(progress?.filter(p => p.completed).map(p => p.problemId));

  const filteredProblems = problems?.filter(p => {
    if (filter === "All") return true;
    return p.difficulty === filter;
  });

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'Medium': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'Hard': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 mt-4 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-pink-500/20 flex items-center justify-center">
            <Code2 className="h-6 w-6 text-pink-500" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold">DSA Practice</h1>
            <p className="text-muted-foreground">Curated questions for top companies</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-black/20 p-1.5 rounded-xl border border-white/5">
          {["All", "Easy", "Medium", "Hard"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${filter === f ? 'bg-white/10 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden border border-white/10">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 bg-black/40 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          <div className="col-span-1 text-center">Status</div>
          <div className="col-span-6">Problem</div>
          <div className="col-span-3">Category</div>
          <div className="col-span-2">Difficulty</div>
        </div>
        
        <div className="divide-y divide-white/5">
          {filteredProblems?.map((problem) => {
            const isCompleted = completedIds.has(problem.id);
            return (
              <div key={problem.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-white/5 transition-colors group">
                <div className="col-span-1 flex justify-center">
                  <button 
                    onClick={() => toggleMutation.mutate(problem.id)}
                    className="disabled:opacity-50 transition-transform active:scale-90"
                    disabled={toggleMutation.isPending}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-6 w-6 text-primary" />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground group-hover:text-primary/50" />
                    )}
                  </button>
                </div>
                <div className="col-span-6">
                  <p className={`font-semibold text-base ${isCompleted ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                    {problem.title}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-1 mr-4">{problem.description}</p>
                </div>
                <div className="col-span-3">
                  <span className="text-sm text-muted-foreground bg-black/20 px-3 py-1 rounded-lg border border-white/5">
                    {problem.category}
                  </span>
                </div>
                <div className="col-span-2 flex items-center">
                  <Badge variant="outline" className={`${getDifficultyColor(problem.difficulty)} border rounded-lg font-medium`}>
                    {problem.difficulty}
                  </Badge>
                </div>
              </div>
            );
          })}
          {filteredProblems?.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              No problems found.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
