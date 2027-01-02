import { Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

export interface StepperStep {
  label: string;
}

/** Horizontal step indicator with progress bar. */
@Component({
  selector: 'wf-stepper',
  imports: [LucideDynamicIcon],
  template: `
    <ol class="wf-stepper" aria-label="Onboarding progress">
      @for (step of steps(); track $index; let i = $index) {
        <li
          class="wf-stepper__step"
          [class.wf-stepper__step--done]="i < current()"
          [class.wf-stepper__step--active]="i === current()"
          [attr.aria-current]="i === current() ? 'step' : null"
        >
          <span class="wf-stepper__dot" aria-hidden="true">
            @if (i < current()) {
              <svg lucideIcon="check" [size]="12" />
            } @else {
              {{ i + 1 }}
            }
          </span>
          <span class="wf-stepper__label">{{ step.label }}</span>
        </li>
        @if (i < steps().length - 1) {
          <li class="wf-stepper__line" [class.wf-stepper__line--done]="i < current()" aria-hidden="true"></li>
        }
      }
    </ol>
  `,
  styles: `
    .wf-stepper {
      list-style: none;
      display: flex;
      align-items: center;
      margin: 0;
      padding: 0;
    }

    .wf-stepper__step {
      display: flex;
      align-items: center;
      gap: var(--wf-space-2);
      flex-shrink: 0;
    }

    .wf-stepper__dot {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 1.5px solid var(--wf-line-strong);
      background: var(--wf-surface);
      color: var(--wf-ink-muted);
      font-size: var(--wf-text-xs);
      font-weight: 600;
      transition: all 0.15s ease;
    }

    .wf-stepper__label {
      font-size: var(--wf-text-sm);
      font-weight: 500;
      color: var(--wf-ink-muted);
      white-space: nowrap;
    }

    .wf-stepper__step--done .wf-stepper__dot {
      background: var(--wf-sage);
      border-color: var(--wf-sage);
      color: #fff;
    }
    .wf-stepper__step--done .wf-stepper__label { color: var(--wf-ink); }

    .wf-stepper__step--active .wf-stepper__dot {
      border-color: var(--wf-sage);
      color: var(--wf-sage-strong);
      box-shadow: 0 0 0 3px var(--wf-sage-soft);
    }
    .wf-stepper__step--active .wf-stepper__label {
      color: var(--wf-ink);
      font-weight: 600;
    }

    .wf-stepper__line {
      flex: 1;
      height: 1.5px;
      margin: 0 var(--wf-space-2);
      background: var(--wf-line);
      min-width: 16px;
      transition: background 0.15s ease;
    }

    .wf-stepper__line--done { background: var(--wf-sage); }
  `,
})
export class StepperComponent {
  readonly steps = input.required<StepperStep[]>();
  readonly current = input.required<number>();
}
