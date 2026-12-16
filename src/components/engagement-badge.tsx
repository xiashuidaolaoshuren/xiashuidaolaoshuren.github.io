import { Badge } from "@/components/ui/badge"
import type { ExperienceEngagement } from "@/data/experience"
import { cn } from "@/lib/utils"

const engagementStyles: Record<ExperienceEngagement, string> = {
  "Full-time": "border-primary/25 bg-primary/10 text-primary hover:bg-primary/15",
  "Part-time":
    "border-violet-500/25 bg-violet-500/10 text-violet-700 hover:bg-violet-500/15 dark:text-violet-300",
  Internship:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300",
}

interface EngagementBadgeProps {
  engagement: ExperienceEngagement
  className?: string
}

export function EngagementBadge({ engagement, className }: EngagementBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(engagementStyles[engagement], className)}
    >
      {engagement}
    </Badge>
  )
}
