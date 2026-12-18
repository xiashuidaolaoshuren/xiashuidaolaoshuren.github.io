import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { EDUCATION_ITEMS, JOB_EXPERIENCES } from "@/data/experience"
import {
  TIMELINE_RANGES,
  axisBounds,
  buildTimelineBars,
  clipToAxis,
  toPercent,
  yearTicks,
  type TimelineLane,
  type TimelineRange,
} from "@/lib/timeline"
import { cn } from "@/lib/utils"

/**
 * Lane colours come from the validated dataviz categorical palette
 * (light / dark). Education is blue, Work is orange. Fills are written out in
 * full so Tailwind picks them up.
 */
const LANE_STYLE: Record<
  TimelineLane,
  { label: string; solid: string; fade: string; swatch: string }
> = {
  education: {
    label: "Education",
    solid: "bg-[#257de0] dark:bg-[#338ced]",
    fade: "bg-linear-to-r from-[#257de0] to-transparent dark:from-[#338ced]",
    swatch: "bg-[#257de0] dark:bg-[#338ced]",
  },
  work: {
    label: "Work",
    solid: "bg-[#f47230] dark:bg-[#e76624]",
    fade: "bg-linear-to-r from-[#f47230] to-transparent dark:from-[#e76624]",
    swatch: "bg-[#f47230] dark:bg-[#e76624]",
  },
}

const LANE_ORDER: TimelineLane[] = ["education", "work"]

/** Narrowest a bar may be, so very short roles stay visible. */
const MIN_BAR_PX = 6

export function ExperienceTimeline() {
  const [now] = useState(() => new Date())
  const [rangeId, setRangeId] = useState<TimelineRange["id"]>("all")

  const range = TIMELINE_RANGES.find((r) => r.id === rangeId) ?? TIMELINE_RANGES[0]
  const axis = axisBounds(range, now)

  const bars = useMemo(
    () => [
      ...buildTimelineBars(EDUCATION_ITEMS, "education", now),
      ...buildTimelineBars(JOB_EXPERIENCES, "work", now),
    ],
    [now],
  )

  const visibleRows = bars.flatMap((bar) => {
    const span = clipToAxis(bar, axis)
    return span ? [{ bar, span }] : []
  })
  const ticks = yearTicks(axis)

  return (
    <div className="mb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Time range" className="flex gap-2">
          {TIMELINE_RANGES.map((r) => (
            <Button
              key={r.id}
              size="sm"
              variant={r.id === rangeId ? "default" : "outline"}
              aria-pressed={r.id === rangeId}
              onClick={() => setRangeId(r.id)}
            >
              {r.label}
            </Button>
          ))}
        </div>
        <ul className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          {LANE_ORDER.map((lane) => (
            <li key={lane} className="flex items-center gap-2">
              <span
                className={cn("h-3 w-3 rounded-[4px]", LANE_STYLE[lane].swatch)}
                aria-hidden
              />
              {LANE_STYLE[lane].label}
            </li>
          ))}
        </ul>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[520px]">
          <div className="flex">
            <div className="w-40 shrink-0" aria-hidden />
            <div className="relative h-5 flex-1">
              {ticks.map((t) => (
                <span
                  key={t.year}
                  className="absolute -translate-x-1/2 text-xs text-muted-foreground"
                  style={{ left: `${t.percent}%` }}
                >
                  {t.year}
                </span>
              ))}
            </div>
          </div>

          <div className="relative">
            <div
              className="pointer-events-none absolute inset-y-0 right-0 left-40"
              aria-hidden
            >
              {ticks.map((t) => (
                <span
                  key={t.year}
                  className="absolute inset-y-0 w-px bg-border"
                  style={{ left: `${t.percent}%` }}
                />
              ))}
            </div>

            {LANE_ORDER.map((lane) => {
              const laneRows = visibleRows.filter(({ bar }) => bar.lane === lane)
              if (laneRows.length === 0) return null
              return (
                <div key={lane} className="relative">
                  <p className="flex h-7 items-end pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {LANE_STYLE[lane].label}
                  </p>
                  {laneRows.map(({ bar, span }) => (
                    <TimelineRow
                      key={bar.id}
                      bar={bar}
                      left={toPercent(span.startMonth, axis)}
                      width={toPercent(span.endMonth, axis) - toPercent(span.startMonth, axis)}
                    />
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <table className="sr-only">
        <caption>Experience and education timeline</caption>
        <thead>
          <tr>
            <th scope="col">Lane</th>
            <th scope="col">Role</th>
            <th scope="col">Organization</th>
            <th scope="col">Dates</th>
            <th scope="col">Engagement</th>
          </tr>
        </thead>
        <tbody>
          {bars.map((bar) => (
            <tr key={bar.id}>
              <td>{LANE_STYLE[bar.lane].label}</td>
              <td>{bar.title}</td>
              <td>{bar.organization}</td>
              <td>{bar.timeLabel}</td>
              <td>{bar.engagement}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface TimelineRowProps {
  bar: ReturnType<typeof buildTimelineBars>[number]
  /** Percent offset of the visible bar within the track. */
  left: number
  /** Percent width of the visible bar within the track. */
  width: number
}

function TimelineRow({ bar, left, width }: TimelineRowProps) {
  const style = LANE_STYLE[bar.lane]
  const isPartTime = bar.engagement === "Part-time"

  return (
    <div className="flex h-11 items-center">
      <div className="w-40 shrink-0 pr-3">
        <p className="truncate text-sm font-medium">{bar.title}</p>
        <p className="truncate text-xs text-muted-foreground">{bar.organization}</p>
      </div>
      <div className="relative h-full flex-1">
        <div
          role="img"
          tabIndex={0}
          aria-label={`${bar.title}, ${bar.organization}, ${bar.timeLabel}, ${bar.engagement}`}
          className={cn(
            "group absolute top-1/2 h-3 -translate-y-1/2 rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            bar.isCurrent ? style.fade : style.solid,
            isPartTime && "opacity-60",
          )}
          style={{
            left: `min(${left}%, calc(100% - ${MIN_BAR_PX}px))`,
            width: `max(${width}%, ${MIN_BAR_PX}px)`,
          }}
        >
          <span
            role="tooltip"
            className={cn(
              "pointer-events-none absolute bottom-full z-10 mb-2 hidden w-max max-w-64 rounded-md border bg-card px-2 py-1 text-xs text-card-foreground shadow-md group-hover:block group-focus-visible:block",
              left > 60 ? "right-0" : "left-0",
            )}
          >
            <span className="block font-medium">{bar.title}</span>
            <span className="block text-muted-foreground">{bar.organization}</span>
            <span className="block text-muted-foreground">
              {bar.timeLabel} · {bar.engagement}
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}
