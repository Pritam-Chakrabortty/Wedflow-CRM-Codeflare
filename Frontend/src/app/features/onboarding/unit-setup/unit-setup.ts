import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { BUSINESS_CATEGORIES, type BusinessCategory } from '../../../core/navigation/nav.config';
import { OnboardingService } from '../../../core/services/onboarding.service';
import { StepActionsComponent } from '../../../shared/components/step-actions/step-actions';

@Component({
  selector: 'wf-unit-setup',
  imports: [LucideDynamicIcon, StepActionsComponent],
  template: `
    <section class="wf-onboarding-page">
      <div class="wf-onboarding-card wf-card">
        <header>
          <p class="wf-badge wf-badge--sage" style="margin-bottom: var(--wf-space-3)">Step 3</p>
          <h1 class="wf-onboarding-title">Create your business units</h1>
          <p class="wf-onboarding-sub">
            A business unit is an operating arm of a category — e.g. "Photography", "Films" and "Albums"
            under Wedding Studio. Add at least one per selected business.
          </p>
        </header>

        <div class="wf-unit-list">
          @for (cat of selectedCategories(); track cat.id) {
            <div
              class="wf-unit-card"
              [style.--cat-accent]="cat.accent"
              [style.--cat-soft]="cat.accentSoft"
            >
              <div class="wf-unit-card__head">
                <span class="wf-unit-card__icon">
                  <svg [lucideIcon]="cat.icon" [size]="18" aria-hidden="true" />
                </span>
                <div>
                  <strong>{{ cat.label }}</strong>
                  <small>{{ onboarding.unitNames(cat.id).length }} unit(s)</small>
                </div>
              </div>

              <ul class="wf-unit-chips">
                @for (unit of onboarding.unitNames(cat.id); track unit) {
                  <li class="wf-unit-chip">
                    {{ unit }}
                    <button
                      type="button"
                      (click)="onboarding.removeUnit(cat.id, unit)"
                      [attr.aria-label]="'Remove ' + unit"
                    >
                      <svg lucideIcon="x" [size]="12" aria-hidden="true" />
                    </button>
                  </li>
                }
                @if (onboarding.unitNames(cat.id).length === 0) {
                  <li class="wf-unit-chip wf-unit-chip--empty">No units yet</li>
                }
              </ul>

              <form class="wf-unit-add" (ngSubmit)="addUnit(cat.id)">
                <input
                  class="wf-input"
                  type="text"
                  [placeholder]="'Add a ' + cat.shortLabel.toLowerCase() + ' unit…'"
                  [value]="drafts()[cat.id] ?? ''"
                  (input)="setDraft(cat.id, $any($event.target).value)"
                  [attr.aria-label]="'New ' + cat.label + ' unit name'"
                />
                <button type="submit" class="wf-btn wf-btn--primary" [disabled]="!(drafts()[cat.id] ?? '').trim()">
                  <svg lucideIcon="plus" [size]="14" aria-hidden="true" />
                  Add
                </button>
              </form>
            </div>
          }
        </div>

        <wf-step-actions
          backPath="/onboarding/categories"
          [canContinue]="canContinue()"
          label="Continue"
          (proceed)="next()"
        />
      </div>
    </section>
  `,
  styles: `
    .wf-unit-list {
      display: flex;
      flex-direction: column;
      gap: var(--wf-space-4);
    }

    .wf-unit-card {
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-lg);
      padding: var(--wf-space-5);
      background: var(--wf-surface);
    }

    .wf-unit-card__head {
      display: flex;
      align-items: center;
      gap: var(--wf-space-3);
      margin-bottom: var(--wf-space-3);

      strong { display: block; font-size: var(--wf-text-base); }
      small { color: var(--wf-ink-muted); font-size: var(--wf-text-xs); }
    }

    .wf-unit-card__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: var(--wf-radius-md);
      background: var(--cat-soft);
      color: var(--cat-accent);
    }

    .wf-unit-chips {
      list-style: none;
      display: flex;
      flex-wrap: wrap;
      gap: var(--wf-space-2);
      margin: 0 0 var(--wf-space-3);
      padding: 0;
    }

    .wf-unit-chip {
      display: inline-flex;
      align-items: center;
      gap: var(--wf-space-2);
      padding: 5px var(--wf-space-2) 5px var(--wf-space-3);
      border-radius: var(--wf-radius-full);
      background: var(--cat-soft);
      color: var(--cat-accent);
      font-size: var(--wf-text-sm);
      font-weight: 500;

      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 18px;
        height: 18px;
        border: none;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.08);
        color: inherit;
        cursor: pointer;
        padding: 0;

        &:hover { background: rgba(0, 0, 0, 0.18); }
      }

      &--empty {
        background: var(--wf-ivory-deep);
        color: var(--wf-ink-faint);
        font-weight: 400;
      }
    }

    .wf-unit-add {
      display: flex;
      gap: var(--wf-space-2);

      .wf-input { flex: 1; }
    }
  `,
})
export class UnitSetupPage {
  protected readonly onboarding = inject(OnboardingService);
  private readonly router = inject(Router);

  /** Per-category draft input values (not part of wizard state until added). */
  protected readonly drafts = signal<Partial<Record<string, string>>>({});

  protected selectedCategories() {
    const ids = this.onboarding.selectedCategories();
    return BUSINESS_CATEGORIES.filter((c) => ids.includes(c.id));
  }

  protected setDraft(categoryId: string, value: string): void {
    this.drafts.update((d) => ({ ...d, [categoryId]: value }));
  }

  protected addUnit(categoryId: BusinessCategory): void {
    const value = (this.drafts()[categoryId] ?? '').trim();
    if (!value) return;
    this.onboarding.addUnit(categoryId, value);
    this.setDraft(categoryId, '');
  }

  protected canContinue(): boolean {
    return this.onboarding.selectedCategories().every(
      (c) => this.onboarding.unitNames(c).length > 0,
    );
  }

  protected next(): void {
    this.onboarding.goToStep(3);
    void this.router.navigate(['/onboarding/modules']);
  }
}
