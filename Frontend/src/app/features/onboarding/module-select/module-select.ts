import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { BUSINESS_CATEGORIES } from '../../../core/navigation/nav.config';
import { OnboardingService } from '../../../core/services/onboarding.service';
import { StepActionsComponent } from '../../../shared/components/step-actions/step-actions';

@Component({
  selector: 'wf-module-select',
  imports: [LucideDynamicIcon, StepActionsComponent],
  template: `
    <section class="wf-onboarding-page">
      <div class="wf-onboarding-card wf-card">
        <header>
          <p class="wf-badge wf-badge--sage" style="margin-bottom: var(--wf-space-3)">Step 4</p>
          <h1 class="wf-onboarding-title">Choose your modules</h1>
          <p class="wf-onboarding-sub">
            Every business includes shared CRM, finance and team tools. Toggle the specialised
            modules each business needs — you can change this anytime in Settings.
          </p>
        </header>

        <div class="wf-module-groups">
          @for (cat of selectedCategories(); track cat.id) {
            <section class="wf-module-group" [style.--cat-accent]="cat.accent" [style.--cat-soft]="cat.accentSoft">
              <header class="wf-module-group__head">
                <span class="wf-module-group__icon">
                  <svg [lucideIcon]="cat.icon" [size]="16" aria-hidden="true" />
                </span>
                <div>
                  <strong>{{ cat.label }}</strong>
                  <small>{{ onboarding.enabledModuleCount(cat.id) }} of {{ onboarding.modulesFor(cat.id).length }} enabled</small>
                </div>
                <button type="button" class="wf-linklike" (click)="toggleAll(cat.id, true)">All</button>
                <button type="button" class="wf-linklike" (click)="toggleAll(cat.id, false)">None</button>
              </header>

              <ul class="wf-module-list">
                @for (mod of onboarding.modulesFor(cat.id); track mod.id) {
                  <li>
                    <label class="wf-module-row" [class.wf-module-row--off]="!onboarding.isModuleEnabled(cat.id, mod.id)">
                      <span class="wf-module-row__icon">
                        <svg [lucideIcon]="mod.icon" [size]="16" aria-hidden="true" />
                      </span>
                      <span class="wf-module-row__text">
                        <strong>{{ mod.label }}</strong>
                      </span>
                      <input
                        type="checkbox"
                        class="wf-switch"
                        [checked]="onboarding.isModuleEnabled(cat.id, mod.id)"
                        (change)="onboarding.toggleModule(cat.id, mod.id)"
                        [attr.aria-label]="'Toggle ' + mod.label"
                      />
                    </label>
                  </li>
                }
              </ul>
            </section>
          }
        </div>

        <p class="wf-shared-note">
          <svg lucideIcon="users" [size]="14" aria-hidden="true" />
          Shared modules included for all businesses: Dashboard, Calendar, Customers, Leads,
          Projects, Bookings, Quotations, Contracts, Team, Tasks, Finance, Payments, Invoices,
          Expenses, Documents, Media, Reports and Settings.
        </p>

        <wf-step-actions
          backPath="/onboarding/units"
          [canContinue]="canContinue()"
          label="Continue"
          (proceed)="next()"
        />
      </div>
    </section>
  `,
  styles: `
    .wf-module-groups {
      display: flex;
      flex-direction: column;
      gap: var(--wf-space-4);
      margin-bottom: var(--wf-space-5);
    }

    .wf-module-group {
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-lg);
      overflow: hidden;
      background: var(--wf-surface);
    }

    .wf-module-group__head {
      display: flex;
      align-items: center;
      gap: var(--wf-space-3);
      padding: var(--wf-space-3) var(--wf-space-4);
      background: color-mix(in srgb, var(--cat-soft) 55%, var(--wf-surface));
      border-bottom: 1px solid var(--wf-line);

      strong { display: block; font-size: var(--wf-text-sm); }
      small { color: var(--wf-ink-muted); font-size: var(--wf-text-xs); }
    }

    .wf-module-group__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      border-radius: var(--wf-radius-sm);
      background: var(--cat-soft);
      color: var(--cat-accent);
    }

    .wf-linklike {
      margin-left: auto;
      border: none;
      background: none;
      padding: 0;
      color: var(--wf-sage-strong);
      font-size: var(--wf-text-xs);
      font-weight: 600;
      cursor: pointer;

      & + & { margin-left: 0; }
      &:hover { text-decoration: underline; }
    }

    .wf-module-list {
      list-style: none;
      margin: 0;
      padding: var(--wf-space-2);
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 2px;
    }

    .wf-module-row {
      display: flex;
      align-items: center;
      gap: var(--wf-space-3);
      padding: var(--wf-space-2) var(--wf-space-3);
      border-radius: var(--wf-radius-md);
      cursor: pointer;
      transition: background 0.12s ease;

      &:hover { background: var(--wf-ivory-deep); }
    }

    .wf-module-row--off .wf-module-row__text strong {
      color: var(--wf-ink-faint);
      text-decoration: line-through;
      text-decoration-color: var(--wf-line-strong);
    }

    .wf-module-row__icon {
      color: var(--wf-ink-faint);
      display: inline-flex;
    }

    .wf-module-row__text { flex: 1; }
    .wf-module-row__text strong { font-size: var(--wf-text-sm); font-weight: 500; }

    .wf-switch {
      appearance: none;
      width: 36px;
      height: 20px;
      border-radius: var(--wf-radius-full);
      background: var(--wf-line-strong);
      position: relative;
      cursor: pointer;
      transition: background 0.15s ease;
      flex-shrink: 0;

      &::after {
        content: '';
        position: absolute;
        top: 2px;
        left: 2px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #fff;
        box-shadow: var(--wf-shadow-sm);
        transition: transform 0.15s ease;
      }

      &:checked {
        background: var(--cat-accent, var(--wf-sage));

        &::after { transform: translateX(16px); }
      }

      &:focus-visible {
        outline: 2px solid var(--wf-sage);
        outline-offset: 2px;
      }
    }

    .wf-shared-note {
      display: flex;
      align-items: flex-start;
      gap: var(--wf-space-2);
      margin: 0;
      padding: var(--wf-space-3) var(--wf-space-4);
      border-radius: var(--wf-radius-md);
      background: var(--wf-sage-tint);
      color: var(--wf-ink-muted);
      font-size: var(--wf-text-xs);
      line-height: 1.6;

      svg { color: var(--wf-sage-strong); flex-shrink: 0; margin-top: 1px; }
    }
  `,
})
export class ModuleSelectPage {
  protected readonly onboarding = inject(OnboardingService);
  protected readonly categories = BUSINESS_CATEGORIES;
  private readonly router = inject(Router);

  protected selectedCategories() {
    const ids = this.onboarding.selectedCategories();
    return BUSINESS_CATEGORIES.filter((c) => ids.includes(c.id));
  }

  protected canContinue(): boolean {
    return this.onboarding.selectedCategories().every(
      (c) => this.onboarding.enabledModuleCount(c) > 0,
    );
  }

  /** Enable/disable every module of a category. */
  protected toggleAll(categoryId: (typeof BUSINESS_CATEGORIES)[number]['id'], enable: boolean): void {
    const modules = this.onboarding.modulesFor(categoryId);
    const target = enable ? modules.map((m) => m.id) : [];
    this.onboarding.enabledModules.update((m) => ({ ...m, [categoryId]: target }));
  }

  protected next(): void {
    this.onboarding.goToStep(4);
    void this.router.navigate(['/onboarding/team']);
  }
}
