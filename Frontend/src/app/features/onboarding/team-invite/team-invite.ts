import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TEAM_ROLES, type TeamRole } from '../../../core/models/auth.models';
import { OnboardingService } from '../../../core/services/onboarding.service';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';
import { StepActionsComponent } from '../../../shared/components/step-actions/step-actions';

@Component({
  selector: 'wf-team-invite',
  imports: [ReactiveFormsModule, LucideDynamicIcon, FormFieldComponent, StepActionsComponent],
  template: `
    <section class="wf-onboarding-page">
      <div class="wf-onboarding-card wf-card">
        <header>
          <p class="wf-badge wf-badge--sage" style="margin-bottom: var(--wf-space-3)">Step 5</p>
          <h1 class="wf-onboarding-title">Invite your team</h1>
          <p class="wf-onboarding-sub">
            Add the people who'll work with you — planners, shooters, coordinators, finance.
            You can always invite more later. This step is optional.
          </p>
        </header>

        <form class="wf-invite-form" [formGroup]="form" (ngSubmit)="add()" novalidate>
          <div class="wf-invite-grid">
            <wf-form-field label="Name" [control]="form.controls.name" inputId="inv-name">
              <input id="inv-name" class="wf-input" type="text" formControlName="name" placeholder="Optional" />
            </wf-form-field>
            <wf-form-field label="Email" [control]="form.controls.email" [required]="true" inputId="inv-email">
              <input id="inv-email" class="wf-input" type="email" formControlName="email" placeholder="teammate@studio.com" />
            </wf-form-field>
            <wf-form-field label="Role" [control]="form.controls.role" [required]="true" inputId="inv-role">
              <select id="inv-role" class="wf-input" formControlName="role">
                @for (role of roles; track role.id) {
                  <option [value]="role.id">{{ role.label }}</option>
                }
              </select>
            </wf-form-field>
            <div class="wf-invite-grid__action">
              <button type="submit" class="wf-btn wf-btn--primary" [disabled]="form.invalid">
                <svg lucideIcon="user-plus" [size]="15" aria-hidden="true" />
                Add
              </button>
            </div>
          </div>
        </form>

        @if (form.controls.email.touched && form.controls.email.invalid) {
          <p class="wf-field-error-inline" role="alert">Enter a valid email address.</p>
        }
        @if (duplicateError()) {
          <p class="wf-field-error-inline" role="alert">That email is already invited.</p>
        }

        @if (onboarding.teamInvites().length > 0) {
          <ul class="wf-invite-list" aria-label="Pending invitations">
            @for (invite of onboarding.teamInvites(); track invite.id) {
              <li class="wf-invite-row">
                <span class="wf-invite-row__avatar" aria-hidden="true">
                  {{ (invite.name || invite.email).charAt(0).toUpperCase() }}
                </span>
                <div class="wf-invite-row__info">
                  <strong>{{ invite.name || invite.email }}</strong>
                  <small>{{ invite.email }} · {{ roleLabel(invite.role) }}</small>
                </div>
                <span class="wf-badge wf-badge--neutral">Pending</span>
                <button
                  type="button"
                  class="wf-icon-btn-sm"
                  (click)="onboarding.removeInvite(invite.id)"
                  [attr.aria-label]="'Remove invitation for ' + invite.email"
                >
                  <svg lucideIcon="x" [size]="14" aria-hidden="true" />
                </button>
              </li>
            }
          </ul>
        } @else {
          <div class="wf-invite-empty">
            <svg lucideIcon="send" [size]="20" aria-hidden="true" />
            <p>No invitations yet — you can skip this step and invite later.</p>
          </div>
        }

        <wf-step-actions
          backPath="/onboarding/modules"
          [canContinue]="true"
          label="Finish setup"
          (proceed)="next()"
        />
      </div>
    </section>
  `,
  styles: `
    .wf-invite-form { margin-bottom: var(--wf-space-4); }

    .wf-invite-grid {
      display: grid;
      grid-template-columns: 1fr 1.4fr 1fr auto;
      gap: var(--wf-space-3);
      align-items: end;
    }

    .wf-invite-grid__action .wf-btn {
      height: 42px;
      white-space: nowrap;
    }

    .wf-field-error-inline {
      margin: -8px 0 var(--wf-space-3);
      font-size: var(--wf-text-xs);
      color: var(--wf-danger);
    }

    .wf-invite-list {
      list-style: none;
      margin: 0 0 var(--wf-space-2);
      padding: 0;
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-lg);
      overflow: hidden;
    }

    .wf-invite-row {
      display: flex;
      align-items: center;
      gap: var(--wf-space-3);
      padding: var(--wf-space-3) var(--wf-space-4);
      border-bottom: 1px solid var(--wf-line);
      background: var(--wf-surface);

      &:last-child { border-bottom: none; }
    }

    .wf-invite-row__avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: var(--wf-champagne-soft);
      color: #8a6d3b;
      font-size: var(--wf-text-xs);
      font-weight: 700;
      flex-shrink: 0;
    }

    .wf-invite-row__info { flex: 1; min-width: 0; }
    .wf-invite-row__info strong { display: block; font-size: var(--wf-text-sm); }
    .wf-invite-row__info small { color: var(--wf-ink-muted); font-size: var(--wf-text-xs); }

    .wf-icon-btn-sm {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border: none;
      border-radius: var(--wf-radius-sm);
      background: transparent;
      color: var(--wf-ink-faint);
      cursor: pointer;

      &:hover { background: var(--wf-danger-soft); color: var(--wf-danger); }
    }

    .wf-invite-empty {
      display: flex;
      align-items: center;
      gap: var(--wf-space-3);
      padding: var(--wf-space-5);
      border: 1.5px dashed var(--wf-line-strong);
      border-radius: var(--wf-radius-lg);
      color: var(--wf-ink-muted);
      font-size: var(--wf-text-sm);

      svg { color: var(--wf-ink-faint); flex-shrink: 0; }
      p { margin: 0; }
    }

    @media (max-width: 720px) {
      .wf-invite-grid { grid-template-columns: 1fr; }
    }
  `,
})
export class TeamInvitePage {
  private readonly fb = inject(FormBuilder);
  protected readonly onboarding = inject(OnboardingService);
  private readonly router = inject(Router);

  protected readonly roles = TEAM_ROLES;
  protected readonly duplicateError = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    role: ['coordinator' as TeamRole, Validators.required],
  });

  protected roleLabel(role: TeamRole): string {
    return TEAM_ROLES.find((r) => r.id === role)?.label ?? role;
  }

  protected add(): void {
    this.duplicateError.set(false);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email, role } = this.form.getRawValue();
    const added = this.onboarding.addInvite(email, name || undefined, role);
    if (!added) {
      this.duplicateError.set(true);
      return;
    }
    this.form.controls.name.setValue('');
    this.form.controls.email.setValue('');
    this.form.controls.email.markAsUntouched();
  }

  protected next(): void {
    this.onboarding.goToStep(5);
    void this.router.navigate(['/onboarding/complete']);
  }
}
