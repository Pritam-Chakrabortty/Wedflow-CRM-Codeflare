import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../../core/services/auth.service';
import { AuthLayoutComponent } from '../../../shared/components/auth-layout/auth-layout';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';

@Component({
  selector: 'wf-login',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, AuthLayoutComponent, FormFieldComponent],
  template: `
    <wf-auth-layout>
      <h1 class="wf-auth-heading">Welcome back</h1>
      <p class="wf-auth-sub">Sign in to your WedFlow workspace.</p>

      @if (error()) {
        <div class="wf-alert wf-alert--error" role="alert">{{ error() }}</div>
      }

      <form class="wf-auth-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <wf-form-field label="Email address" [control]="form.controls.email" [required]="true" inputId="login-email">
          <input
            id="login-email"
            class="wf-input"
            type="email"
            formControlName="email"
            placeholder="you@studio.com"
            autocomplete="email"
          />
        </wf-form-field>

        <wf-form-field label="Password" [control]="form.controls.password" [required]="true" inputId="login-password">
          <div class="wf-password-wrap">
            <input
              id="login-password"
              class="wf-input"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="password"
              placeholder="Your password"
              autocomplete="current-password"
            />
            <button type="button" (click)="showPassword.set(!showPassword())" [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'">
              <svg lucideIcon="{{ showPassword() ? 'eye-off' : 'eye' }}" [size]="16" aria-hidden="true" />
            </button>
          </div>
        </wf-form-field>

        <div class="wf-auth-row">
          <label class="wf-checkbox">
            <input type="checkbox" formControlName="remember" />
            Remember me
          </label>
          <a routerLink="/auth/forgot-password">Forgot password?</a>
        </div>

        <button type="submit" class="wf-btn wf-btn--primary" style="justify-content:center; padding: var(--wf-space-3); font-size: var(--wf-text-base)" [disabled]="loading()">
          @if (loading()) {
            <svg lucideIcon="loader-circle" [size]="16" class="wf-spin" aria-hidden="true" />
            Signing in…
          } @else {
            Sign in
          }
        </button>
      </form>

      <p class="wf-auth-footer">
        New to WedFlow? <a routerLink="/auth/register">Create an account</a>
      </p>
    </wf-auth-layout>
  `,
  styles: `
    .wf-spin { animation: wf-spin 0.9s linear infinite; }
    @keyframes wf-spin { to { transform: rotate(360deg); } }
    button[disabled] { opacity: 0.65; cursor: not-allowed; }
  `,
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    remember: [false],
  });

  protected async submit(): Promise<void> {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.login(email, password);
      await this.router.navigate(['/dashboard']);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Sign-in failed. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }
}
