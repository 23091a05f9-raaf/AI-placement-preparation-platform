import { useState } from "react";
import { motion } from "framer-motion";
import { useStudyPlans, useCreateStudyPlan, useUpdateStudyPlan, useDeleteStudyPlan } from "@/hooks/use-study-plans";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarDays, Plus, Trash2, CheckCircle2, Circle } from "lucide-react";

export default function PlannerPage() {
  const { data: plans } = useStudyPlans();
  const createMutation = useCreateStudyPlan();
  const updateMutation = useUpdateStudyPlan();
  const deleteMutation = useDeleteStudyPlan();

  const [newPlanTitle, setNewPlanTitle] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const handleCreatePlan = () => {
    if (!newPlanTitle.trim()) return;
    createMutation.mutate({ 
      title: newPlanTitle, 
      tasks: [{ id: "1", title: "Review Resume", completed: false }] 
    }, {
      onSuccess: () => setNewPlanTitle("")
    });
  };

  const handleToggleTask = (plan: any, taskIdx: number) => {
    const updatedTasks = [...plan.tasks];
    updatedTasks[taskIdx].completed = !updatedTasks[taskIdx].completed;
    updateMutation.mutate({ id: plan.id, title: plan.title, tasks: updatedTasks });
  };

  const handleAddTask = (plan: any) => {
    if (!newTaskTitle.trim()) return;
    const updatedTasks = [...plan.tasks, { id: Date.now().toString(), title: newTaskTitle, completed: false }];
    updateMutation.mutate({ id: plan.id, title: plan.title, tasks: updatedTasks }, {
      onSuccess: () => setNewTaskTitle("")
    });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 mt-4 max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="h-12 w-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
          <CalendarDays className="h-6 w-6 text-emerald-500" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold">Study Planner</h1>
          <p className="text-muted-foreground">Organize your preparation timeline</p>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl flex items-end gap-4 border border-emerald-500/20">
        <div className="flex-1 space-y-2">
          <Label className="text-emerald-500 font-semibold">Create New Study Plan</Label>
          <Input 
            value={newPlanTitle}
            onChange={(e) => setNewPlanTitle(e.target.value)}
            placeholder="e.g. Week 1: Algorithms & Resume" 
            className="bg-black/40 border-white/10 h-12 rounded-xl focus-visible:ring-emerald-500/50"
          />
        </div>
        <Button 
          onClick={handleCreatePlan} 
          disabled={!newPlanTitle.trim() || createMutation.isPending}
          className="h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white"
        >
          <Plus className="h-5 w-5 mr-2" /> Add Plan
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {plans?.map((plan) => (
          <div key={plan.id} className="glass-card p-6 rounded-3xl relative overflow-hidden group">
            {/* Soft background glow based on completion */}
            {(plan.tasks as any[]).every((t:any) => t.completed) && (plan.tasks as any[]).length > 0 && (
              <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none" />
            )}

            <div className="flex justify-between items-start mb-6 relative z-10">
              <h2 className="text-xl font-bold font-display">{plan.title}</h2>
              <button 
                onClick={() => deleteMutation.mutate(plan.id)}
                className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 relative z-10 mb-6">
              {(plan.tasks as any[]).map((task: any, idx: number) => (
                <div key={task.id} className="flex items-center gap-3 bg-black/20 p-3 rounded-xl border border-white/5">
                  <button onClick={() => handleToggleTask(plan, idx)} className="text-muted-foreground hover:text-emerald-500">
                    {task.completed ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Circle className="h-5 w-5" />}
                  </button>
                  <span className={`text-sm ${task.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                    {task.title}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 relative z-10">
              <Input 
                placeholder="Add a new task..." 
                className="h-10 bg-white/5 border-transparent focus-visible:ring-emerald-500/30 text-sm rounded-lg"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setNewTaskTitle((e.target as HTMLInputElement).value);
                    handleAddTask(plan);
                    (e.target as HTMLInputElement).value = '';
                  }
                }}
                onChange={(e) => setNewTaskTitle(e.target.value)}
              />
              <Button size="icon" variant="ghost" onClick={() => handleAddTask(plan)} className="h-10 w-10 shrink-0 text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
