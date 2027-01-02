import { Component, computed, input } from '@angular/core';
import type { AbstractControl } from '@angular/forms';

const DEFAULT_MESSAGES: Record<string, string> = {
  required: 'This field is required',
  email: 'Enter a valid email address',
  minlength: 'Value is too short',
  min: 'Value is too low',
  max: 'Value is too high',
  pattern: 'Invalid format',
};

/**
 * Reusable form field wrapper: label, projected control, hint and
 * validation error message. Works with Reactive Forms controls.
 *
 * Usage:
 *   <wf-form-field label="Email" [control]="form.controls.email" [required]="true">
 *     <input class="wf-input" formControlName="email" />
 *   </wf-form-field>
 */
@Component({
  selector: 'wf-form-field',
  template: `
    <div class="wf-field" [class.wf-field--invalid]="showError()">
      <label class="wf-field__label" [attr.for]="inputId()">
        {{ label() }}
        @if (required()) {
          <span class="wf-field__req" aria-hidden="true">*</span>
        }
      </label>
      <ng-content />
      @if (showError() && errorMessage(); as msg) {
        <p class="wf-field__error" role="alert">{{ msg }}</p>
      } @else if (hint()) {
        <p class="wf-field__hint">{{ hint() }}</p>
      }
    </div>
  `,
  styles: `
    .wf-field { display: flex; flex-direction: column; gap: var(--wf-space-1); }
    .wf-field__label {
      font-size: var(--wf-text-sm);
      font-weight: 500;
      color: var(--wf-ink);
    }
    .wf-field__req { color: var(--wf-danger); margin-left: 2px; }
    .wf-field__hint {
      margin: 0;
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-faint);
    }
    .wf-field__error {
      margin: 0;
      font-size: var(--wf-text-xs);
      color: var(--wf-danger);
    }
    :host ::ng-deep .wf-input--invalid,
    :host-context(.wf-field--invalid) .wf-input {
      border-color: var(--wf-danger);
    }
  `,
})
export class FormFieldComponent {
  readonly label = input.required<string>();
  readonly control = input<AbstractControl | null>(null);
  readonly hint = input<string>();
  readonly required = input(false);
  readonly inputId = input<string>();
  readonly messages = input<Record<string, string>>({});

  readonly showError = computed(() => {
    const c = this.control();
    return !!c && c.invalid && (c.touched || c.dirty);
  });

  readonly errorMessage = computed(() => {
    const c = this.control();
    if (!c || !c.errors) return null;
    const custom = this.messages();
    const key = Object.keys(c.errors)[0];
    if (!key) return null;
    if (custom[key]) return custom[key];
    const base = DEFAULT_MESSAGES[key];
    if (base) {
      const err = c.errors[key];
      if (key === 'minlength' && typeof err?.requiredLength === 'number') {
        return `Must be at least ${err.requiredLength} characters`;
      }
      if (key === 'minlength') return base;
      return base;
    }
    return 'Invalid value';
  });
}
