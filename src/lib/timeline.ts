import type { ExperienceEngagement, ExperienceItem, ExperienceRole } from "@/data/experience"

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

export interface MonthSpan {
  startMonth: number
  endMonth: number
}

/**
 * The chart's time scale: a compressed early zone (start to breakMonth) and a
 * linear recent zone (breakMonth to endMonth).
 */
export interface AxisScale extends MonthSpan {
  breakMonth: number
}

export interface ClippedBar {
  bar: TimelineBar
  span: MonthSpan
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

export interface YearTick {
  year: number
  percent: number
  zone: "compressed" | "linear"
}

/** Share of the track given to the compressed early years, in percent. */
export const COLLAPSED_SHARE = 18

/** Early years end, and the recent linear zone begins, at this month. */
const BREAK_MONTH = "2024-01"
const AXIS_START_MONTH = "2010-09"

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

/** End month for a role or entry. Stated end months are inclusive. */
function endExclusive(end: string | undefined, nowEnd: number): number {
  return end ? monthIndex(end) + 1 : nowEnd
}

/**
 * Turns experience items into chart bars. An entry with `roles` becomes one
 * bar per role, each ending where the next-newer role starts so the two never
 * overlap. Otherwise an entry becomes a single bar. Open-ended bars run to the
 * end of the current month.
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
      return item.roles.map((role: ExperienceRole, index) => {
        const newer = index > 0 ? item.roles![index - 1] : undefined
        const ownEnd = endExclusive(role.end, nowEnd)
        const endMonth = newer ? Math.min(ownEnd, monthIndex(newer.start)) : ownEnd
        return {
          id: `${item.id}-${role.title}`,
          groupId: item.id,
          title: role.title,
          organization: item.organization,
          shortLabel,
          lane,
          engagement: role.engagement,
          timeLabel: role.time,
          startMonth: monthIndex(role.start),
          endMonth,
          isCurrent: !role.end,
        }
      })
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
        endMonth: endExclusive(item.end, nowEnd),
        isCurrent: !item.end,
      },
    ]
  })
}

/** The chart's axis: early years from 2010, recent linear zone to the current month. */
export function axisBounds(now: Date): AxisScale {
  return {
    startMonth: monthIndex(AXIS_START_MONTH),
    breakMonth: monthIndex(BREAK_MONTH),
    endMonth: monthIndexOf(now) + 1,
  }
}

/**
 * Keeps only the part of a bar that falls inside the axis. Returns null when
 * the bar lies entirely outside it.
 */
export function clipToAxis(bar: TimelineBar, axis: MonthSpan): MonthSpan | null {
  const startMonth = Math.max(bar.startMonth, axis.startMonth)
  const endMonth = Math.min(bar.endMonth, axis.endMonth)
  if (endMonth <= startMonth) return null
  return { startMonth, endMonth }
}

/**
 * Percent position of a month along the axis, 0 to 100. The early zone takes
 * COLLAPSED_SHARE percent; the recent zone takes the rest, at normal scale.
 */
export function toPercent(month: number, axis: AxisScale): number {
  if (month <= axis.breakMonth) {
    const early = (month - axis.startMonth) / (axis.breakMonth - axis.startMonth)
    return early * COLLAPSED_SHARE
  }
  const recent = (month - axis.breakMonth) / (axis.endMonth - axis.breakMonth)
  return COLLAPSED_SHARE + recent * (100 - COLLAPSED_SHARE)
}

/**
 * True when a span starts before the break and ends after it, so it is drawn
 * across both zones and needs a fade at the break.
 */
export function straddlesBreak(span: MonthSpan, axis: AxisScale): boolean {
  return span.startMonth < axis.breakMonth && axis.breakMonth < span.endMonth
}

/**
 * Axis labels. January of each year from the break onward, plus the axis start
 * (2010) in the compressed zone. Other early years are left out because they
 * would crowd together in the narrow zone.
 */
export function yearTicks(axis: AxisScale): YearTick[] {
  const ticks: YearTick[] = [
    {
      year: Math.floor(axis.startMonth / 12),
      percent: 0,
      zone: "compressed",
    },
  ]
  const firstYear = Math.ceil(axis.breakMonth / 12)
  const lastYear = Math.floor((axis.endMonth - 1) / 12)
  for (let year = firstYear; year <= lastYear; year++) {
    const month = year * 12
    if (month < axis.breakMonth) continue
    ticks.push({ year, percent: toPercent(month, axis), zone: "linear" })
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
  axis: AxisScale,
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
