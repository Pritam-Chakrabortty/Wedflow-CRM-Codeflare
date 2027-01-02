import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../../core/services/auth.service';
import { AuthLayoutComponent } from '../../../shared/components/auth-layout/auth-layout';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';

@Component({
  selector: 'wf-forgot-password',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, AuthLayoutComponent, FormFieldComponent],
  template: `
    <wf-auth-layout>
      @if (sent()) {
        <div class="wf-success-panel">
          <span class="wf-success-panel__icon" aria-hidden="true">
            <svg lucideIcon="mail-check" [size]="28" />
          </span>
          <h1 class="wf-auth-heading">Check your inbox</h1>
          <p class="wf-auth-sub">
            We sent a 6-digit reset code to <strong>{{ emailSentTo() }}</strong>.
            It expires in 10 minutes.
          </p>
          <a class="wf-btn wf-btn--primary" style="justify-content:center; padding: var(--wf-space-3)" [routerLink]="['/auth/verify']" [queryParams]="{ purpose: 'reset' }">
            Enter reset code
          </a>
          <button type="button" class="wf-btn" style="justify-content:center; margin-top: var(--wf-space-2)" (click)="reset()">
            Use a different email
          </button>
        </div>
      } @else {
        <h1 class="wf-auth-heading">Reset your password</h1>
        <p class="wf-auth-sub">Enter your account email and we'll send you a verification code.</p>

        @if (error()) {
          <div class="wf-alert wf-alert--error" role="alert">{{ error() }}</div>
        }

        <form class="wf-auth-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <wf-form-field label="Email address" [control]="form.controls.email" [required]="true" inputId="fp-email">
            <input id="fp-email" class="wf-input" type="email" formControlName="email" placeholder="you@studio.com" autocomplete="email" />
          </wf-form-field>

          <button type="submit" class="wf-btn wf-btn--primary" style="justify-content:center; padding: var(--wf-space-3); font-size: var(--wf-text-base)" [disabled]="loading()">
            @if (loading()) {
              <svg lucideIcon="loader-circle" [size]="16" class="wf-spin" aria-hidden="true" />
              Sending code…
            } @else {
              Send reset code
            }
          </button>
        </form>
      }

      <p class="wf-auth-footer">
        Remembered it? <a routerLink="/auth/login">Back to sign in</a>
      </p>
    </wf-auth-layout>
  `,
  styles: `
    .wf-spin { animation: wf-spin 0.9s linear infinite; }
    @keyframes wf-spin { to { transform: rotate(360deg); } }
    button[disabled] { opacity: 0.65; cursor: not-allowed; }

    .wf-success-panel {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--wf-space-2);
    }
    .wf-success-panel__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: var(--wf-success-soft);
      color: var(--wf-success);
      margin-bottom: var(--wf-space-2);
    }
  `,
})
export class ForgotPasswordPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected readonly sent = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly emailSentTo = signal('');

  protected async submit(): Promise<void> {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    try {
      const email = this.form.controls.email.value;
      await this.auth.requestOtp(email, 'reset');
      this.emailSentTo.set(email);
      this.sent.set(true);
    } catch {
      this.error.set('Could not send the code. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }

  protected reset(): void {
    this.sent.set(false);
    this.form.reset();
  }
}
