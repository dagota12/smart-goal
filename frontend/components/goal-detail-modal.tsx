"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Goal, SubTask, toggleSubtaskCompletion, getGoal } from "@/lib/api";
import { cn } from "@/lib/utils";

interface GoalDetailModalProps {
  goal: Goal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: () => void;
}

export function GoalDetailModal({ goal: initialGoal, open, onOpenChange, onUpdate }: GoalDetailModalProps) {
  const [goal, setGoal] = useState<Goal | null>(initialGoal);
  const [updatingTasks, setUpdatingTasks] = useState<Set<number>>(new Set());

  // Update local goal state when prop changes
  useEffect(() => {
    setGoal(initialGoal);
  }, [initialGoal]);

  if (!goal) return null;

  const handleToggleTask = async (taskId: number) => {
    setUpdatingTasks(prev => new Set(prev).add(taskId));
    try {
      await toggleSubtaskCompletion(taskId);
      // Refetch the goal to get updated data
      const updatedGoal = await getGoal(goal.id);
      setGoal(updatedGoal);
      onUpdate(); // Also update the parent list
    } catch (error) {
      console.error("Failed to toggle task:", error);
    } finally {
      setUpdatingTasks(prev => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  const renderSubTask = (task: SubTask, displayNumber: string) => {
    const hasChildren = task.children && task.children.length > 0;
    const isUpdating = updatingTasks.has(task.id);

    return (
      <div key={task.id} className="space-y-2">
        <div className="flex items-start gap-4 p-4 bg-card rounded-lg border border-border">
          <Checkbox
            checked={task.completed}
            onCheckedChange={() => handleToggleTask(task.id)}
            disabled={isUpdating}
            className="mt-1"
          />
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
            {displayNumber}
          </div>
          <div className="flex-1">
            <p className={cn(
              "font-semibold text-foreground",
              task.completed && "line-through text-muted-foreground"
            )}>
              {task.description}
            </p>
          </div>
          <div className="ml-auto whitespace-nowrap rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-green-800 dark:text-accent shrink-0">
            Complexity: {task.complexity_score}/10
          </div>
        </div>
        {hasChildren && (
          <div className="pl-12 space-y-2">
            {task.children.map((child, childIndex) => 
              renderSubTask(child, `${displayNumber}.${childIndex + 1}`)
            )}
          </div>
        )}
      </div>
    );
  };

  // Recursively count all tasks including children
  const countAllTasks = (tasks: SubTask[]): number => {
    return tasks.reduce((count, task) => {
      return count + 1 + (task.children ? countAllTasks(task.children) : 0);
    }, 0);
  };

  // Recursively count completed tasks including children
  const countCompletedTasks = (tasks: SubTask[]): number => {
    return tasks.reduce((count, task) => {
      const childCount = task.children ? countCompletedTasks(task.children) : 0;
      return count + (task.completed ? 1 : 0) + childCount;
    }, 0);
  };

  // Backend already returns only top-level tasks
  const totalTasks = countAllTasks(goal.subtasks);
  const completedTasks = countCompletedTasks(goal.subtasks);
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold pr-8">{goal.title}</DialogTitle>
        </DialogHeader>
        
        {/* Progress Section */}
        <div className="space-y-2 pb-4 border-b border-border">
          <div className="flex justify-between text-sm">
            <span className="font-medium text-muted-foreground">Overall Progress</span>
            <span className="font-semibold text-foreground">
              {completedTasks}/{totalTasks} tasks completed
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div 
              className={cn(
                "h-3 rounded-full transition-all",
                progress === 100 ? "bg-green-500" : "bg-primary"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Tasks List */}
        <div className="space-y-3 py-4">
          {goal.subtasks.map((task, index) => renderSubTask(task, `${index + 1}`))}
        </div>

        {/* Footer Info */}
        <div className="pt-4 border-t border-border text-sm text-muted-foreground">
          Created: {new Date(goal.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
