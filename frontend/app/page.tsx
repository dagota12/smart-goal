"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { createGoal, Goal } from "@/lib/api";

export default function Home() {
  const [goal, setGoal] = useState("");
  const [result, setResult] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await createGoal(goal);
      setResult(data);
    } catch (err) {
      setError("Failed to break down goal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl">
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
        <div className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Actionable Steps:</h2>
          {result.subtasks.map((task, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="text-lg flex justify-between">
                  <span>Step {index + 1}</span>
                  <span className="text-sm text-gray-500">Complexity: {task.complexity_score}/10</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>{task.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
