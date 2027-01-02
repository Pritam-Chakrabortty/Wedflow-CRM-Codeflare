import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { OnboardingService } from '../../../core/services/onboarding.service';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';
import { StepActionsComponent } from '../../../shared/components/step-actions/step-actions';

@Component({
  selector: 'wf-org-setup',
  imports: [ReactiveFormsModule, FormFieldComponent, StepActionsComponent],
  template: `
    <section class="wf-onboarding-page">
      <div class="wf-onboarding-card wf-card">
        <header>
          <p class="wf-badge wf-badge--sage" style="margin-bottom: var(--wf-space-3)">Step 1</p>
          <h1 class="wf-onboarding-title">Name your organisation</h1>
          <p class="wf-onboarding-sub">
            This is the umbrella account for all your business units. You can change it later in Settings.
          </p>
        </header>

        <form class="wf-auth-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <wf-form-field
            label="Organisation name"
            [control]="form.controls.name"
            [required]="true"
            inputId="org-name"
            hint="e.g. Amara & Co. Events"
          >
            <input
              id="org-name"
              class="wf-input"
              type="text"
              formControlName="name"
              placeholder="Your company or studio name"
              autocomplete="organization"
            />
          </wf-form-field>

          <wf-form-field
            label="Primary contact email"
            [control]="form.controls.email"
            [required]="true"
            inputId="org-email"
            hint="Used for invoices and client communication"
          >
            <input
              id="org-email"
              class="wf-input"
              type="email"
              formControlName="email"
              placeholder="hello@yourbusiness.com"
              autocomplete="email"
            />
          </wf-form-field>

          <wf-form-field
            label="Country / region"
            [control]="form.controls.region"
            [required]="true"
            inputId="org-region"
          >
            <select id="org-region" class="wf-input" formControlName="region">
              <option value="" disabled>Select a region</option>
              @for (r of regions; track r) {
                <option [value]="r">{{ r }}</option>
              }
            </select>
          </wf-form-field>
        </form>

        <wf-step-actions
          [canContinue]="form.valid"
          label="Continue"
          (proceed)="submit()"
        />
      </div>
    </section>
  `,
})
export class OrgSetupPage {
  private readonly fb = inject(FormBuilder);
  private readonly onboarding = inject(OnboardingService);
  private readonly router = inject(Router);

  protected readonly regions = [
    'United Arab Emirates',
    'United Kingdom',
    'United States',
    'India',
    'Singapore',
    'Australia',
    'Canada',
    'Other',
  ];

  protected readonly form = this.fb.nonNullable.group({
    name: [this.onboarding.organizationName() || '', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    region: ['', Validators.required],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.onboarding.organizationName.set(this.form.controls.name.value.trim());
    this.onboarding.goToStep(1);
    void this.router.navigate(['/onboarding/categories']);
  }
}
