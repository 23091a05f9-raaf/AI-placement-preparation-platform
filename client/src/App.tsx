import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Pages
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import InterviewPage from "@/pages/interview";
import ResumeAnalyzer from "@/pages/resume";
import PracticePage from "@/pages/practice";
import PlannerPage from "@/pages/planner";

// Components
import { AppLayout, ProtectedRoute } from "@/components/layout";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected Routes wrapped in Layout */}
      <Route path="/dashboard">
        <ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>
      </Route>
      <Route path="/interview">
        <ProtectedRoute><AppLayout><InterviewPage /></AppLayout></ProtectedRoute>
      </Route>
      <Route path="/resume">
        <ProtectedRoute><AppLayout><ResumeAnalyzer /></AppLayout></ProtectedRoute>
      </Route>
      <Route path="/practice">
        <ProtectedRoute><AppLayout><PracticePage /></AppLayout></ProtectedRoute>
      </Route>
      <Route path="/planner">
        <ProtectedRoute><AppLayout><PlannerPage /></AppLayout></ProtectedRoute>
      </Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
