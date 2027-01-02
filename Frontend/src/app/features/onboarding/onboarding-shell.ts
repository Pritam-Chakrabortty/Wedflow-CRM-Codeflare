import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { OnboardingService, ONBOARDING_STEPS } from '../../core/services/onboarding.service';
import { StepperComponent } from '../../shared/components/stepper/stepper';

@Component({
  selector: 'wf-onboarding-shell',
  imports: [RouterOutlet, RouterLink, StepperComponent],
  template: `
    <div class="wf-onboarding">
      <header class="wf-onboarding__header">
        <a routerLink="/onboarding/org-setup" class="wf-onboarding__brand">
          <span class="wf-onboarding__logo-mark" aria-hidden="true">W</span>
          <span>WedFlow</span>
          <span class="wf-onboarding__tag">Setup</span>
        </a>
        <div class="wf-onboarding__progress">
          <div class="wf-onboarding__progress-meta">
            <span>Step {{ onboarding.stepIndex() + 1 }} of {{ steps.length }}</span>
            <span>{{ onboarding.progress() }}% complete</span>
          </div>
          <div class="wf-progress-bar" role="progressbar" [attr.aria-valuenow]="onboarding.progress()" aria-valuemin="0" aria-valuemax="100">
            <div class="wf-progress-bar__fill" [style.width.%]="onboarding.progress()"></div>
          </div>
        </div>
      </header>

      <div class="wf-onboarding__stepper">
        <wf-stepper [steps]="steps" [current]="onboarding.stepIndex()" />
      </div>

      <main class="wf-onboarding__content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: `
    .wf-onboarding {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: var(--wf-ivory);
    }

    .wf-onboarding__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--wf-space-6);
      padding: var(--wf-space-4) var(--wf-space-8);
      background: var(--wf-surface);
      border-bottom: 1px solid var(--wf-line);
    }

    .wf-onboarding__brand {
      display: inline-flex;
      align-items: center;
      gap: var(--wf-space-3);
      color: var(--wf-ink);
      font-family: var(--wf-font-display);
      font-size: var(--wf-text-lg);
      font-weight: 600;
      white-space: nowrap;
    }

    .wf-onboarding__logo-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 9px;
      background: var(--wf-sage);
      color: #fff;
      font-size: 1rem;
    }

    .wf-onboarding__tag {
      font-family: var(--wf-font-sans);
      font-size: var(--wf-text-xs);
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--wf-champagne);
      border: 1px solid var(--wf-champagne);
      border-radius: var(--wf-radius-full);
      padding: 2px var(--wf-space-2);
    }

    .wf-onboarding__progress {
      flex: 1;
      max-width: 380px;
    }

    .wf-onboarding__progress-meta {
      display: flex;
      justify-content: space-between;
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-muted);
      margin-bottom: 6px;
    }

    .wf-progress-bar {
      height: 6px;
      border-radius: var(--wf-radius-full);
      background: var(--wf-ivory-deep);
      overflow: hidden;
    }

    .wf-progress-bar__fill {
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, var(--wf-sage), var(--wf-champagne));
      transition: width 0.3s ease;
    }

    .wf-onboarding__stepper {
      padding: var(--wf-space-5) var(--wf-space-8) var(--wf-space-2);
      background: var(--wf-surface);
      border-bottom: 1px solid var(--wf-line);
      overflow-x: auto;
    }

    .wf-onboarding__content {
      flex: 1;
      padding: var(--wf-space-8);
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }

    @media (max-width: 860px) {
      .wf-onboarding__header { flex-direction: column; align-items: stretch; gap: var(--wf-space-3); padding: var(--wf-space-4); }
      .wf-onboarding__stepper { padding: var(--wf-space-4) var(--wf-space-4) var(--wf-space-2); }
      .wf-onboarding__content { padding: var(--wf-space-4); }
      .wf-onboarding__progress { max-width: none; }
    }
  `,
})
export class OnboardingShell {
  protected readonly onboarding = inject(OnboardingService);
  protected readonly steps = ONBOARDING_STEPS;
}
