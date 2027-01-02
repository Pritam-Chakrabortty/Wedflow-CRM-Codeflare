import { Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

/** KPI stat card with icon, value, delta badge. */
@Component({
  selector: 'wf-stat-card',
  imports: [LucideDynamicIcon],
  template: `
    <article class="wf-stat-card wf-card">
      <div class="wf-stat-card__top">
        <span class="wf-stat-card__icon">
          <svg [lucideIcon]="icon()" [size]="18" aria-hidden="true" />
        </span>
        @if (delta() !== 0) {
          <span
            class="wf-stat-card__delta"
            [class.wf-stat-card__delta--up]="delta() > 0"
            [class.wf-stat-card__delta--down]="delta() < 0"
          >
            <svg
              lucideIcon="{{ delta() > 0 ? 'trending-up' : 'trending-down' }}"
              [size]="12"
              aria-hidden="true"
            />
            {{ delta() > 0 ? '+' : '' }}{{ delta() }}%
          </span>
        }
      </div>
      <p class="wf-stat-card__value">{{ value() }}</p>
      <p class="wf-stat-card__label">{{ label() }}</p>
      @if (deltaLabel()) {
        <p class="wf-stat-card__sublabel">{{ deltaLabel() }}</p>
      }
    </article>
  `,
  styles: `
    .wf-stat-card {
      padding: var(--wf-space-5);
      display: flex;
      flex-direction: column;
      gap: var(--wf-space-1);
      transition: transform 0.15s ease, box-shadow 0.15s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--wf-shadow-md);
      }
    }

    .wf-stat-card__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--wf-space-2);
    }

    .wf-stat-card__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: var(--wf-radius-md);
      background: var(--wf-sage-tint);
      color: var(--wf-sage-strong);
    }

    .wf-stat-card__delta {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: var(--wf-text-xs);
      font-weight: 600;
      padding: 3px var(--wf-space-2);
      border-radius: var(--wf-radius-full);

      &--up { background: var(--wf-success-soft); color: var(--wf-success); }
      &--down { background: var(--wf-danger-soft); color: var(--wf-danger); }
    }

    .wf-stat-card__value {
      font-family: var(--wf-font-display);
      font-size: var(--wf-text-2xl);
      font-weight: 600;
      margin: 0;
      color: var(--wf-ink);
    }

    .wf-stat-card__label {
      font-size: var(--wf-text-sm);
      font-weight: 500;
      color: var(--wf-ink-muted);
      margin: 0;
    }

    .wf-stat-card__sublabel {
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-faint);
      margin: 0;
    }
  `,
})
export class StatCardComponent {
  readonly icon = input.required<string>();
  readonly value = input.required<string>();
  readonly label = input.required<string>();
  readonly delta = input(0);
  readonly deltaLabel = input<string>();
}
