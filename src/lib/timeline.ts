import type { ExperienceEngagement, ExperienceItem } from "@/data/experience"

export type TimelineLane = "education" | "work"

export interface TimelineBar {
  id: string
  /** Entry id; bars of one entry (e.g. HKPC's two roles) share a groupId. */
  groupId: string
  title: string
  organization: string
  /** Short name for the chart callout. */
  shortLabel: string
  lane: TimelineLane
  engagement: ExperienceEngagement
  /** Time text shown in tooltips and the table view, e.g. "June 2026 - July 2026". */
  timeLabel: string
  /** Months since year 0 (see monthIndex). End is exclusive. */
  startMonth: number
  endMonth: number
  isCurrent: boolean
}

export interface AxisSpan {
  startMonth: number
  endMonth: number
}

export interface ClippedBar {
  bar: TimelineBar
  span: AxisSpan
}

export interface LaneLabel {
  groupId: string
  text: string
  /** Percent position of the leader line, which meets the bar. */
  anchorPercent: number
  /** Percent position of the label's left edge, clamped inside the track. */
  leftPercent: number
  side: "above" | "below"
  /** 1 is nearest the bar; higher levels stack further away. */
  level: number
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

/** Rough label metrics for collision checks; generous so labels don't touch. */
const LABEL_CHAR_PX = 7
const LABEL_PAD_PX = 10
const LABEL_GAP_PERCENT = 0.5
const MAX_LABEL_LEVELS = 3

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
    const shortLabel = item.shortLabel ?? item.organization

    if (item.roles && item.roles.length > 0) {
      return item.roles.map((role) => ({
        id: `${item.id}-${role.title}`,
        groupId: item.id,
        title: role.title,
        organization: item.organization,
        shortLabel,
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
        groupId: item.id,
        title: item.title,
        organization: item.organization,
        shortLabel,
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
export function axisBounds(range: TimelineRange, now: Date): AxisSpan {
  return {
    startMonth: monthIndex(range.start),
    endMonth: monthIndexOf(now) + 1,
  }
}

/**
 * Keeps only the part of a bar that falls inside the axis. Returns null when
 * the bar lies entirely outside it.
 */
export function clipToAxis(bar: TimelineBar, axis: AxisSpan): AxisSpan | null {
  const startMonth = Math.max(bar.startMonth, axis.startMonth)
  const endMonth = Math.min(bar.endMonth, axis.endMonth)
  if (endMonth <= startMonth) return null
  return { startMonth, endMonth }
}

/** Percent position of a month along the axis, 0 to 100. */
export function toPercent(month: number, axis: AxisSpan): number {
  return ((month - axis.startMonth) / (axis.endMonth - axis.startMonth)) * 100
}

/** January of each year inside the axis, for axis labels. */
export function yearTicks(axis: AxisSpan) {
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

/**
 * Places one callout per entry along a lane. Each callout sits over the
 * entry's whole visible span. Labels are placed greedily from left to right,
 * trying above the bar first, then below, one level further out each time,
 * so neighbouring labels never overlap.
 *
 * Needs the track's pixel width to size labels. Returns [] until it is known.
 */
export function buildLaneLabels(
  rows: ClippedBar[],
  axis: AxisSpan,
  trackWidthPx: number,
): LaneLabel[] {
  if (trackWidthPx <= 0) return []

  const groups = new Map<string, { text: string; start: number; end: number }>()
  for (const { bar, span } of rows) {
    const group = groups.get(bar.groupId)
    if (group) {
      group.start = Math.min(group.start, span.startMonth)
      group.end = Math.max(group.end, span.endMonth)
    } else {
      groups.set(bar.groupId, {
        text: bar.shortLabel,
        start: span.startMonth,
        end: span.endMonth,
      })
    }
  }

  const candidates = [...groups.entries()]
    .map(([groupId, group]) => ({
      groupId,
      text: group.text,
      anchorPercent: toPercent((group.start + group.end) / 2, axis),
    }))
    .sort((a, b) => a.anchorPercent - b.anchorPercent)

  const placed: { side: LaneLabel["side"]; level: number; from: number; to: number }[] = []
  const labels: LaneLabel[] = []

  for (const candidate of candidates) {
    const widthPercent =
      ((candidate.text.length * LABEL_CHAR_PX + LABEL_PAD_PX) / trackWidthPx) * 100
    const leftPercent = Math.min(
      Math.max(candidate.anchorPercent - widthPercent / 2, 0),
      100 - widthPercent,
    )
    const from = leftPercent
    const to = leftPercent + widthPercent

    const slots: { side: LaneLabel["side"]; level: number }[] = []
    for (let level = 1; level <= MAX_LABEL_LEVELS; level++) {
      slots.push({ side: "above", level }, { side: "below", level })
    }
    const slot =
      slots.find(
        (s) =>
          !placed.some(
            (p) =>
              p.side === s.side &&
              p.level === s.level &&
              p.from < to + LABEL_GAP_PERCENT &&
              from < p.to + LABEL_GAP_PERCENT,
          ),
      ) ?? { side: "above" as const, level: MAX_LABEL_LEVELS }

    placed.push({ ...slot, from, to })
    labels.push({
      groupId: candidate.groupId,
      text: candidate.text,
      anchorPercent: candidate.anchorPercent,
      leftPercent,
      side: slot.side,
      level: slot.level,
    })
  }

  return labels
}
