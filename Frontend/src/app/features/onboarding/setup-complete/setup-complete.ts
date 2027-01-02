import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { BUSINESS_CATEGORIES } from '../../../core/navigation/nav.config';
import { AuthService } from '../../../core/services/auth.service';
import { OnboardingService } from '../../../core/services/onboarding.service';

@Component({
  selector: 'wf-setup-complete',
  imports: [LucideDynamicIcon],
  template: `
    <section class="wf-onboarding-page">
      <div class="wf-onboarding-card wf-card wf-complete">
        <span class="wf-complete__badge" aria-hidden="true">
          <svg lucideIcon="party-popper" [size]="30" />
        </span>
        <h1 class="wf-onboarding-title" style="text-align:center">You're all set, {{ firstName() }}!</h1>
        <p class="wf-onboarding-sub" style="text-align:center; margin-bottom: var(--wf-space-6)">
          {{ onboarding.organizationName() }} is ready. Here's what we configured for you.
        </p>

        <dl class="wf-summary">
          <div class="wf-summary__row">
            <dt>Organisation</dt>
            <dd>{{ onboarding.organizationName() }}</dd>
          </div>

          @for (cat of selectedCategories(); track cat.id) {
            <div class="wf-summary__row">
              <dt>
                <span class="wf-summary__cat" [style.color]="cat.accent">
                  <svg [lucideIcon]="cat.icon" [size]="14" aria-hidden="true" />
                  {{ cat.label }}
                </span>
              </dt>
              <dd>
                {{ onboarding.unitNames(cat.id).join(', ') }}
                <small>· {{ onboarding.enabledModuleCount(cat.id) }} modules</small>
              </dd>
            </div>
          }

          <div class="wf-summary__row">
            <dt>Team invitations</dt>
            <dd>{{ onboarding.teamInvites().length }} pending</dd>
          </div>
        </dl>

        <button type="button" class="wf-btn wf-btn--primary wf-complete__cta" (click)="enter()">
          Enter dashboard
          <svg lucideIcon="arrow-right" [size]="16" aria-hidden="true" />
        </button>
        <p class="wf-complete__hint">You can adjust businesses, units and modules anytime in Settings.</p>
      </div>
    </section>
  `,
  styles: `
    .wf-complete {
      max-width: 620px;
      text-align: left;
    }

    .wf-complete__badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--wf-champagne-soft);
      color: var(--wf-champagne);
      margin-bottom: var(--wf-space-4);
    }

    .wf-summary {
      margin: 0 0 var(--wf-space-6);
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-lg);
      overflow: hidden;
    }

    .wf-summary__row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: var(--wf-space-4);
      padding: var(--wf-space-3) var(--wf-space-4);
      border-bottom: 1px solid var(--wf-line);
      font-size: var(--wf-text-sm);

      &:last-child { border-bottom: none; }

      dt { color: var(--wf-ink-muted); font-weight: 500; flex-shrink: 0; }
      dd { margin: 0; text-align: right; color: var(--wf-ink); }
      dd small { color: var(--wf-ink-faint); }
    }

    .wf-summary__cat {
      display: inline-flex;
      align-items: center;
      gap: var(--wf-space-2);
      font-weight: 600;
    }

    .wf-complete__cta {
      width: 100%;
      justify-content: center;
      padding: var(--wf-space-3);
      font-size: var(--wf-text-base);
    }

    .wf-complete__hint {
      margin: var(--wf-space-3) 0 0;
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-faint);
      text-align: center;
    }
  `,
})
export class SetupCompletePage {
  protected readonly onboarding = inject(OnboardingService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected firstName(): string {
    return this.auth.user()?.name.split(' ')[0] ?? 'there';
  }

  protected selectedCategories() {
    const ids = this.onboarding.selectedCategories();
    return BUSINESS_CATEGORIES.filter((c) => ids.includes(c.id));
  }

  protected enter(): void {
    this.onboarding.completed.set(true);
    this.auth.completeOnboarding();
    void this.router.navigate(['/dashboard']);
  }
}
