import { EngagementBadge } from "@/components/engagement-badge"
import type { ExperienceRole } from "@/data/experience"
import { cn } from "@/lib/utils"

interface RoleTimelineProps {
  roles: ExperienceRole[]
  className?: string
}

/** Vertical role history: newest role first, filled dot for the current role. */
export function RoleTimeline({ roles, className }: RoleTimelineProps) {
  return (
    <ol className={cn("mt-6 flex flex-col", className)}>
      {roles.map((role, idx) => {
        const isLast = idx === roles.length - 1
        return (
          <li key={`${role.title}-${role.time}`} className="relative flex gap-4 pb-5 last:pb-0">
            <div className="flex flex-col items-center" aria-hidden>
              <span
                className={cn(
                  "mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-primary",
                  idx === 0 ? "bg-primary" : "bg-background"
                )}
              />
              {!isLast ? <span className="mt-1 w-px flex-1 bg-border" /> : null}
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{role.title}</span>
                <EngagementBadge engagement={role.engagement} />
              </div>
              <span className="text-sm text-muted-foreground">{role.time}</span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
