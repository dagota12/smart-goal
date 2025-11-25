"use client";

import { useState, useEffect } from "react";
import { AutoResizeTextarea } from "@/components/auto-resize-textarea";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SubTaskAccordion } from "@/components/subtask-accordion";
import { createGoal, getGoals, Goal } from "@/lib/api";

export default function Home() {
  const [goal, setGoal] = useState("");
  const [result, setResult] = useState<Goal | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState("");

  // Load goal history on mount
  useEffect(() => {
    loadGoalHistory();
  }, []);

  const loadGoalHistory = async () => {
    try {
      const data = await getGoals();
      setGoals(data);
    } catch (err) {
      console.error("Failed to load goal history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await createGoal(goal);
      setResult(data);
      await loadGoalHistory();
      setGoal("");
    } catch (err) {
      setError("Failed to break down goal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      {/* TopNavBar */}
      <header className="w-full border-b border-border bg-background sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between whitespace-nowrap px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="text-primary size-7">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path clipRule="evenodd" d="M12.0799 24L4 19.2479L9.95537 8.75216L18.04 13.4961L18.0446 4H29.9554L29.96 13.4961L38.0446 8.75216L44 19.2479L35.92 24L44 28.7521L38.0446 39.2479L29.96 34.5039L29.9554 44H18.0446L18.04 34.5039L9.95537 39.2479L4 28.7521L12.0799 24Z" fill="currentColor" fillRule="evenodd"></path>
              </svg>
            </div>
            <h2 className="text-foreground text-xl font-bold leading-tight tracking-tighter">GoalBreaker AI</h2>
          </div>
          <div className="flex items-center gap-6">
            <a 
              href="/history" 
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              History
            </a>
            <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors" href="#">Sign In</a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <div className="container mx-auto flex max-w-3xl flex-col items-center px-4 py-12 sm:py-16 lg:py-24">
          {/* Headline & Body Text */}
          <div className="text-center">
            <h1 className="text-foreground text-4xl font-extrabold leading-tight tracking-tighter sm:text-5xl md:text-6xl">
              Clarify Your Ambitions
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Turn your vague goals into a concrete action plan.
            </p>
          </div>

          {/* Input Area */}
          <div className="mt-10 w-full max-w-2xl space-y-4">
            <form onSubmit={handleSubmit} className="relative w-full">
              <label className="w-full">
                <span className="sr-only">Enter your goal</span>
                <AutoResizeTextarea
                  placeholder="e.g., 'Get fit' or 'Learn to code'"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  disabled={loading}
                  className="pr-14"
                  onKeyDown={(e) => {
                    // Submit on Enter (without Shift)
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e as any);
                    }
                  }}
                />
              </label>
              <Button
                type="submit"
                disabled={loading || !goal.trim()}
                size="icon"
                className="absolute bottom-2 right-2 h-10 w-10 rounded-lg bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                >
                  <path d="M22 2L11 13" />
                  <path d="M22 2L15 22L11 13L2 9L22 2Z" />
                </svg>
              </Button>
            </form>
            {error && <p className="text-destructive text-sm text-center">{error}</p>}
          </div>

          {/* Results Area */}
          {(loading || result) && (
            <div className="mt-16 w-full">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-foreground tracking-tight">
                  Your Action Plan
                </h2>
                <p className="text-muted-foreground mt-1">
                  Here are the 5 actionable steps generated by our AI.
                </p>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-20 w-full rounded-xl" />
                  ))}
                </div>
              ) : result ? (
                <SubTaskAccordion tasks={result.subtasks.filter(t => !t.parent_id)} />
              ) : null}
            </div>
          )}

          {/* Previous Goals */}
          {!loading && !result && goals.length > 0 && (
            <div className="mt-16 w-full">
              <h2 className="text-2xl font-bold text-foreground mb-6">Previous Goals</h2>
              <div className="space-y-8">
                {goals.map((g) => (
                  <div key={g.id}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-semibold text-foreground">{g.title}</h3>
                      <span className="text-sm text-muted-foreground">
                        {new Date(g.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <SubTaskAccordion tasks={g.subtasks.filter(t => !t.parent_id)} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-border">
        <div className="container mx-auto max-w-3xl flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-6 text-center sm:text-left">
          <p className="text-sm text-muted-foreground">© 2024 GoalBreaker AI. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a className="text-sm text-muted-foreground hover:text-primary transition-colors" href="#">About</a>
            <a className="text-sm text-muted-foreground hover:text-primary transition-colors" href="#">Privacy Policy</a>
            <a className="text-sm text-muted-foreground hover:text-primary transition-colors" href="#">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
