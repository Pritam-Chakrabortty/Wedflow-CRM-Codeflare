import { Component, ElementRef, QueryList, ViewChildren, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../../core/services/auth.service';
import { AuthLayoutComponent } from '../../../shared/components/auth-layout/auth-layout';

/**
 * Email OTP verification — used for registration verification
 * and password reset (?purpose=reset).
 */
@Component({
  selector: 'wf-verify-email',
  imports: [RouterLink, LucideDynamicIcon, AuthLayoutComponent],
  template: `
    <wf-auth-layout>
      @if (resetDone()) {
        <div class="wf-success-panel">
          <span class="wf-success-panel__icon" aria-hidden="true">
            <svg lucideIcon="shield-check" [size]="28" />
          </span>
          <h1 class="wf-auth-heading">Password updated</h1>
          <p class="wf-auth-sub">Your password has been reset. Sign in with your new password.</p>
          <a class="wf-btn wf-btn--primary" style="justify-content:center; padding: var(--wf-space-3)" routerLink="/auth/login">
            Sign in
          </a>
        </div>
      } @else {
        <h1 class="wf-auth-heading">{{ isReset() ? 'Enter reset code' : 'Verify your email' }}</h1>
        <p class="wf-auth-sub">
          {{ isReset() ? 'Enter the 6-digit code we sent to reset your password.' : 'Enter the 6-digit code we sent to verify your email address.' }}
          @if (email()) {
            <br /><strong>{{ email() }}</strong>
          }
        </p>

        @if (isReset()) {
          <div class="wf-alert wf-alert--info" style="margin-bottom: var(--wf-space-4)">
            Demo mode: use code <strong>{{ demoOtp }}</strong>
          </div>
        }

        @if (error()) {
          <div class="wf-alert wf-alert--error" role="alert">{{ error() }}</div>
        }

        <form (ngSubmit)="submit()" novalidate>
          <div class="wf-otp-row" role="group" aria-label="6-digit verification code">
            @for (digit of digits(); track $index) {
              <input
                #otpInput
                class="wf-otp-input"
                [class.wf-otp-input--filled]="digit !== ''"
                type="text"
                inputmode="numeric"
                maxlength="1"
                [value]="digit"
                [attr.aria-label]="'Digit ' + ($index + 1)"
                (input)="onInput($index, $event)"
                (keydown)="onKeydown($index, $event)"
                (paste)="onPaste($event)"
                autocomplete="one-time-code"
              />
            }
          </div>

          <button
            type="submit"
            class="wf-btn wf-btn--primary"
            style="justify-content:center; width:100%; padding: var(--wf-space-3); margin-top: var(--wf-space-5); font-size: var(--wf-text-base)"
            [disabled]="loading() || code().length < 6"
          >
            @if (loading()) {
              <svg lucideIcon="loader-circle" [size]="16" class="wf-spin" aria-hidden="true" />
              Verifying…
            } @else {
              {{ isReset() ? 'Reset password' : 'Verify email' }}
            }
          </button>
        </form>

        <p class="wf-auth-footer" style="border:none; margin-top: var(--wf-space-4); padding-top: 0">
          Didn't get the code?
          <button type="button" class="wf-linklike" (click)="resend()" [disabled]="resendCooldown() > 0">
            {{ resendCooldown() > 0 ? 'Resend in ' + resendCooldown() + 's' : 'Resend code' }}
          </button>
        </p>
      }
    </wf-auth-layout>
  `,
  styles: `
    .wf-spin { animation: wf-spin 0.9s linear infinite; }
    @keyframes wf-spin { to { transform: rotate(360deg); } }
    button[disabled] { opacity: 0.65; cursor: not-allowed; }

    .wf-linklike {
      border: none;
      background: none;
      padding: 0;
      color: var(--wf-sage-strong);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
      text-decoration: underline;
    }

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
export class VerifyEmailPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Query param: 'verify' (registration) or 'reset' (password reset). */
  readonly purpose = input<'verify' | 'reset'>('verify');

  @ViewChildren('otpInput') private otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  protected readonly digits = signal<string[]>(Array(6).fill(''));
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly resendCooldown = signal(0);
  protected readonly resetDone = signal(false);

  protected readonly isReset = () => this.purpose() === 'reset';
  protected readonly email = () => this.auth.pendingEmailForOtp();
  protected readonly demoOtp = this.auth.demoOtp;
  protected readonly code = () => this.digits().join('');

  protected onInput(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '').slice(-1);
    this.setDigit(index, value);
    if (value && index < 5) {
      this.otpInputs.get(index + 1)?.nativeElement.focus();
    }
  }

  protected onKeydown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !this.digits()[index] && index > 0) {
      this.setDigit(index - 1, '');
      this.otpInputs.get(index - 1)?.nativeElement.focus();
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      this.otpInputs.get(index - 1)?.nativeElement.focus();
    }
    if (event.key === 'ArrowRight' && index < 5) {
      this.otpInputs.get(index + 1)?.nativeElement.focus();
    }
  }

  protected onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const text = event.clipboardData?.getData('text').replace(/\D/g, '').slice(0, 6) ?? '';
    if (!text) return;
    const next = Array(6).fill('');
    for (let i = 0; i < text.length; i++) next[i] = text[i];
    this.digits.set(next);
    const focusIndex = Math.min(text.length, 5);
    setTimeout(() => this.otpInputs.get(focusIndex)?.nativeElement.focus());
  }

  private setDigit(index: number, value: string): void {
    const next = [...this.digits()];
    next[index] = value;
    this.digits.set(next);
  }

  protected async submit(): Promise<void> {
    this.error.set(null);
    const code = this.code();
    if (code.length < 6) return;
    this.loading.set(true);
    try {
      if (this.isReset()) {
        if (code !== this.auth.demoOtp) throw new Error('That code is incorrect. Try again.');
        this.resetDone.set(true);
      } else {
        await this.auth.verifyOtp(code);
        await this.router.navigate(['/onboarding/org-setup']);
      }
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Verification failed.');
      this.digits.set(Array(6).fill(''));
      setTimeout(() => this.otpInputs.first?.nativeElement.focus());
    } finally {
      this.loading.set(false);
    }
  }

  protected resend(): void {
    if (this.resendCooldown() > 0) return;
    this.resendCooldown.set(30);
    const timer = setInterval(() => {
      this.resendCooldown.update((v) => {
        if (v <= 1) {
          clearInterval(timer);
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    this.digits.set(Array(6).fill(''));
    this.error.set(null);
  }
}
