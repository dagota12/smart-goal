"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Settings } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GoalCard } from "@/components/goal-card";
import { GoalDetailModal } from "@/components/goal-detail-modal";
import { getGoals, Goal } from "@/lib/api";

type FilterType = "all" | "in-progress" | "completed";

export default function HistoryPage() {
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      const data = await getGoals();
      setGoals(data);
    } catch (err) {
      console.error("Failed to load goals:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredGoals = goals.filter(goal => {
    const matchesSearch = goal.title.toLowerCase().includes(searchQuery.toLowerCase());
    // TODO: Add actual status filtering when we have completion tracking
    return matchesSearch;
  });

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      {/* Header */}
      <header className="flex items-center justify-between whitespace-nowrap border-b border-border px-4 py-3 sticky top-0 z-10 bg-background">
        <div className="flex items-center gap-4 text-primary">
          <div className="size-6">
            <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path clipRule="evenodd" d="M12.0799 24L4 19.2479L9.95537 8.75216L18.04 13.4961L18.0446 4H29.9554L29.96 13.4961L38.0446 8.75216L44 19.2479L35.92 24L44 28.7521L38.0446 39.2479L29.96 34.5039L29.9554 44H18.0446L18.04 34.5039L9.95537 39.2479L4 28.7521L12.0799 24Z" fill="currentColor" fillRule="evenodd"></path>
            </svg>
          </div>
          <h2 className="text-foreground text-xl font-bold tracking-tight">GoalBreaker</h2>
        </div>
        <div className="flex items-center gap-4">
          <Button 
            onClick={() => router.push("/")}
            className="flex items-center gap-2 h-10 px-4 bg-primary text-white hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Goal</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-col gap-6 p-4 max-w-[1100px] mx-auto w-full">
        {/* Page Heading */}
        <div className="flex flex-wrap justify-between gap-4 py-4">
          <h1 className="text-4xl font-black tracking-tighter text-foreground">My Goals</h1>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-grow relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search for a goal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 bg-muted border-0"
            />
          </div>
          <div className="flex gap-2 p-1 bg-muted rounded-lg">
            <button
              onClick={() => setFilter("all")}
              className={`flex h-10 flex-1 items-center justify-center gap-x-2 rounded-md px-4 transition-colors ${
                filter === "all" 
                  ? "bg-card shadow-sm" 
                  : "hover:bg-card/50"
              }`}
            >
              <p className={`text-sm font-semibold ${filter === "all" ? "text-primary" : "text-muted-foreground"}`}>
                All
              </p>
            </button>
            <button
              onClick={() => setFilter("in-progress")}
              className={`flex h-10 flex-1 items-center justify-center gap-x-2 rounded-md px-4 transition-colors ${
                filter === "in-progress" 
                  ? "bg-card shadow-sm" 
                  : "hover:bg-card/50"
              }`}
            >
              <p className={`text-sm font-medium ${filter === "in-progress" ? "text-primary" : "text-muted-foreground"}`}>
                In Progress
              </p>
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`flex h-10 flex-1 items-center justify-center gap-x-2 rounded-md px-4 transition-colors ${
                filter === "completed" 
                  ? "bg-card shadow-sm" 
                  : "hover:bg-card/50"
              }`}
            >
              <p className={`text-sm font-medium ${filter === "completed" ? "text-primary" : "text-muted-foreground"}`}>
                Completed
              </p>
            </button>
          </div>
        </div>

        {/* Goal Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </div>
        ) : filteredGoals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-4">
            {filteredGoals.map((goal) => (
              <GoalCard 
                key={goal.id} 
                goal={goal}
                onClick={() => {
                  setSelectedGoal(goal);
                  setModalOpen(true);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="col-span-full mt-8 flex flex-col items-center justify-center text-center gap-6 p-10 rounded-xl border-2 border-dashed border-border">
            <div className="flex items-center justify-center size-20 rounded-full bg-primary/10 text-primary">
              <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-xl font-bold text-foreground">Ready to achieve your dreams?</h3>
              <p className="text-muted-foreground max-w-sm">
                Let's break down your first goal into simple, actionable steps. Click the button below to get started.
              </p>
            </div>
            <Button 
              onClick={() => router.push("/")}
              className="flex items-center gap-2 h-12 px-6 bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary/90"
            >
              <Plus className="w-5 h-5" />
              <span>Create Goal</span>
            </Button>
          </div>
        )}
      </main>

      {/* Goal Detail Modal */}
      <GoalDetailModal
        goal={selectedGoal}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onUpdate={loadGoals}
      />
    </div>
  );
}
