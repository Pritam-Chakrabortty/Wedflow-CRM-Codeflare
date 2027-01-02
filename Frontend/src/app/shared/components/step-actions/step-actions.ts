import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

/** Standard back/continue action bar for onboarding steps. */
@Component({
  selector: 'wf-step-actions',
  imports: [RouterLink, LucideDynamicIcon],
  template: `
    <div class="wf-step-actions">
      @if (backPath()) {
        <a class="wf-btn" [routerLink]="backPath()!">
          <svg lucideIcon="arrow-left" [size]="16" aria-hidden="true" />
          Back
        </a>
      } @else {
        <span></span>
      }
      <button
        type="button"
        class="wf-btn wf-btn--primary"
        [disabled]="!canContinue() || busy()"
        (click)="proceed.emit()"
      >
        @if (busy()) {
          <svg lucideIcon="loader-circle" [size]="16" class="wf-spin" aria-hidden="true" />
        }
        {{ label() }}
        @if (!busy()) {
          <svg lucideIcon="arrow-right" [size]="16" aria-hidden="true" />
        }
      </button>
    </div>
  `,
  styles: `
    .wf-step-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--wf-space-4);
      margin-top: var(--wf-space-6);
      padding-top: var(--wf-space-5);
      border-top: 1px solid var(--wf-line);
    }
    .wf-spin { animation: wf-spin 0.9s linear infinite; }
    @keyframes wf-spin { to { transform: rotate(360deg); } }
    button[disabled] { opacity: 0.55; cursor: not-allowed; }
  `,
})
export class StepActionsComponent {
  readonly backPath = input<string | null>(null);
  readonly canContinue = input(true);
  readonly busy = input(false);
  readonly label = input('Continue');
  readonly proceed = output<void>();
}
