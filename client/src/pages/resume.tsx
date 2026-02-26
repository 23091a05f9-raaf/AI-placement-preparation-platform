import { useState } from "react";
import { motion } from "framer-motion";
import { useResumes, useAnalyzeResume } from "@/hooks/use-resumes";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Target, Loader2, Sparkles, FileText } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function ResumeAnalyzer() {
  const { data: resumes } = useResumes();
  const analyzeMutation = useAnalyzeResume();
  const [content, setContent] = useState("");

  const handleAnalyze = () => {
    if (!content.trim()) return;
    analyzeMutation.mutate({ content });
  };

  const latestResume = resumes?.[resumes.length - 1];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 mt-4 max-w-6xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="h-12 w-12 rounded-xl bg-accent/20 flex items-center justify-center">
          <Target className="h-6 w-6 text-accent" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold">Resume Analyzer</h1>
          <p className="text-muted-foreground">Optimize your resume for ATS systems</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="glass-card rounded-3xl p-6 flex flex-col h-[70vh]">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5 text-muted-foreground" />
            Paste Resume Content
          </h2>
          <Textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste your plain text resume here to analyze..."
            className="flex-1 bg-black/20 border-white/10 rounded-2xl resize-none focus-visible:ring-accent/50 text-sm p-4 font-mono leading-relaxed"
          />
          <div className="pt-6">
            <Button 
              className="w-full h-12 rounded-xl bg-gradient-to-r from-accent to-pink-500 hover:opacity-90 shadow-lg shadow-accent/25"
              onClick={handleAnalyze}
              disabled={analyzeMutation.isPending || !content.trim()}
            >
              {analyzeMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Sparkles className="h-5 w-5 mr-2" />}
              Analyze Resume
            </Button>
          </div>
        </div>

        {/* Results Section */}
        <div className="glass-panel rounded-3xl p-6 h-[70vh] overflow-y-auto relative">
          {analyzeMutation.isPending && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-3xl">
              <Loader2 className="h-10 w-10 animate-spin text-accent mb-4" />
              <p className="text-sm font-medium animate-pulse">AI is scanning your resume...</p>
            </div>
          )}

          {!latestResume && !analyzeMutation.isPending && (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4">
              <Target className="h-12 w-12 opacity-20" />
              <p>Results will appear here after analysis.</p>
            </div>
          )}

          {latestResume && !analyzeMutation.isPending && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between p-6 rounded-2xl bg-black/20 border border-white/5">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">ATS Match Score</h3>
                  <div className="text-5xl font-display font-extrabold text-gradient">
                    {latestResume.score}<span className="text-2xl text-muted-foreground">/100</span>
                  </div>
                </div>
                <div className={`h-20 w-20 rounded-full flex items-center justify-center border-4 ${latestResume.score && latestResume.score > 80 ? 'border-green-500 text-green-500' : latestResume.score && latestResume.score > 60 ? 'border-orange-500 text-orange-500' : 'border-red-500 text-red-500'}`}>
                  <span className="font-bold">{latestResume.score}%</span>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Suggested Skills to Add</h3>
                <div className="flex flex-wrap gap-2">
                  {(latestResume.skills as string[] || []).map((skill, i) => (
                    <span key={i} className="px-3 py-1 bg-accent/10 text-accent border border-accent/20 rounded-full text-sm font-medium">
                      + {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Detailed Feedback</h3>
                <div className="prose prose-invert max-w-none text-sm bg-white/5 p-5 rounded-2xl border border-white/10">
                  <ReactMarkdown>{latestResume.feedback || ""}</ReactMarkdown>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
