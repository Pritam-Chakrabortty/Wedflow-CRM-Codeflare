import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import type { QuotationItem, ServicePackage } from '../../../core/models/crm.models';
import { BUSINESS_CATEGORIES } from '../../../core/navigation/nav.config';
import { AiNoteComponent } from '../../../shared/components/ai-note/ai-note';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';
import { ModalComponent } from '../../../shared/components/modal/modal';

interface LineItem extends QuotationItem {
  serviceId?: string;
}

@Component({
  selector: 'wf-quotation-builder',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, LucideDynamicIcon, AiNoteComponent, FormFieldComponent, ModalComponent],
  template: `
    <div class="wf-page">
      <a routerLink="/quotations" class="wf-back">
        <svg lucideIcon="arrow-left" [size]="15" aria-hidden="true" /> Back to quotations
      </a>

      <header class="wf-page-header">
        <div>
          <h1>Quotation Builder</h1>
          <p class="wf-page-sub">Compose a proposal with line items, discount and validity</p>
        </div>
      </header>

      <div class="wf-builder">
        <div class="wf-builder__main">
          <section class="wf-card">
            <h3>Client &amp; event</h3>
            <div class="wf-form-grid">
              <wf-form-field label="Client name" [control]="metaForm.controls.clientName" [required]="true">
                <input class="wf-input" formControlName="clientName" placeholder="e.g. Nora Al-Farsi" />
              </wf-form-field>
              <wf-form-field label="Client email" [control]="metaForm.controls.clientEmail">
                <input class="wf-input" type="email" formControlName="clientEmail" />
              </wf-form-field>
              <wf-form-field label="Event type" [control]="metaForm.controls.eventType" [required]="true">
                <input class="wf-input" formControlName="eventType" placeholder="e.g. Luxury Wedding" />
              </wf-form-field>
              <wf-form-field label="Valid until" [control]="metaForm.controls.validUntil" [required]="true">
                <input class="wf-input" type="date" formControlName="validUntil" />
              </wf-form-field>
            </div>
          </section>

          <section class="wf-card">
            <div class="wf-card__head">
              <h3>Line items</h3>
              <button type="button" class="wf-btn wf-btn--sm wf-btn--champagne" (click)="suggestItems()" [disabled]="aiSuggesting()">
                <svg lucideIcon="sparkles" [size]="13" aria-hidden="true" />
                {{ aiSuggesting() ? 'Suggesting…' : 'AI suggest items' }}
              </button>
            </div>
            <wf-ai-note [text]="aiSuggestion()" [loading]="aiSuggesting()" />

            <div class="wf-items">
              @for (item of items(); track $index) {
                <div class="wf-item">
                  <div class="wf-item__desc">
                    <input class="wf-input" [value]="item.description" (input)="updateItem($index, 'description', $any($event.target).value)" placeholder="Description" aria-label="Item description" />
                  </div>
                  <input class="wf-input wf-item__qty" type="number" min="1" [value]="item.qty" (input)="updateItem($index, 'qty', +$any($event.target).value)" aria-label="Quantity" />
                  <input class="wf-input wf-item__price" type="number" min="0" [value]="item.unitPrice" (input)="updateItem($index, 'unitPrice', +$any($event.target).value)" aria-label="Unit price" />
                  <span class="wf-item__total">{{ item.qty * item.unitPrice | currency:'AED':'symbol':'0' }}</span>
                  <button type="button" class="wf-item__remove" (click)="removeItem($index)" aria-label="Remove item">
                    <svg lucideIcon="x" [size]="14" aria-hidden="true" />
                  </button>
                </div>
              } @empty {
                <p class="wf-muted">No line items yet — add one below or use AI suggestions.</p>
              }
            </div>

            <div class="wf-add-item">
              <select class="wf-input wf-select" #svcSelect aria-label="Pick a service">
                <option value="">Add from services…</option>
                @for (s of crm.services().filter((x) => x.active); track s.id) {
                  <option [value]="s.id">{{ s.name }} — {{ s.price | currency:'AED':'symbol':'0' }}/{{ s.unit }}</option>
                }
              </select>
              <button type="button" class="wf-btn" (click)="addService(svcSelect.value); svcSelect.value = ''">Add</button>
              <button type="button" class="wf-btn wf-btn--sm" (click)="addBlankItem()">+ Custom line</button>
            </div>

            <div class="wf-form-grid wf-form-grid--2">
              <wf-form-field label="Discount %" [control]="metaForm.controls.discountPct">
                <input class="wf-input" type="number" min="0" max="100" formControlName="discountPct" />
              </wf-form-field>
              <wf-form-field label="Notes" [control]="metaForm.controls.notes">
                <input class="wf-input" formControlName="notes" placeholder="Terms, inclusions…" />
              </wf-form-field>
            </div>
          </section>
        </div>

        <aside class="wf-builder__side">
          <section class="wf-card wf-summary">
            <h3>Summary</h3>
            <div class="wf-summary__row"><span>Subtotal</span><strong>{{ subtotal() | currency:'AED':'symbol':'0' }}</strong></div>
            @if (discount() > 0) {
              <div class="wf-summary__row"><span>Discount ({{ discount() }}%)</span><strong>-{{ subtotal() * discount() / 100 | currency:'AED':'symbol':'0' }}</strong></div>
            }
            <div class="wf-summary__row wf-summary__total"><span>Total</span><strong>{{ total() | currency:'AED':'symbol':'0' }}</strong></div>
            <div class="wf-summary__actions">
              <button type="button" class="wf-btn wf-btn--champagne" (click)="preview()">Preview</button>
              <button type="button" class="wf-btn wf-btn--primary" (click)="save()" [disabled]="!canSave() || saving()">
                {{ saving() ? 'Saving…' : 'Save quotation' }}
              </button>
            </div>
            @if (!canSave()) { <p class="wf-muted">Fill client name, event type and valid-until date, and add at least one line item.</p> }
          </section>
        </aside>
      </div>

      <!-- Preview modal -->
      <wf-modal [open]="previewOpen()" title="Quotation preview" (closed)="previewOpen.set(false)">
        <div class="wf-quote-preview">
          <div class="wf-quote-preview__head">
            <div>
              <strong>{{ metaForm.controls.clientName.value || 'Client name' }}</strong>
              <span>{{ metaForm.controls.clientEmail.value }}</span>
            </div>
            <span class="wf-badge wf-badge--neutral">draft</span>
          </div>
          <p class="wf-muted">Event: {{ metaForm.controls.eventType.value || '—' }} · Valid until {{ metaForm.controls.validUntil.value || '—' }}</p>
          <table class="wf-quote-table">
            <thead><tr><th>Description</th><th>Qty</th><th>Unit</th><th>Amount</th></tr></thead>
            <tbody>
              @for (item of items(); track $index) {
                <tr>
                  <td>{{ item.description }}</td>
                  <td>{{ item.qty }}</td>
                  <td>{{ item.unitPrice | currency:'AED':'symbol':'0' }}</td>
                  <td>{{ item.qty * item.unitPrice | currency:'AED':'symbol':'0' }}</td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr><td colspan="3">Subtotal</td><td>{{ subtotal() | currency:'AED':'symbol':'0' }}</td></tr>
              @if (discount() > 0) {
                <tr><td colspan="3">Discount</td><td>-{{ subtotal() * discount() / 100 | currency:'AED':'symbol':'0' }}</td></tr>
              }
              <tr class="wf-quote-table__total"><td colspan="3">Total</td><td>{{ total() | currency:'AED':'symbol':'0' }}</td></tr>
            </tfoot>
          </table>
          @if (metaForm.controls.notes.value) { <p class="wf-notes">{{ metaForm.controls.notes.value }}</p> }
          <div modal-footer>
            <button type="button" class="wf-btn" (click)="previewOpen.set(false)">Close</button>
          </div>
        </div>
      </wf-modal>
    </div>
  `,
  styles: `
    .wf-back {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: var(--wf-text-sm); color: var(--wf-ink-muted);
      text-decoration: none; margin-bottom: var(--wf-space-3);
      &:hover { color: var(--wf-ink); }
    }

    .wf-builder {
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: var(--wf-space-5);
      align-items: start;
    }
    @media (max-width: 1000px) { .wf-builder { grid-template-columns: 1fr; } }

    .wf-builder__main { display: flex; flex-direction: column; gap: var(--wf-space-4); }

    .wf-card h3 { font-size: var(--wf-text-md); margin: 0 0 var(--wf-space-4); }
    .wf-card__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--wf-space-3); }
    .wf-card__head h3 { margin: 0; }

    .wf-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    .wf-form-grid--2 { margin-top: var(--wf-space-4); }
    @media (max-width: 640px) { .wf-form-grid { grid-template-columns: 1fr; } }

    .wf-items { display: flex; flex-direction: column; gap: var(--wf-space-2); margin: var(--wf-space-4) 0; }
    .wf-muted { color: var(--wf-ink-muted); font-size: var(--wf-text-sm); }

    .wf-item {
      display: grid;
      grid-template-columns: 1fr 80px 120px 110px 32px;
      gap: var(--wf-space-2);
      align-items: center;
    }

    .wf-item__total { font-size: var(--wf-text-sm); font-weight: 600; text-align: right; white-space: nowrap; }

    .wf-item__remove {
      display: inline-flex; align-items: center; justify-content: center;
      width: 30px; height: 30px; border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-sm); background: var(--wf-surface);
      color: var(--wf-ink-muted); cursor: pointer;
      &:hover { background: var(--wf-danger-soft); color: var(--wf-danger); border-color: #eccfc9; }
    }

    .wf-add-item { display: flex; gap: var(--wf-space-2); align-items: center; flex-wrap: wrap; }
    .wf-add-item .wf-select { flex: 1; min-width: 200px; cursor: pointer; }

    .wf-summary { position: sticky; top: var(--wf-space-5); }
    .wf-summary h3 { margin-bottom: var(--wf-space-4); }

    .wf-summary__row {
      display: flex; justify-content: space-between;
      font-size: var(--wf-text-sm); padding: var(--wf-space-2) 0;
      span { color: var(--wf-ink-muted); }
    }
    .wf-summary__total {
      border-top: 1px solid var(--wf-line);
      margin-top: var(--wf-space-2); padding-top: var(--wf-space-3);
      font-size: var(--wf-text-md); font-weight: 700;
      span { color: var(--wf-ink); }
    }
    .wf-summary__actions { display: flex; flex-direction: column; gap: var(--wf-space-2); margin-top: var(--wf-space-4); }

    .wf-quote-preview__head {
      display: flex; justify-content: space-between; align-items: flex-start;
      margin-bottom: var(--wf-space-2);
      div { display: flex; flex-direction: column; gap: 2px; }
      span { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); }
    }

    .wf-quote-table { width: 100%; border-collapse: collapse; font-size: var(--wf-text-sm); margin: var(--wf-space-3) 0; }
    .wf-quote-table th { text-align: left; padding: var(--wf-space-2); border-bottom: 1px solid var(--wf-line); font-size: var(--wf-text-xs); text-transform: uppercase; color: var(--wf-ink-muted); }
    .wf-quote-table td { padding: var(--wf-space-2); border-bottom: 1px solid var(--wf-line); }
    .wf-quote-table tfoot td { border-bottom: none; font-weight: 600; }
    .wf-quote-table__total td { font-size: var(--wf-text-md); color: var(--wf-sage-deep); border-top: 2px solid var(--wf-line); padding-top: var(--wf-space-3); }
    .wf-notes { font-size: var(--wf-text-sm); color: var(--wf-ink-muted); background: var(--wf-ivory-deep); border-radius: var(--wf-radius-sm); padding: var(--wf-space-3); }

    @media (max-width: 720px) {
      .wf-item { grid-template-columns: 1fr 64px 90px 32px; }
      .wf-item__total { display: none; }
    }
  `,
})
export class QuotationBuilderPage {
  protected readonly crm = inject(CrmService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly previewOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly aiSuggesting = signal(false);
  protected readonly aiSuggestion = signal('');

  protected readonly items = signal<LineItem[]>([]);

  protected readonly metaForm = this.fb.nonNullable.group({
    clientName: ['', Validators.required],
    clientEmail: [''],
    eventType: ['', Validators.required],
    validUntil: ['', Validators.required],
    discountPct: [0],
    notes: [''],
  });

  protected readonly subtotal = computed(() =>
    this.items().reduce((s, i) => s + Math.max(0, i.qty) * Math.max(0, i.unitPrice), 0),
  );
  protected readonly discount = computed(() => this.metaForm.controls.discountPct.value || 0);
  protected readonly total = computed(() => Math.round(this.subtotal() * (1 - this.discount() / 100)));

  protected readonly canSave = computed(() =>
    this.metaForm.controls.clientName.valid &&
    this.metaForm.controls.eventType.valid &&
    this.metaForm.controls.validUntil.valid &&
    this.items().length > 0,
  );

  protected addBlankItem(): void {
    this.items.update((l) => [...l, { description: '', qty: 1, unitPrice: 0 }]);
  }

  protected addService(id: string): void {
    if (!id) return;
    const s = this.crm.services().find((x) => x.id === id);
    if (!s) return;
    this.items.update((l) => [...l, { description: s.name, qty: 1, unitPrice: s.price, serviceId: s.id }]);
  }

  protected updateItem(index: number, key: keyof LineItem, value: string | number): void {
    this.items.update((l) => l.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  }

  protected removeItem(index: number): void {
    this.items.update((l) => l.filter((_, i) => i !== index));
  }

  /** Simulated AI: suggest a package based on event type keywords. */
  protected suggestItems(): void {
    this.aiSuggesting.set(true);
    this.aiSuggestion.set('');
    const eventType = this.metaForm.controls.eventType.value.toLowerCase();
    setTimeout(() => {
      const pool = this.crm.services().filter((s) => s.active);
      const picks: ServicePackage[] = [];
      if (/wedding|bride|groom/.test(eventType)) {
        picks.push(...pool.filter((s) => ['luxury-planner', 'videography', 'wedding-studio'].includes(s.category)).slice(0, 4));
      } else if (/launch|corporate|gala|event/.test(eventType)) {
        picks.push(...pool.filter((s) => ['production', 'videography'].includes(s.category)).slice(0, 4));
      } else {
        picks.push(...pool.slice(0, 3));
      }
      this.items.set(picks.map((s) => ({ description: s.name, qty: 1, unitPrice: s.price, serviceId: s.id })));
      this.aiSuggestion.set(`Suggested ${picks.length} items for a "${this.metaForm.controls.eventType.value || 'generic'}" event based on your active service catalogue. Review quantities and prices before saving.`);
      this.aiSuggesting.set(false);
    }, 1000);
  }

  protected preview(): void {
    this.previewOpen.set(true);
  }

  protected async save(): Promise<void> {
    if (!this.canSave()) return;
    this.saving.set(true);
    const v = this.metaForm.getRawValue();
    await this.crm.addQuotation({
      clientName: v.clientName,
      clientEmail: v.clientEmail || undefined,
      eventType: v.eventType,
      items: this.items().map(({ description, qty, unitPrice }) => ({ description, qty, unitPrice })),
      status: 'draft',
      validUntil: v.validUntil,
      notes: v.notes || undefined,
      discountPct: v.discountPct || undefined,
    });
    this.saving.set(false);
    void this.router.navigate(['/quotations']);
  }
}
