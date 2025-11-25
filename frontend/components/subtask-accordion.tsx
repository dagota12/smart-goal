import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SubTask } from "@/lib/api";

interface SubTaskAccordionProps {
  tasks: SubTask[];
  parentIndex?: string;
}

export function SubTaskAccordion({ tasks, parentIndex = "" }: SubTaskAccordionProps) {
  if (!tasks || tasks.length === 0) return null;

  return (
    <Accordion type="multiple" className="w-full space-y-3">
      {tasks.map((task, index) => {
        const itemId = parentIndex ? `${parentIndex}.${index + 1}` : `${index + 1}`;
        const hasChildren = task.children && task.children.length > 0;

        return (
          <AccordionItem 
            key={task.id || index} 
            value={`item-${task.id || index}`}
            className="border-0"
          >
            <div className="flex items-start gap-4 p-5 bg-card rounded-xl border border-border shadow-sm">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
                {itemId}
              </div>
              <div className="flex-1">
                {hasChildren ? (
                  <AccordionTrigger className="hover:no-underline p-0 [&[data-state=open]>svg]:rotate-180">
                    <div className="flex items-start justify-between w-full gap-4 text-left">
                      <p className="font-semibold text-foreground">{task.description}</p>
                      <div className="ml-auto whitespace-nowrap rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-green-800 dark:text-accent shrink-0">
                        Complexity: {task.complexity_score}/10
                      </div>
                    </div>
                  </AccordionTrigger>
                ) : (
                  <div className="flex items-start justify-between w-full gap-4">
                    <p className="font-semibold text-foreground">{task.description}</p>
                    <div className="ml-auto whitespace-nowrap rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-green-800 dark:text-accent shrink-0">
                      Complexity: {task.complexity_score}/10
                    </div>
                  </div>
                )}
                {hasChildren && (
                  <AccordionContent className="pt-4 pb-0">
                    <div className="pl-4 border-l-2 border-border/50">
                      <SubTaskAccordion tasks={task.children} parentIndex={itemId} />
                    </div>
                  </AccordionContent>
                )}
              </div>
            </div>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
