"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { createGoal, getGoals, Goal, SubTask } from "@/lib/api";

// Recursive component to render sub-tasks with nested children
function SubTaskAccordion({ tasks, parentIndex = "" }: { tasks: SubTask[]; parentIndex?: string }) {
  if (!tasks || tasks.length === 0) return null;

  return (
    <Accordion type="multiple" className="w-full">
      {tasks.map((task, index) => {
        const itemId = parentIndex ? `${parentIndex}.${index + 1}` : `${index + 1}`;
        const hasChildren = task.children && task.children.length > 0;

        return (
          <AccordionItem key={task.id || index} value={`item-${task.id || index}`}>
            <AccordionTrigger className="hover:no-underline">
              <div className="flex justify-between w-full pr-4">
                <span className="font-medium">
                  {itemId}. {task.description}
                </span>
                <span className="text-sm text-muted-foreground">
                  Complexity: {task.complexity_score}/10
                </span>
              </div>
            </AccordionTrigger>
            {hasChildren && (
              <AccordionContent className="pl-4">
                <SubTaskAccordion tasks={task.children} parentIndex={itemId} />
              </AccordionContent>
            )}
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}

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
      // Refresh goal history
      await loadGoalHistory();
      setGoal("");
    } catch (err) {
      setError("Failed to break down goal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold text-center mb-8">The Smart Goal Breaker</h1>
      
      <form onSubmit={handleSubmit} className="flex gap-2 mb-8">
        <Input
          placeholder="Enter a vague goal (e.g., 'Launch a startup')"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          disabled={loading}
        />
        <Button type="submit" disabled={loading}>
          {loading ? "Breaking..." : "Break it down"}
        </Button>
      </form>

      {error && <p className="text-red-500 text-center mb-4">{error}</p>}

      {loading && (
        <div className="space-y-4 mb-8">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      )}

      {result && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Latest Breakdown: {result.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <SubTaskAccordion tasks={result.subtasks.filter(t => !t.parent_id)} />
          </CardContent>
        </Card>
      )}

      {/* Goal History */}
      <div className="mt-12">
        <h2 className="text-2xl font-semibold mb-4">Previous Goals</h2>
        {loadingHistory ? (
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : goals.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No previous goals yet. Create your first one above!
          </p>
        ) : (
          <div className="space-y-4">
            {goals.map((g) => (
              <Card key={g.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{g.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {new Date(g.created_at).toLocaleDateString()}
                  </p>
                </CardHeader>
                <CardContent>
                  <SubTaskAccordion tasks={g.subtasks.filter(t => !t.parent_id)} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
