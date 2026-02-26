import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useProblems, useProblemProgress } from "@/hooks/use-problems";
import { useStudyPlans } from "@/hooks/use-study-plans";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame, BrainCircuit, Code2, CheckCircle2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: problems } = useProblems();
  const { data: progress } = useProblemProgress();
  const { data: studyPlans } = useStudyPlans();

  const totalProblems = problems?.length || 0;
  const completedProblems = progress?.filter(p => p.completed).length || 0;
  const progressPercent = totalProblems > 0 ? (completedProblems / totalProblems) * 100 : 0;

  const activePlans = studyPlans?.filter(p => !(p.tasks as any[]).every((t:any) => t.completed)).length || 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
          Welcome back, <span className="text-gradient">{user?.username}</span>
        </h1>
        <p className="text-muted-foreground">Here is your daily preparation overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-card border-none bg-gradient-to-br from-orange-500/10 to-red-500/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Current Streak</CardTitle>
            <Flame className="h-5 w-5 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{user?.streak || 0} Days</div>
            <p className="text-xs text-muted-foreground mt-1">Keep it up! Consistency is key.</p>
          </CardContent>
        </Card>

        <Card className="glass-card border-none bg-gradient-to-br from-primary/10 to-accent/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-foreground">DSA Progress</CardTitle>
            <Code2 className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{completedProblems} / {totalProblems}</div>
            <Progress value={progressPercent} className="h-2 mt-3 bg-white/10" />
          </CardContent>
        </Card>

        <Card className="glass-card border-none bg-gradient-to-br from-green-500/10 to-emerald-500/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Active Study Plans</CardTitle>
            <CheckCircle2 className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activePlans}</div>
            <p className="text-xs text-muted-foreground mt-1">Tasks remaining this week.</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        <div className="space-y-6">
          <h2 className="text-2xl font-display font-semibold">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href="/interview">
              <div className="glass-card p-6 rounded-2xl hover-elevate cursor-pointer group h-full">
                <BrainCircuit className="h-8 w-8 text-primary mb-4 group-hover:scale-110 transition-transform" />
                <h3 className="font-bold mb-1">Mock Interview</h3>
                <p className="text-sm text-muted-foreground">Start an AI-guided technical interview.</p>
              </div>
            </Link>
            <Link href="/practice">
              <div className="glass-card p-6 rounded-2xl hover-elevate cursor-pointer group h-full">
                <Code2 className="h-8 w-8 text-accent mb-4 group-hover:scale-110 transition-transform" />
                <h3 className="font-bold mb-1">DSA Practice</h3>
                <p className="text-sm text-muted-foreground">Solve curated algorithmic problems.</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-display font-semibold">Today's Focus</h2>
            <Link href="/planner">
              <Button variant="ghost" className="text-primary px-0">View Planner</Button>
            </Link>
          </div>
          <div className="glass-panel p-6 rounded-2xl h-full min-h-[200px]">
            {!studyPlans || studyPlans.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
                <p className="text-muted-foreground">No active plans.</p>
                <Link href="/planner">
                  <Button variant="outline" className="rounded-xl">Create Plan</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {(studyPlans[0].tasks as any[]).slice(0, 4).map((task: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                    <CheckCircle2 className={`h-5 w-5 ${task.completed ? 'text-green-500' : 'text-muted-foreground'}`} />
                    <span className={`text-sm ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
