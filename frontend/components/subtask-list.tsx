import { SubTask } from "@/lib/api";

interface SubTaskListProps {
  tasks: SubTask[];
}

export function SubTaskList({ tasks }: SubTaskListProps) {
  if (!tasks || tasks.length === 0) return null;

  // Filter to only show top-level tasks (no parent_id)
  const topLevelTasks = tasks.filter(t => !t.parent_id);

  return (
    <ol className="space-y-4">
      {topLevelTasks.map((task, index) => (
        <li 
          key={task.id || index} 
          className="flex items-start gap-4 p-5 bg-card rounded-xl border border-border shadow-sm"
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
            {index + 1}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-foreground">{task.description}</p>
            {task.children && task.children.length > 0 && (
              <p className="text-sm text-muted-foreground mt-1">
                {task.children[0]?.description}
              </p>
            )}
          </div>
          <div className="ml-auto whitespace-nowrap rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-green-800 dark:text-accent">
            Complexity: {task.complexity_score}/10
          </div>
        </li>
      ))}
    </ol>
  );
}
