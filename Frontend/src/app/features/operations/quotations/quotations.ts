import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { CrmService } from '../../../core/services/crm.service';
import type { Quotation, QuotationStatus } from '../../../core/models/crm.models';
import { DataTableComponent, type TableAction, type TableColumn } from '../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { AiNoteComponent } from '../../../shared/components/ai-note/ai-note';
import { LucideDynamicIcon } from '@lucide/angular';

const STATUSES: QuotationStatus[] = ['draft', 'sent', 'accepted', 'declined'];

@Component({
  selector: 'wf-quotations',
  imports: [RouterLink, DatePipe, CurrencyPipe, LucideDynamicIcon, DataTableComponent, ModalComponent, AiNoteComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Quotations</h1>
          <p class="wf-page-sub">{{ crm.quotations().length }} quotations · {{ acceptedCount() }} accepted</p>
        </div>
        <a routerLink="/quotations/new" class="wf-btn wf-btn--primary">
          <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New quotation
        </a>
      </header>

      <div class="wf-filterbar">
        <div class="wf-seg" role="group" aria-label="Filter by status">
          <button type="button" class="wf-seg__btn" [class.wf-seg__btn--active]="statusFilter() === ''" (click)="statusFilter.set('')">All</button>
          @for (s of statuses; track s) {
            <button type="button" class="wf-seg__btn" [class.wf-seg__btn--active]="statusFilter() === s" (click)="statusFilter.set(s)">{{ s }}</button>
          }
        </div>
      </div>

      <wf-ai-note [text]="aiSummary()" />

      <wf-data-table
        [columns]="columns"
        [rows]="filtered()"
        [pageSize]="8"
        searchable
        searchPlaceholder="Search quotations…"
        emptyMessage="No quotations found."
        [actions]="rowActions"
        (rowClick)="preview($any($event))"
        (actionClick)="onAction($event.row, $event.action)"
      />

      <!-- Preview modal -->
      <wf-modal [open]="previewOpen()" [title]="previewTitle()" (closed)="previewOpen.set(false)">
        @if (previewing(); as q) {
          <div class="wf-quote-preview">
            <div class="wf-quote-preview__head">
              <div>
                <strong>{{ q.clientName }}</strong>
                <span>{{ q.clientEmail }}</span>
              </div>
              <span class="wf-badge" [class]="'wf-badge ' + badge(q.status)">{{ q.status }}</span>
            </div>
            <p class="wf-muted">Event: {{ q.eventType }} · Valid until {{ q.validUntil | date:'mediumDate' }}</p>
            <table class="wf-quote-table">
              <thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead>
              <tbody>
                @for (item of q.items; track $index) {
                  <tr>
                    <td>{{ item.description }}</td>
                    <td>{{ item.qty }}</td>
                    <td>{{ item.unitPrice | currency:'AED':'symbol':'0' }}</td>
                    <td>{{ item.qty * item.unitPrice | currency:'AED':'symbol':'0' }}</td>
                  </tr>
                }
              </tbody>
              <tfoot>
                <tr><td colspan="3">Subtotal</td><td>{{ subtotal(q) | currency:'AED':'symbol':'0' }}</td></tr>
                @if (q.discountPct) {
                  <tr><td colspan="3">Discount ({{ q.discountPct }}%)</td><td>-{{ subtotal(q) * q.discountPct! / 100 | currency:'AED':'symbol':'0' }}</td></tr>
                }
                <tr class="wf-quote-table__total"><td colspan="3">Total</td><td>{{ crm.quotationTotal(q) | currency:'AED':'symbol':'0' }}</td></tr>
              </tfoot>
            </table>
            @if (q.notes) { <p class="wf-notes">{{ q.notes }}</p> }
            <div modal-footer>
              <button type="button" class="wf-btn" (click)="downloadPdf(q)">Download PDF</button>
              @if (q.status === 'draft') {
                <button type="button" class="wf-btn wf-btn--primary" (click)="markSent(q)">Mark as sent</button>
              }
              <button type="button" class="wf-btn" (click)="previewOpen.set(false)">Close</button>
            </div>
          </div>
        }
      </wf-modal>
    </div>
  `,
  styles: `
    .wf-filterbar { margin-bottom: var(--wf-space-4); }
    .wf-seg {
      display: inline-flex; background: var(--wf-ivory-deep);
      border: 1px solid var(--wf-line); border-radius: var(--wf-radius-md); padding: 3px;
    }
    .wf-seg__btn {
      padding: 6px 14px; border: none; border-radius: var(--wf-radius-sm);
      background: transparent; font-size: var(--wf-text-sm); font-weight: 600;
      color: var(--wf-ink-muted); cursor: pointer; text-transform: capitalize;
      &--active { background: var(--wf-surface); color: var(--wf-ink); box-shadow: var(--wf-shadow-sm); }
    }

    .wf-quote-preview__head {
      display: flex; justify-content: space-between; align-items: flex-start;
      margin-bottom: var(--wf-space-2);
      div { display: flex; flex-direction: column; gap: 2px; }
      span { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); }
    }
    .wf-muted { color: var(--wf-ink-muted); font-size: var(--wf-text-sm); }
    .wf-notes { font-size: var(--wf-text-sm); color: var(--wf-ink-muted); background: var(--wf-ivory-deep); border-radius: var(--wf-radius-sm); padding: var(--wf-space-3); }

    .wf-quote-table { width: 100%; border-collapse: collapse; font-size: var(--wf-text-sm); margin: var(--wf-space-3) 0; }
    .wf-quote-table th { text-align: left; padding: var(--wf-space-2); border-bottom: 1px solid var(--wf-line); font-size: var(--wf-text-xs); text-transform: uppercase; color: var(--wf-ink-muted); }
    .wf-quote-table td { padding: var(--wf-space-2); border-bottom: 1px solid var(--wf-line); }
    .wf-quote-table tfoot td { border-bottom: none; font-weight: 600; }
    .wf-quote-table__total td { font-size: var(--wf-text-md); color: var(--wf-sage-deep); border-top: 2px solid var(--wf-line); padding-top: var(--wf-space-3); }
  `,
})
export class QuotationsPage {
  protected readonly crm = inject(CrmService);

  protected readonly statuses = STATUSES;
  protected readonly statusFilter = signal<QuotationStatus | ''>('');
  protected readonly previewOpen = signal(false);
  protected readonly previewing = signal<Quotation | null>(null);
  protected readonly previewTitle = computed(() => {
    const q = this.previewing();
    return q ? `Quotation ${q.ref}` : 'Quotation';
  });

  protected readonly columns: TableColumn[] = [
    { key: 'ref', label: 'Ref', sortable: true },
    { key: 'clientName', label: 'Client', sortable: true },
    { key: 'eventType', label: 'Event type', sortable: true },
    { key: 'total', label: 'Total', type: 'currency', sortable: true },
    { key: 'validUntil', label: 'Valid until', type: 'date', sortable: true },
    { key: 'status', label: 'Status', type: 'badge', badgeClass: (r) => this.badge(r['status'] as string), sortable: true },
  ];

  protected readonly rowActions: TableAction[] = [
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  protected readonly filtered = computed(() => {
    const s = this.statusFilter();
    return this.crm.quotations()
      .filter((q) => !s || q.status === s)
      .map((q) => ({ ...q, total: this.crm.quotationTotal(q) }));
  });

  protected readonly acceptedCount = computed(() => this.crm.quotations().filter((q) => q.status === 'accepted').length);

  protected aiSummary(): string {
    const qs = this.crm.quotations();
    const drafts = qs.filter((q) => q.status === 'draft').length;
    const sent = qs.filter((q) => q.status === 'sent').length;
    const pipeline = qs.filter((q) => q.status === 'sent' || q.status === 'draft').reduce((s, q) => s + this.crm.quotationTotal(q), 0);
    return `WedFlow AI: ${sent} quotation${sent === 1 ? '' : 's'} awaiting response (~AED ${pipeline.toLocaleString()} pipeline value) and ${drafts} draft${drafts === 1 ? '' : 's'} to finalise. Sent quotes older than 5 days convert 40% better with a polite follow-up.`;
  }

  protected badge(s: string): string {
    return s === 'accepted' ? 'wf-badge--success' : s === 'sent' ? 'wf-badge--info' : s === 'declined' ? 'wf-badge--danger' : 'wf-badge--neutral';
  }

  protected subtotal(q: Quotation): number {
    return q.items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  }

  protected preview(row: Record<string, unknown>): void {
    this.previewing.set((row as unknown as Quotation & { total: number }) as Quotation);
    this.previewOpen.set(true);
  }

  protected markSent(q: Quotation): void {
    void this.crm.updateQuotation(q.id, { status: 'sent' });
  }

  protected downloadPdf(q: Quotation): void {
    const lines = [
      `QUOTATION ${q.ref}`, '',
      `Client: ${q.clientName}`,
      `Event: ${q.eventType}`,
      `Valid until: ${q.validUntil}`, '',
      ...q.items.map((i) => `${i.description}  x${i.qty}  @ AED ${i.unitPrice}  = AED ${(i.qty * i.unitPrice).toLocaleString()}`),
      '',
      `Subtotal: AED ${this.subtotal(q).toLocaleString()}`,
      q.discountPct ? `Discount (${q.discountPct}%): -AED ${(this.subtotal(q) * q.discountPct / 100).toLocaleString()}` : '',
      `TOTAL: AED ${this.crm.quotationTotal(q).toLocaleString()}`,
      '',
      'Simulated quotation — frontend demo only.',
    ].filter(Boolean).join('\n');
    const blob = new Blob([lines], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quotation-${q.ref}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  protected async onAction(row: Record<string, unknown>, action: string): Promise<void> {
    const q = row as unknown as Quotation;
    if (action === 'delete' && confirm(`Delete quotation ${q.ref}?`)) {
      await this.crm.deleteQuotation(q.id);
    }
  }
}
