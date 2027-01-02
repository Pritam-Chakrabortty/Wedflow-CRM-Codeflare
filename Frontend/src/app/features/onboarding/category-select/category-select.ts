import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { BUSINESS_CATEGORIES } from '../../../core/navigation/nav.config';
import { OnboardingService } from '../../../core/services/onboarding.service';
import { StepActionsComponent } from '../../../shared/components/step-actions/step-actions';

@Component({
  selector: 'wf-category-select',
  imports: [LucideDynamicIcon, StepActionsComponent],
  template: `
    <section class="wf-onboarding-page">
      <div class="wf-onboarding-card wf-card">
        <header>
          <p class="wf-badge wf-badge--sage" style="margin-bottom: var(--wf-space-3)">Step 2</p>
          <h1 class="wf-onboarding-title">What does your business do?</h1>
          <p class="wf-onboarding-sub">
            Select every category you operate — you can activate multiple. Each one unlocks its own modules.
          </p>
        </header>

        <div class="wf-step-grid" role="group" aria-label="Business categories">
          @for (cat of categories; track cat.id) {
            <button
              type="button"
              class="wf-cat-card"
              [class.wf-cat-card--selected]="onboarding.isCategorySelected(cat.id)"
              [style.--cat-accent]="cat.accent"
              [style.--cat-soft]="cat.accentSoft"
              [attr.aria-pressed]="onboarding.isCategorySelected(cat.id)"
              (click)="onboarding.toggleCategory(cat.id)"
            >
              <span class="wf-cat-card__check" aria-hidden="true">
                @if (onboarding.isCategorySelected(cat.id)) {
                  <svg lucideIcon="check" [size]="12" />
                }
              </span>
              <span class="wf-cat-card__icon">
                <svg [lucideIcon]="cat.icon" [size]="22" aria-hidden="true" />
              </span>
              <strong class="wf-cat-card__title">{{ cat.label }}</strong>
              <span class="wf-cat-card__desc">{{ cat.description }}</span>
              <span class="wf-cat-card__tags">
                @for (h of cat.highlights; track h) {
                  <span>{{ h }}</span>
                }
              </span>
            </button>
          }
        </div>

        @if (onboarding.selectedCategories().length > 0) {
          <p class="wf-selection-summary" role="status">
            <strong>{{ onboarding.selectedCategories().length }}</strong>
            {{ onboarding.selectedCategories().length === 1 ? 'business' : 'businesses' }} selected
          </p>
        }

        <wf-step-actions
          backPath="/onboarding/org-setup"
          [canContinue]="onboarding.selectedCategories().length > 0"
          label="Continue"
          (proceed)="next()"
        />
      </div>
    </section>
  `,
  styles: `
    .wf-cat-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--wf-space-2);
      padding: var(--wf-space-5);
      border: 1.5px solid var(--wf-line);
      border-radius: var(--wf-radius-lg);
      background: var(--wf-surface);
      text-align: left;
      cursor: pointer;
      transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
      font: inherit;
      color: var(--wf-ink);

      &:hover {
        border-color: var(--cat-accent);
        transform: translateY(-2px);
        box-shadow: var(--wf-shadow-md);
      }

      &:focus-visible {
        outline: 2px solid var(--cat-accent);
        outline-offset: 2px;
      }
    }

    .wf-cat-card--selected {
      border-color: var(--cat-accent);
      background: color-mix(in srgb, var(--cat-soft) 45%, var(--wf-surface));
      box-shadow: 0 0 0 1px var(--cat-accent);
    }

    .wf-cat-card__check {
      position: absolute;
      top: var(--wf-space-3);
      right: var(--wf-space-3);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: 1.5px solid var(--wf-line-strong);
      color: transparent;
      transition: all 0.15s ease;
    }

    .wf-cat-card--selected .wf-cat-card__check {
      background: var(--cat-accent);
      border-color: var(--cat-accent);
      color: #fff;
    }

    .wf-cat-card__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 46px;
      height: 46px;
      border-radius: var(--wf-radius-md);
      background: var(--cat-soft);
      color: var(--cat-accent);
    }

    .wf-cat-card__title {
      font-family: var(--wf-font-display);
      font-size: var(--wf-text-lg);
    }

    .wf-cat-card__desc {
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-muted);
      line-height: 1.5;
    }

    .wf-cat-card__tags {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: var(--wf-space-1);

      span {
        font-size: 0.6875rem;
        font-weight: 500;
        color: var(--cat-accent);
        background: var(--cat-soft);
        border-radius: var(--wf-radius-full);
        padding: 2px var(--wf-space-2);
      }
    }

    .wf-selection-summary {
      margin: var(--wf-space-5) 0 0;
      font-size: var(--wf-text-sm);
      color: var(--wf-ink-muted);
    }
  `,
})
export class CategorySelectPage {
  protected readonly onboarding = inject(OnboardingService);
  protected readonly categories = BUSINESS_CATEGORIES;
  private readonly router = inject(Router);

  protected next(): void {
    this.onboarding.goToStep(2);
    void this.router.navigate(['/onboarding/units']);
  }
}
