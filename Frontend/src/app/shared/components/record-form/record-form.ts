import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, type ValidatorFn } from '@angular/forms';
import type { FieldDef } from '../../../core/config/workspace-meta';
import { FormFieldComponent } from '../form-field/form-field';

type ControlBag = Record<string, [unknown, ValidatorFn[]]>;

/**
 * Dynamic form generated from FieldDef[]. Used by workspace module
 * pages for create/edit modals. Exposes submit() + valid for parents.
 */
@Component({
  selector: 'wf-record-form',
  imports: [ReactiveFormsModule, FormFieldComponent],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" class="wf-record-form">
      @for (field of fields(); track field.key) {
        <wf-form-field
          [label]="field.label"
          [control]="control(field.key)"
          [required]="!!field.required"
          [hint]="field.type === 'checkbox' ? undefined : field.placeholder"
        >
          @switch (field.type) {
            @case ('select') {
              <select class="wf-input wf-select" [formControlName]="field.key">
                @for (opt of field.options ?? []; track opt.value) {
                  <option [value]="opt.value">{{ opt.label }}</option>
                }
              </select>
            }
            @case ('textarea') {
              <textarea class="wf-input" rows="2" [formControlName]="field.key" [placeholder]="field.placeholder"></textarea>
            }
            @case ('checkbox') {
              <label class="wf-check">
                <input type="checkbox" [formControlName]="field.key" />
                <span>{{ field.placeholder ?? 'Enabled' }}</span>
              </label>
            }
            @case ('number') {
              <input class="wf-input" type="number" [formControlName]="field.key" [placeholder]="field.placeholder" />
            }
            @case ('date') {
              <input class="wf-input" type="date" [formControlName]="field.key" />
            }
            @default {
              <input class="wf-input" type="text" [formControlName]="field.key" [placeholder]="field.placeholder" />
            }
          }
        </wf-form-field>
      }
    </form>
  `,
  styles: `
    .wf-record-form {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--wf-space-4);
    }
    .wf-check { display: flex; align-items: center; gap: var(--wf-space-2); font-size: var(--wf-text-sm); }
    @media (max-width: 640px) { .wf-record-form { grid-template-columns: 1fr; } }
  `,
})
export class RecordFormComponent {
  readonly fields = input.required<FieldDef[]>();
  readonly initial = input<Record<string, unknown> | null>(null);
  readonly saving = input(false);

  readonly submitForm = output<Record<string, unknown>>();

  private readonly fb = inject(FormBuilder);
  protected form: FormGroup = this.fb.group({});
  private readonly built = signal(false);

  constructor() {
    effect(() => {
      const fields = this.fields();
      const initial = this.initial();
      const group: ControlBag = {};
      for (const field of fields) {
        const validators = field.required ? [Validators.required] : [];
        let value: unknown = initial?.[field.key];
        switch (field.type) {
          case 'number':
            value = value != null && value !== '' ? Number(value) : null;
            break;
          case 'checkbox':
            value = !!value;
            break;
          case 'select':
            value = value ?? field.options?.[0]?.value ?? '';
            break;
          default:
            value = value ?? '';
            break;
        }
        group[field.key] = [value, validators];
      }
      this.form = this.fb.group(group);
      this.built.set(true);
    });
  }

  get valid(): boolean {
    return this.built() && this.form.valid;
  }

  protected control(key: string) {
    return this.form.get(key);
  }

  /** Called by parent footer button or Enter key. */
  submit(): void {
    if (!this.valid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue() as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const field of this.fields()) {
      const v = raw[field.key];
      out[field.key] = field.type === 'number' && v !== null && v !== '' ? Number(v) : v;
    }
    this.submitForm.emit(out);
  }
}
