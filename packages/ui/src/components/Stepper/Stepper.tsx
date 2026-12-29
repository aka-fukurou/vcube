import type { HTMLAttributes } from 'react';
import { ProgressView, type ProgressLayout } from '../Progress/ProgressView';
import type { ProgressState } from '../Progress/parts';

/*
 * Stepper (Figma "Components / Indicators → Stepper", set 1445:8421; Stepper/Step 1444:1713): the steps of a task
 * the person is completing. Numbered. For a process the person only watches, use Tracker.
 *
 * The consumer owns the data and the navigation: give each step its state. With `onStepSelect`, completed and error
 * steps become buttons; current and upcoming steps never are. Going back must not lose what was entered, and if an
 * earlier answer changes later ones, set those steps back to "upcoming".
 */
export type StepState = Exclude<ProgressState, 'cancelled'>;
export type StepperLayout = ProgressLayout;

export interface Step {
  id: string;
  /** One to three words. Wraps, never truncates. */
  label: string;
  state: StepState;
  description?: string;
  /** For "error": what is wrong and what to do. Always give one. */
  error?: string;
}

export interface StepperText {
  completed: string;
  current: string;
  upcoming: string;
  error: string;
  skipped: string;
  count: (position: number, total: number) => string;
  next: (label: string) => string;
  showAll: (total: number) => string;
  hide: string;
}

const TEXT: StepperText = {
  completed: 'Completed',
  current: 'Current step',
  upcoming: 'Not started',
  error: 'Error',
  skipped: 'Skipped',
  count: (position, total) => `Step ${position} of ${total}`,
  next: (label) => `Next: ${label}`,
  showAll: (total) => `Show all ${total} steps`,
  hide: 'Hide steps',
};

export interface StepperProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  steps: Step[];
  /** Names the list of steps, for example "Create transfer order". */
  label: string;
  /** "auto" (default) picks by the width available: Summary below 480 px, Horizontal if it fits, else Vertical. */
  layout?: StepperLayout;
  onStepSelect?: (id: string) => void;
  text?: Partial<StepperText>;
}

export function Stepper({ steps, label, layout = 'auto', onStepSelect, text, ...rest }: StepperProps) {
  const t = { ...TEXT, ...text };
  return (
    <ProgressView
      {...rest}
      kind="stepper"
      label={label}
      layout={layout}
      items={steps.map(({ error, ...step }) => ({ ...step, note: error }))}
      stateWords={{ completed: t.completed, current: t.current, upcoming: t.upcoming, error: t.error, skipped: t.skipped, cancelled: t.error }}
      count={t.count}
      next={(item) => t.next(item.label)}
      showAll={t.showAll}
      hideAll={t.hide}
      onItemSelect={onStepSelect}
    />
  );
}
