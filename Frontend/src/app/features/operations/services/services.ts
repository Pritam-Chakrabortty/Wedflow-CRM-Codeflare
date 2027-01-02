import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import { BUSINESS_CATEGORIES } from '../../../core/navigation/nav.config';
import type { ServicePackage } from '../../../core/models/crm.models';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';

const UNITS = ['flat', 'per-hour', 'per-guest'] as const;

@Component({
  selector: 'wf-services',
  imports: [ReactiveFormsModule, CurrencyPipe, LucideDynamicIcon, ModalComponent, FormFieldComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Services &amp; Packages</h1>
          <p class="wf-page-sub">{{ activeCount() }} active packages across {{ categories.length }} categories</p>
        </div>
        <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
          <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New service
        </button>
      </header>

      <div class="wf-filterbar">
        <input class="wf-input" placeholder="Search services…" [value]="query()" (input)="query.set($any($event.target).value)" aria-label="Search services" />
        <select class="wf-input wf-select" [value]="catFilter()" (change)="catFilter.set($any($event.target).value)">
          <option value="">All categories</option>
          @for (c of categories; track c.id) { <option [value]="c.id">{{ c.label }}</option> }
        </select>
      </div>

      <div class="wf-svc-grid">
        @for (s of filtered(); track s.id) {
          <article class="wf-card wf-svc" [class.wf-svc--inactive]="!s.active">
            <div class="wf-svc__head">
              <div>
                <h3>{{ s.name }}</h3>
                <span class="wf-badge wf-badge--neutral">{{ categoryLabel(s.category) }}</span>
                @if (s.popular) { <span class="wf-badge wf-badge--champagne">popular</span> }
              </div>
              <div class="wf-svc__price">
                <strong>{{ s.price | currency:'AED':'symbol':'0' }}</strong>
                <span>/ {{ s.unit }}</span>
              </div>
            </div>
            <p class="wf-svc__desc">{{ s.description }}</p>
            <div class="wf-svc__foot">
              <span class="wf-badge" [class]="'wf-badge ' + (s.active ? 'wf-badge--success' : 'wf-badge--neutral')">
                {{ s.active ? 'Active' : 'Inactive' }}
              </span>
              <div class="wf-svc__actions">
                <button type="button" class="wf-btn wf-btn--sm" (click)="openEdit(s)">Edit</button>
                <button type="button" class="wf-btn wf-btn--sm wf-btn--danger-ghost" (click)="remove(s)">Delete</button>
              </div>
            </div>
          </article>
        } @empty {
          <div class="wf-card wf-svc-empty"><p>No services match your filters.</p></div>
        }
      </div>

      <wf-modal [open]="modalOpen()" [title]="editing() ? 'Edit service' : 'New service'" (closed)="modalOpen.set(false)">
        <form [formGroup]="form" (ngSubmit)="submit()" class="wf-form-grid">
          <wf-form-field label="Name" [control]="form.controls.name" [required]="true">
            <input class="wf-input" formControlName="name" />
          </wf-form-field>
          <wf-form-field label="Category" [control]="form.controls.category" [required]="true">
            <select class="wf-input wf-select" formControlName="category">
              @for (c of categories; track c.id) { <option [value]="c.id">{{ c.label }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Description" [control]="form.controls.description">
            <textarea class="wf-input" rows="2" formControlName="description"></textarea>
          </wf-form-field>
          <wf-form-field label="Price (AED)" [control]="form.controls.price" [required]="true">
            <input class="wf-input" type="number" min="0" formControlName="price" />
          </wf-form-field>
          <wf-form-field label="Pricing unit" [control]="form.controls.unit" [required]="true">
            <select class="wf-input wf-select" formControlName="unit">
              @for (u of units; track u) { <option [value]="u">{{ u }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Duration (hours)" [control]="form.controls.durationHours">
            <input class="wf-input" type="number" min="0" formControlName="durationHours" placeholder="Optional" />
          </wf-form-field>
          <label class="wf-check"><input type="checkbox" formControlName="popular" /> Mark as popular</label>
          <label class="wf-check"><input type="checkbox" formControlName="active" /> Active</label>
          <div modal-footer>
            <button type="button" class="wf-btn" (click)="modalOpen.set(false)">Cancel</button>
            <button type="submit" class="wf-btn wf-btn--primary" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving…' : (editing() ? 'Save changes' : 'Create service') }}
            </button>
          </div>
        </form>
      </wf-modal>
    </div>
  `,
  styles: `
    .wf-filterbar { display: flex; gap: var(--wf-space-3); margin-bottom: var(--wf-space-5); flex-wrap: wrap;
      .wf-input { max-width: 280px; }
      .wf-select { cursor: pointer; width: auto; min-width: 180px; }
    }

    .wf-svc-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: var(--wf-space-4);
    }

    .wf-svc { display: flex; flex-direction: column; transition: box-shadow 0.15s ease;
      &:hover { box-shadow: var(--wf-shadow-md); }
      &--inactive { opacity: 0.65; }
    }

    .wf-svc__head {
      display: flex; justify-content: space-between; align-items: flex-start; gap: var(--wf-space-3);
      margin-bottom: var(--wf-space-3);
      h3 { margin: 0 0 var(--wf-space-2); font-size: var(--wf-text-md); }
    }

    .wf-svc__price { text-align: right; white-space: nowrap;
      strong { font-size: var(--wf-text-lg); color: var(--wf-sage-deep); }
      span { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); }
    }

    .wf-svc__desc { font-size: var(--wf-text-sm); color: var(--wf-ink-muted); flex: 1; margin: 0 0 var(--wf-space-4); }

    .wf-svc__foot { display: flex; justify-content: space-between; align-items: center; }
    .wf-svc__actions { display: flex; gap: var(--wf-space-2); }

    .wf-svc-empty { grid-column: 1 / -1; text-align: center; padding: var(--wf-space-8); color: var(--wf-ink-muted); }

    .wf-btn--danger-ghost { border-color: #eccfc9; color: var(--wf-danger);
      &:hover { background: var(--wf-danger-soft); }
    }

    .wf-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    .wf-check { display: flex; align-items: center; gap: var(--wf-space-2); font-size: var(--wf-text-sm); }
    @media (max-width: 640px) { .wf-form-grid { grid-template-columns: 1fr; } }
  `,
})
export class ServicesPage {
  protected readonly crm = inject(CrmService);
  private readonly fb = inject(FormBuilder);

  protected readonly categories = BUSINESS_CATEGORIES;
  protected readonly units = UNITS;

  protected readonly query = signal('');
  protected readonly catFilter = signal('');
  protected readonly modalOpen = signal(false);
  protected readonly editing = signal<ServicePackage | null>(null);
  protected readonly saving = signal(false);

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const c = this.catFilter();
    return this.crm.services().filter((s) => {
      if (c && s.category !== c) return false;
      if (q && ![s.name, s.description].some((v) => v.toLowerCase().includes(q))) return false;
      return true;
    });
  });

  protected readonly activeCount = computed(() => this.crm.services().filter((s) => s.active).length);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    category: ['luxury-planner', Validators.required],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    unit: ['flat' as (typeof UNITS)[number], Validators.required],
    durationHours: [null as number | null],
    popular: [false],
    active: [true],
  });

  protected categoryLabel(id: string): string {
    return BUSINESS_CATEGORIES.find((c) => c.id === id)?.label ?? id;
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.form.reset({ category: 'luxury-planner', unit: 'flat', price: 0, durationHours: null, popular: false, active: true });
    this.modalOpen.set(true);
  }

  protected openEdit(s: ServicePackage): void {
    this.editing.set(s);
    this.form.patchValue({
      name: s.name,
      category: s.category,
      description: s.description,
      price: s.price,
      unit: s.unit,
      durationHours: s.durationHours ?? null,
      popular: !!s.popular,
      active: s.active,
    });
    this.modalOpen.set(true);
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.getRawValue();
    const payload = {
      name: v.name,
      category: v.category as ServicePackage['category'],
      description: v.description,
      price: v.price,
      unit: v.unit as ServicePackage['unit'],
      durationHours: v.durationHours ?? undefined,
      popular: v.popular || undefined,
      active: v.active,
    };
    const editing = this.editing();
    if (editing) {
      await this.crm.updateService(editing.id, payload);
    } else {
      await this.crm.addService(payload);
    }
    this.saving.set(false);
    this.modalOpen.set(false);
  }

  protected async remove(s: ServicePackage): Promise<void> {
    if (confirm(`Delete "${s.name}"?`)) await this.crm.deleteService(s.id);
  }
}
