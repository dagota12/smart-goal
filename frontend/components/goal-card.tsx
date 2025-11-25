import { Goal, SubTask } from "@/lib/api";
import { cn } from "@/lib/utils";

interface GoalCardProps {
  goal: Goal;
  onClick?: () => void;
}

// Recursively count all tasks including children
function countAllTasks(tasks: SubTask[]): number {
  return tasks.reduce((count, task) => {
    return count + 1 + (task.children ? countAllTasks(task.children) : 0);
  }, 0);
}

// Recursively count completed tasks including children
function countCompletedTasks(tasks: SubTask[]): number {
  return tasks.reduce((count, task) => {
    const childCount = task.children ? countCompletedTasks(task.children) : 0;
    return count + (task.completed ? 1 : 0) + childCount;
  }, 0);
}

export function GoalCard({ goal, onClick }: GoalCardProps) {
  const totalTasks = countAllTasks(goal.subtasks);
  const completedTasks = countCompletedTasks(goal.subtasks);
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  
  const getStatusBadge = () => {
    if (completedTasks === totalTasks && totalTasks > 0) {
      return {
        label: "Completed",
        className: "bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400"
      };
    } else if (completedTasks > 0) {
      return {
        label: "In Progress",
        className: "bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400"
      };
    }
    return {
      label: "Not Started",
      className: "bg-muted text-muted-foreground"
    };
  };

  const status = getStatusBadge();
  const progressColor = completedTasks === totalTasks ? "bg-green-500" : "bg-orange-500";
  const topLevelTasks = goal.subtasks.filter(t => !t.parent_id).length;

  return (
    <div
      onClick={onClick}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
    >
      <div className="flex justify-between items-start gap-2">
        <p className="text-lg font-bold text-foreground line-clamp-2">{goal.title}</p>
        <span className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0",
          status.className
        )}>
          {status.label}
        </span>
      </div>
      
      <div>
        <div className="flex justify-between mb-1">
          <span className="text-sm font-medium text-muted-foreground">Progress</span>
          <span className="text-sm font-medium text-muted-foreground">
            {completedTasks}/{totalTasks} tasks
          </span>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className={cn("h-2 rounded-full transition-all", progressColor)}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      
      <p className="text-muted-foreground text-xs font-normal">
        Created: {new Date(goal.created_at).toLocaleDateString()}
      </p>
    </div>
  );
}
