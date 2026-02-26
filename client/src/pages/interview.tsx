import { useState } from "react";
import { motion } from "framer-motion";
import { useInterviews, useCreateInterview, useAnswerInterview } from "@/hooks/use-interviews";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BrainCircuit, Loader2, ArrowRight, CheckCircle2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

type Question = { q: string, a: string, feedback: string, score: number };

export default function InterviewPage() {
  const { data: interviews } = useInterviews();
  const createMutation = useCreateInterview();
  const answerMutation = useAnswerInterview();

  const [role, setRole] = useState("Frontend Developer");
  const [difficulty, setDifficulty] = useState("Medium");
  
  // Find an interview that is not fully completed yet, or null
  const activeInterview = interviews?.find(i => {
    const questions = i.questions as Question[];
    return questions.some(q => !q.a);
  });

  const [answerText, setAnswerText] = useState("");

  const handleStart = () => {
    createMutation.mutate({ role, difficulty });
  };

  const handleAnswerSubmit = (id: number, index: number) => {
    if (!answerText.trim()) return;
    answerMutation.mutate({ id, questionIndex: index, answer: answerText }, {
      onSuccess: () => setAnswerText("")
    });
  };

  if (!activeInterview) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-8 mt-10">
        <div className="text-center space-y-4">
          <div className="inline-flex h-16 w-16 rounded-2xl bg-primary/20 items-center justify-center mb-4">
            <BrainCircuit className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-display font-bold">AI Mock Interview</h1>
          <p className="text-muted-foreground">Configure your simulated technical interview.</p>
        </div>

        <div className="glass-card p-8 rounded-3xl space-y-6">
          <div className="space-y-3">
            <Label>Target Role</Label>
            <Input 
              value={role} 
              onChange={e => setRole(e.target.value)} 
              className="bg-black/20 border-white/10 h-12 rounded-xl"
              placeholder="e.g. Full Stack Engineer"
            />
          </div>
          
          <div className="space-y-3">
            <Label>Difficulty Level</Label>
            <Select value={difficulty} onValueChange={setDifficulty}>
              <SelectTrigger className="bg-black/20 border-white/10 h-12 rounded-xl">
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Easy">Easy</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button 
            className="w-full h-12 rounded-xl text-md font-semibold bg-gradient-to-r from-primary to-accent shadow-lg shadow-primary/25 hover:shadow-primary/40"
            onClick={handleStart}
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <BrainCircuit className="h-5 w-5 mr-2" />}
            Generate Interview
          </Button>
        </div>
      </motion.div>
    );
  }

  const questions = activeInterview.questions as Question[];
  const currentIndex = questions.findIndex(q => !q.a);
  const isCompleted = currentIndex === -1;

  if (isCompleted) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-8 mt-10">
        <h1 className="text-3xl font-display font-bold text-center">Interview Completed</h1>
        
        <div className="space-y-6">
          {questions.map((q, i) => (
            <div key={i} className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="font-semibold text-lg border-b border-border/50 pb-3">Q: {q.q}</h3>
              <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                <p className="text-sm text-muted-foreground mb-1 font-semibold">Your Answer:</p>
                <p className="text-sm">{q.a}</p>
              </div>
              <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold text-primary">AI Feedback</span>
                  <span className="bg-primary/20 text-primary text-xs px-2 py-1 rounded-md ml-auto">Score: {q.score}/100</span>
                </div>
                <div className="prose prose-invert max-w-none text-sm">
                  <ReactMarkdown>{q.feedback}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="flex justify-center mt-8">
           <Button variant="outline" className="rounded-xl h-12 px-8" onClick={() => window.location.reload()}>Start New Interview</Button>
        </div>
      </motion.div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto space-y-8 mt-10 h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-display font-bold">Question {currentIndex + 1} of {questions.length}</h2>
        <span className="text-xs font-medium px-3 py-1 rounded-full bg-white/10 text-muted-foreground border border-white/5">
          {activeInterview.role} • {activeInterview.difficulty}
        </span>
      </div>

      <div className="glass-card p-8 rounded-3xl flex-1 flex flex-col">
        <h3 className="text-2xl font-medium leading-relaxed mb-8">{currentQ.q}</h3>
        
        <div className="flex-1 flex flex-col justify-end space-y-4">
          <Label className="text-muted-foreground ml-1">Your Answer</Label>
          <Textarea 
            value={answerText}
            onChange={e => setAnswerText(e.target.value)}
            placeholder="Type your comprehensive answer here..."
            className="min-h-[200px] bg-black/20 border-white/10 rounded-2xl resize-none focus-visible:ring-primary/50 text-base p-4"
          />
          <div className="flex justify-end pt-2">
            <Button 
              className="h-12 px-8 rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
              onClick={() => handleAnswerSubmit(activeInterview.id, currentIndex)}
              disabled={answerMutation.isPending || !answerText.trim()}
            >
              {answerMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : "Submit Answer"}
              {!answerMutation.isPending && <ArrowRight className="h-5 w-5 ml-2" />}
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
