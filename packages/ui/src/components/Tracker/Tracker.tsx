import type { HTMLAttributes } from 'react';
import { ProgressView, type ProgressDetail, type ProgressLayout } from '../Progress/ProgressView';
import type { ProgressState } from '../Progress/parts';
import type { StatusChipTone } from '../StatusChip/StatusChip';

/*
 * Tracker (Figma "Components / Indicators → Tracker", set 1445:8897; Tracker/Milestone 1444:2196; Detail row
 * 1443:1529): the progress of an order or request, driven by business events. Read-only. No numbers.
 *
 * A delay or hold is not a stage: keep the stage "current" and give it a `chip`. After a cancelled stage, leave the
 * later stages out. One shipment per Tracker. Show "Last updated" beside it when the data may be stale.
 */
export type MilestoneState = ProgressState;
export type TrackerLayout = ProgressLayout;
export type MilestoneDetail = ProgressDetail;

export interface Milestone {
  id: string;
  label: string;
  state: MilestoneState;
  description?: string;
  /** For "error", "skipped" and "cancelled": why. Always give one for a failure. */
  reason?: string;
  /** When it happened, or when it is due ("Due 14 Dec"). */
  timestamp?: string;
  chip?: { label: string; tone?: StatusChipTone };
  /** Shown in Vertical behind a chevron. Failed, cancelled and chipped stages start open. */
  details?: MilestoneDetail[];
}

export interface TrackerText {
  completed: string;
  current: string;
  upcoming: string;
  error: string;
  skipped: string;
  cancelled: string;
  count: (position: number, total: number) => string;
  next: (label: string, timestamp?: string) => string;
  showAll: (total: number) => string;
  hide: string;
}

const TEXT: TrackerText = {
  completed: 'Completed',
  current: 'Current stage',
  upcoming: 'Not started',
  error: 'Failed',
  skipped: 'Skipped',
  cancelled: 'Cancelled',
  count: (position, total) => `Stage ${position} of ${total}`,
  next: (label, timestamp) => (timestamp ? `Next: ${label} · ${timestamp}` : `Next: ${label}`),
  showAll: (total) => `Show all ${total} stages`,
  hide: 'Hide stages',
};

export interface TrackerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  milestones: Milestone[];
  /** Names the list of stages, for example "Transfer order TO-154". */
  label: string;
  /** "auto" (default) picks by the width available: Horizontal if it fits, else Vertical. */
  layout?: TrackerLayout;
  text?: Partial<TrackerText>;
}

export function Tracker({ milestones, label, layout = 'auto', text, ...rest }: TrackerProps) {
  const t = { ...TEXT, ...text };
  return (
    <ProgressView
      {...rest}
      kind="tracker"
      label={label}
      layout={layout}
      items={milestones.map(({ reason, ...m }) => ({ ...m, note: reason }))}
      stateWords={{ completed: t.completed, current: t.current, upcoming: t.upcoming, error: t.error, skipped: t.skipped, cancelled: t.cancelled }}
      count={t.count}
      next={(item) => t.next(item.label, item.timestamp)}
      showAll={t.showAll}
      hideAll={t.hide}
    />
  );
}
