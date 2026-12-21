import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { EDUCATION_ITEMS, JOB_EXPERIENCES } from "@/data/experience"
import {
  COLLAPSED_SHARE,
  axisBounds,
  buildLaneLabels,
  buildTimelineBars,
  clipToAxis,
  straddlesBreak,
  toPercent,
  yearTicks,
  type AxisScale,
  type ClippedBar,
  type LaneLabel,
  type TimelineBar,
  type TimelineLane,
} from "@/lib/timeline"
import { useElementWidth } from "@/lib/use-element-width"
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

/** Width of the lane-name column; the axis and gridlines use the same offset. */
const LANE_COLUMN = "w-24"
const LANE_COLUMN_PX_CLASS = "left-24"

/** Bar thickness and the vertical step between stacked callouts, in px. */
const BAR_PX = 12
const CALLOUT_ROW_PX = 18
const CALLOUT_TEXT_PX = 16
/** Narrowest a bar may be, so very short roles stay visible. */
const MIN_BAR_PX = 6

/** Year labels are shown every N years, using the smallest N that leaves room. */
const YEAR_LABEL_STEPS = [1, 2, 5, 10]
const MIN_YEAR_LABEL_PX = 36

export function ExperienceTimeline() {
  const [now] = useState(() => new Date())
  const axis = useMemo(() => axisBounds(now), [now])

  const bars = useMemo(
    () => [
      ...buildTimelineBars(EDUCATION_ITEMS, "education", now),
      ...buildTimelineBars(JOB_EXPERIENCES, "work", now),
    ],
    [now],
  )

  const visibleRows: ClippedBar[] = useMemo(
    () =>
      bars.flatMap((bar) => {
        const span = clipToAxis(bar, axis)
        return span ? [{ bar, span }] : []
      }),
    [bars, axis],
  )
  const ticks = yearTicks(axis)
  const compressedTicks = ticks.filter((t) => t.zone === "compressed")
  const linearTicks = ticks.filter((t) => t.zone === "linear")

  // Thin the recent-zone year labels so they never touch; gridlines stay on every year.
  const { ref: axisRef, width: axisWidth } = useElementWidth<HTMLDivElement>()
  const recentYears = Math.max(1, (axis.endMonth - axis.breakMonth) / 12)
  const pxPerYear = (axisWidth * (100 - COLLAPSED_SHARE)) / 100 / recentYears
  const labelStep =
    YEAR_LABEL_STEPS.find((step) => step * pxPerYear >= MIN_YEAR_LABEL_PX) ?? 10

  // On narrow screens the chart scrolls sideways; start at the right so the
  // most recent roles are visible first.
  const scrollRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [])

  return (
    <div className="mb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Years before 2024 are compressed.
        </p>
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

      <div ref={scrollRef} className="overflow-x-auto pb-2">
        <div className="min-w-[520px]">
          <div className="flex">
            <div className={cn(LANE_COLUMN, "shrink-0")} aria-hidden />
            <div ref={axisRef} className="relative h-5 flex-1">
              {compressedTicks.map((t) => (
                <span
                  key={`start-${t.year}`}
                  className="absolute text-xs text-muted-foreground"
                  style={{ left: `${t.percent}%` }}
                >
                  {t.year}
                </span>
              ))}
              <span
                className="absolute -translate-x-1/2 text-xs font-semibold text-muted-foreground"
                style={{ left: `${COLLAPSED_SHARE}%` }}
                aria-hidden
              >
                //
              </span>
              {linearTicks
                .filter((t) => t.year % labelStep === 0)
                .map((t) => (
                  <span
                    key={t.year}
                    className={cn(
                      "absolute text-xs text-muted-foreground",
                      // The break-year label starts after the // mark instead of centring on it.
                      t.percent === COLLAPSED_SHARE ? "pl-2" : "-translate-x-1/2",
                    )}
                    style={{ left: `${t.percent}%` }}
                  >
                    {t.year}
                  </span>
                ))}
            </div>
          </div>

          <div className="relative">
            <div
              className={cn(
                "pointer-events-none absolute inset-y-0 right-0",
                LANE_COLUMN_PX_CLASS,
              )}
              aria-hidden
            >
              {linearTicks.map((t) => (
                <span
                  key={t.year}
                  className="absolute inset-y-0 w-px bg-border"
                  style={{ left: `${t.percent}%` }}
                />
              ))}
              <span
                className="absolute inset-y-0 w-px border-l border-dashed border-border"
                style={{ left: `${COLLAPSED_SHARE}%` }}
              />
            </div>

            {LANE_ORDER.map((lane) => {
              const laneRows = visibleRows.filter(({ bar }) => bar.lane === lane)
              if (laneRows.length === 0) return null
              return (
                <LaneStrip key={lane} lane={lane} rows={laneRows} axis={axis} />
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

interface LaneStripProps {
  lane: TimelineLane
  rows: ClippedBar[]
  axis: AxisScale
}

/** One lane on a single baseline, with callouts stacked above and below it. */
function LaneStrip({ lane, rows, axis }: LaneStripProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const labels = useMemo(
    () => buildLaneLabels(rows, axis, width),
    [rows, axis, width],
  )

  const levelsAbove = Math.max(0, ...labels.filter((l) => l.side === "above").map((l) => l.level))
  const levelsBelow = Math.max(0, ...labels.filter((l) => l.side === "below").map((l) => l.level))
  const padTop = levelsAbove > 0 ? levelsAbove * CALLOUT_ROW_PX + 4 : 0
  const padBottom = levelsBelow > 0 ? levelsBelow * CALLOUT_ROW_PX + 4 : 0
  const barTop = padTop

  return (
    <div className="flex pb-2">
      <div className={cn(LANE_COLUMN, "shrink-0 pt-1 pr-2")}>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {LANE_STYLE[lane].label}
        </p>
      </div>
      <div
        ref={ref}
        className="relative flex-1"
        style={{ height: padTop + BAR_PX + padBottom }}
      >
        {labels.map((label) => (
          <Callout key={label.groupId} label={label} barTop={barTop} />
        ))}
        {rows.map(({ bar, span }) => {
          const left = toPercent(span.startMonth, axis)
          const width = toPercent(span.endMonth, axis) - left
          // A bar crossing the break fades in from its start up to the break line.
          const fadeInPercent = straddlesBreak(span, axis)
            ? ((COLLAPSED_SHARE - left) / width) * 100
            : undefined
          return (
            <TimelineMark
              key={bar.id}
              bar={bar}
              top={barTop}
              left={left}
              width={width}
              fadeInPercent={fadeInPercent}
            />
          )
        })}
      </div>
    </div>
  )
}

interface CalloutProps {
  label: LaneLabel
  barTop: number
}

/** Organisation name over its span, with a leader line down to the bar. */
function Callout({ label, barTop }: CalloutProps) {
  const isAbove = label.side === "above"
  const labelTop = isAbove
    ? barTop - label.level * CALLOUT_ROW_PX
    : barTop + BAR_PX + (label.level - 1) * CALLOUT_ROW_PX + 4
  const leaderTop = isAbove ? labelTop + CALLOUT_TEXT_PX : barTop + BAR_PX
  const leaderHeight = isAbove ? barTop - leaderTop : labelTop - leaderTop

  return (
    <>
      <span
        className="absolute w-px bg-border"
        style={{
          left: `${label.anchorPercent}%`,
          top: leaderTop,
          height: leaderHeight,
        }}
        aria-hidden
      />
      <span
        className="absolute h-4 leading-4 whitespace-nowrap text-xs font-medium text-foreground"
        style={{ left: `${label.leftPercent}%`, top: labelTop }}
      >
        {label.text}
      </span>
    </>
  )
}

interface TimelineMarkProps {
  bar: TimelineBar
  /** Top offset of the baseline within the strip, in px. */
  top: number
  /** Percent offset of the visible bar within the track. */
  left: number
  /** Percent width of the visible bar within the track. */
  width: number
  /**
   * Percent of the bar's own width at which the break line falls. Set only for
   * bars that cross the break; the fill fades in up to that point.
   */
  fadeInPercent?: number
}

/** Extra fade length past the break line, so the fade does not end on it. */
const FADE_PAST_BREAK_PX = 16
/** Opacity of a crossing bar's start, so its left edge stays visible. */
const FADE_START_OPACITY = 0.4

function TimelineMark({ bar, top, left, width, fadeInPercent }: TimelineMarkProps) {
  const style = LANE_STYLE[bar.lane]
  const isPartTime = bar.engagement === "Part-time"
  // The mask sits on the fill, not the outer element, so the tooltip is not clipped.
  const fillMask =
    fadeInPercent === undefined
      ? undefined
      : `linear-gradient(to right, rgba(0, 0, 0, ${FADE_START_OPACITY}) 0%, #000 calc(${fadeInPercent}% + ${FADE_PAST_BREAK_PX}px))`

  return (
    <div
      role="img"
      tabIndex={0}
      aria-label={`${bar.title}, ${bar.organization}, ${bar.timeLabel}, ${bar.engagement}`}
      className="group absolute h-3 rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      style={{
        top,
        left: `min(${left}%, calc(100% - ${MIN_BAR_PX}px))`,
        width: `max(calc(${width}% - 2px), ${MIN_BAR_PX}px)`,
      }}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 rounded-[4px]",
          bar.isCurrent ? style.fade : style.solid,
          isPartTime && "opacity-60",
        )}
        style={
          fillMask ? { maskImage: fillMask, WebkitMaskImage: fillMask } : undefined
        }
      />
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
  )
}
