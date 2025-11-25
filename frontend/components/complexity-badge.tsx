import { cn } from "@/lib/utils";

interface ComplexityBadgeProps {
  score: number;
  className?: string;
}

export function ComplexityBadge({ score, className }: ComplexityBadgeProps) {
  const getComplexityLevel = (score: number) => {
    if (score <= 3) return { label: "Low", class: "complexity-low" };
    if (score <= 6) return { label: "Medium", class: "complexity-medium" };
    return { label: "High", class: "complexity-high" };
  };

  const { label, class: complexityClass } = getComplexityLevel(score);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        complexityClass,
        className
      )}
    >
      Complexity: {score}/10
    </span>
  );
}
