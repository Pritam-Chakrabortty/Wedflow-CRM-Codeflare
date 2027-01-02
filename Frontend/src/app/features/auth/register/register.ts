import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../../core/services/auth.service';
import { AuthLayoutComponent } from '../../../shared/components/auth-layout/auth-layout';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';

function passwordsMatch(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const password = control.parent?.get('password')?.value;
    return password && control.value && password !== control.value ? { mismatch: true } : null;
  };
}

@Component({
  selector: 'wf-register',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, AuthLayoutComponent, FormFieldComponent],
  template: `
    <wf-auth-layout>
      <h1 class="wf-auth-heading">Create your account</h1>
      <p class="wf-auth-sub">Start your WedFlow organisation in minutes.</p>

      @if (error()) {
        <div class="wf-alert wf-alert--error" role="alert">{{ error() }}</div>
      }

      <form class="wf-auth-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <wf-form-field label="Full name" [control]="form.controls.name" [required]="true" inputId="reg-name">
          <input id="reg-name" class="wf-input" type="text" formControlName="name" placeholder="Amara Okafor" autocomplete="name" />
        </wf-form-field>

        <wf-form-field label="Work email" [control]="form.controls.email" [required]="true" inputId="reg-email">
          <input id="reg-email" class="wf-input" type="email" formControlName="email" placeholder="you@studio.com" autocomplete="email" />
        </wf-form-field>

        <wf-form-field
          label="Password"
          [control]="form.controls.password"
          [required]="true"
          inputId="reg-password"
          hint="At least 8 characters"
        >
          <div class="wf-password-wrap">
            <input
              id="reg-password"
              class="wf-input"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="password"
              placeholder="Create a password"
              autocomplete="new-password"
            />
            <button type="button" (click)="showPassword.set(!showPassword())" [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'">
              <svg lucideIcon="{{ showPassword() ? 'eye-off' : 'eye' }}" [size]="16" aria-hidden="true" />
            </button>
          </div>
        </wf-form-field>

        <wf-form-field
          label="Confirm password"
          [control]="form.controls.confirmPassword"
          [required]="true"
          inputId="reg-confirm"
          [messages]="{ mismatch: 'Passwords do not match' }"
        >
          <input
            id="reg-confirm"
            class="wf-input"
            [type]="showPassword() ? 'text' : 'password'"
            formControlName="confirmPassword"
            placeholder="Repeat your password"
            autocomplete="new-password"
          />
        </wf-form-field>

        <label class="wf-checkbox" style="align-items:flex-start">
          <input type="checkbox" formControlName="terms" style="margin-top:3px" />
          <span>
            I agree to the WedFlow
            <a routerLink="/auth/login">Terms of Service</a> and
            <a routerLink="/auth/login">Privacy Policy</a>.
          </span>
        </label>

        <button type="submit" class="wf-btn wf-btn--primary" style="justify-content:center; padding: var(--wf-space-3); font-size: var(--wf-text-base)" [disabled]="loading()">
          @if (loading()) {
            <svg lucideIcon="loader-circle" [size]="16" class="wf-spin" aria-hidden="true" />
            Creating account…
          } @else {
            Create account
          }
        </button>
      </form>

      <p class="wf-auth-footer">
        Already have an account? <a routerLink="/auth/login">Sign in</a>
      </p>
    </wf-auth-layout>
  `,
  styles: `
    .wf-spin { animation: wf-spin 0.9s linear infinite; }
    @keyframes wf-spin { to { transform: rotate(360deg); } }
    button[disabled] { opacity: 0.65; cursor: not-allowed; }
  `,
})
export class RegisterPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required, passwordsMatch()]],
      terms: [false, Validators.requiredTrue],
    },
  );

  protected async submit(): Promise<void> {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    try {
      const { name, email, password } = this.form.getRawValue();
      await this.auth.register(name, email, password);
      await this.router.navigate(['/auth/verify'], { queryParams: { purpose: 'verify' } });
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Registration failed. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }
}
