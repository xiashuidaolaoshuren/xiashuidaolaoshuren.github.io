import type { ExperienceEngagement, ExperienceItem } from "@/data/experience"

export type TimelineLane = "education" | "work"

export interface TimelineBar {
  id: string
  title: string
  organization: string
  lane: TimelineLane
  engagement: ExperienceEngagement
  /** Time text shown in tooltips and the table view, e.g. "June 2026 - July 2026". */
  timeLabel: string
  /** Months since year 0 (see monthIndex). End is exclusive. */
  startMonth: number
  endMonth: number
  isCurrent: boolean
}

export interface TimelineRange {
  id: "all" | "since2022"
  label: string
  /** Start month, "YYYY-MM". The axis always ends at the current month. */
  start: string
}

export const TIMELINE_RANGES: TimelineRange[] = [
  { id: "all", label: "All", start: "2010-09" },
  { id: "since2022", label: "Since 2022", start: "2022-01" },
]

/** Converts "YYYY-MM" to an integer month count, so date maths is subtraction. */
export function monthIndex(ym: string): number {
  const [year, month] = ym.split("-").map(Number)
  return year * 12 + (month - 1)
}

/** Month count for a Date, in local time. */
export function monthIndexOf(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth()
}

/**
 * Turns experience items into chart bars. An entry with `roles` becomes one
 * bar per role; otherwise it becomes a single bar. Open-ended entries run
 * to the end of the current month.
 */
export function buildTimelineBars(
  items: ExperienceItem[],
  lane: TimelineLane,
  now: Date,
): TimelineBar[] {
  const nowEnd = monthIndexOf(now) + 1

  return items.flatMap((item) => {
    if (item.roles && item.roles.length > 0) {
      return item.roles.map((role) => ({
        id: `${item.id}-${role.title}`,
        title: role.title,
        organization: item.organization,
        lane,
        engagement: role.engagement,
        timeLabel: role.time,
        startMonth: monthIndex(role.start),
        endMonth: role.end ? monthIndex(role.end) : nowEnd,
        isCurrent: !role.end,
      }))
    }

    return [
      {
        id: item.id,
        title: item.title,
        organization: item.organization,
        lane,
        engagement: item.engagement,
        timeLabel: item.time,
        startMonth: monthIndex(item.start),
        endMonth: item.end ? monthIndex(item.end) : nowEnd,
        isCurrent: !item.end,
      },
    ]
  })
}

/** Axis bounds for a range: the range start up to the end of the current month. */
export function axisBounds(range: TimelineRange, now: Date) {
  return {
    startMonth: monthIndex(range.start),
    endMonth: monthIndexOf(now) + 1,
  }
}

/**
 * Keeps only the part of a bar that falls inside the axis. Returns null when
 * the bar lies entirely outside it.
 */
export function clipToAxis(
  bar: TimelineBar,
  axis: { startMonth: number; endMonth: number },
): { startMonth: number; endMonth: number } | null {
  const startMonth = Math.max(bar.startMonth, axis.startMonth)
  const endMonth = Math.min(bar.endMonth, axis.endMonth)
  if (endMonth <= startMonth) return null
  return { startMonth, endMonth }
}

/** Percent position of a month along the axis, 0 to 100. */
export function toPercent(
  month: number,
  axis: { startMonth: number; endMonth: number },
): number {
  return ((month - axis.startMonth) / (axis.endMonth - axis.startMonth)) * 100
}

/** January of each year inside the axis, for axis labels. */
export function yearTicks(axis: { startMonth: number; endMonth: number }) {
  const ticks: { year: number; percent: number }[] = []
  const firstYear = Math.ceil(axis.startMonth / 12)
  const lastYear = Math.floor((axis.endMonth - 1) / 12)
  for (let year = firstYear; year <= lastYear; year++) {
    const month = year * 12
    if (month < axis.startMonth) continue
    ticks.push({ year, percent: toPercent(month, axis) })
  }
  return ticks
}
