import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, BrainCircuit, Code2, Target, Sparkles, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center">
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/20 blur-[120px] pointer-events-none" />

      <nav className="w-full max-w-7xl mx-auto p-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-primary to-accent p-2 shadow-lg shadow-primary/25">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <span className="font-display text-2xl font-bold text-foreground">PrepPulse</span>
        </div>
        <Link href="/auth">
          <Button className="rounded-full px-8 bg-white text-black hover:bg-gray-200 shadow-xl shadow-white/10 font-medium">
            Login
          </Button>
        </Link>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 relative z-10 w-full max-w-5xl mt-20 mb-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8 border-primary/30 text-primary"
        >
          <Sparkles className="h-4 w-4" />
          <span className="text-sm font-medium">The Ultimate AI Placement Platform</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl font-display font-extrabold tracking-tight leading-tight mb-6"
        >
          Land Your Dream Job with <br />
          <span className="text-gradient">Superhuman Prep</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed"
        >
          AI-powered mock interviews, instant ATS resume analysis, and curated DSA practice. Stop guessing. Start succeeding.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
        >
          <Link href="/auth">
            <Button size="lg" className="rounded-full h-14 px-8 text-lg w-full sm:w-auto bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-lg shadow-primary/30 group">
              Start Preparing Free
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 w-full text-left"
        >
          <FeatureCard 
            icon={<BrainCircuit className="h-8 w-8 text-primary" />}
            title="AI Mock Interviews"
            description="Practice with an intelligent AI that adapts to your role and difficulty, providing real-time feedback."
          />
          <FeatureCard 
            icon={<Target className="h-8 w-8 text-accent" />}
            title="Resume Analyzer"
            description="Get instant ATS scoring, keyword gap analysis, and actionable tips to make your resume stand out."
          />
          <FeatureCard 
            icon={<Code2 className="h-8 w-8 text-pink-500" />}
            title="Curated DSA"
            description="Master the patterns that actually matter. Track your progress across top interview problems."
          />
        </motion.div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="glass-card p-8 rounded-3xl hover-elevate">
      <div className="h-14 w-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-foreground mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
