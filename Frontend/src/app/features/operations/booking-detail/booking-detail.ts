import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import { BUSINESS_CATEGORIES } from '../../../core/navigation/nav.config';
import { AiNoteComponent } from '../../../shared/components/ai-note/ai-note';

@Component({
  selector: 'wf-booking-detail',
  imports: [RouterLink, DatePipe, CurrencyPipe, LucideDynamicIcon, AiNoteComponent],
  template: `
    @if (booking(); as b) {
      <div class="wf-page">
        <a routerLink="/bookings" class="wf-back">
          <svg lucideIcon="arrow-left" [size]="15" aria-hidden="true" /> Back to bookings
        </a>

        <header class="wf-page-header">
          <div>
            <h1>{{ b.ref }} — {{ b.service }}</h1>
            <p class="wf-page-sub">{{ categoryLabel(b.category) }} · {{ b.clientName }}</p>
          </div>
          <span class="wf-badge" [class]="'wf-badge ' + badge(b.status)">{{ b.status }}</span>
        </header>

        <div class="wf-detail-grid">
          <section class="wf-card">
            <h3>Details</h3>
            <dl class="wf-kv">
              <dt>Client</dt><dd>{{ b.clientName }}</dd>
              <dt>Email</dt><dd>{{ b.clientEmail ?? '—' }}</dd>
              <dt>Date</dt><dd>{{ b.date | date:'fullDate' }}</dd>
              <dt>Time</dt><dd>{{ b.time }}</dd>
              <dt>Location</dt><dd>{{ b.location ?? '—' }}</dd>
              <dt>Guests</dt><dd>{{ b.guests ?? '—' }}</dd>
              <dt>Amount</dt><dd class="wf-money">{{ b.amount | currency:'AED':'symbol':'0' }}</dd>
            </dl>
            @if (b.notes) { <p class="wf-notes">{{ b.notes }}</p> }
          </section>

          <section class="wf-card">
            <h3>Status actions</h3>
            <div class="wf-status-actions">
              @for (s of statuses; track s) {
                <button
                  type="button"
                  class="wf-status-btn"
                  [class.wf-status-btn--active]="b.status === s"
                  (click)="setStatus(s)"
                >
                  {{ s }}
                </button>
              }
            </div>
            <p class="wf-muted">Changing status updates the booking record immediately.</p>

            <h3 class="wf-subhead">Invoice preview</h3>
            <div class="wf-invoice">
              <div class="wf-invoice__row"><span>Booking</span><strong>{{ b.ref }}</strong></div>
              <div class="wf-invoice__row"><span>Service</span><strong>{{ b.service }}</strong></div>
              <div class="wf-invoice__row"><span>Date</span><strong>{{ b.date | date:'mediumDate' }}</strong></div>
              <div class="wf-invoice__row wf-invoice__total"><span>Total due</span><strong>{{ b.amount | currency:'AED':'symbol':'0' }}</strong></div>
            </div>
            <button type="button" class="wf-btn wf-btn--champagne wf-btn--sm" (click)="downloadInvoice()">
              <svg lucideIcon="download" [size]="14" aria-hidden="true" /> Download invoice (PDF)
            </button>
          </section>
        </div>

        <wf-ai-note [text]="aiSummary()" />
      </div>
    } @else {
      <div class="wf-page"><div class="wf-empty-state"><p>Booking not found.</p><a routerLink="/bookings" class="wf-btn">Back to bookings</a></div></div>
    }
  `,
  styles: `
    .wf-back {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: var(--wf-text-sm); color: var(--wf-ink-muted);
      text-decoration: none; margin-bottom: var(--wf-space-3);
      &:hover { color: var(--wf-ink); }
    }
    .wf-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    @media (max-width: 900px) { .wf-detail-grid { grid-template-columns: 1fr; } }
    .wf-card h3 { font-size: var(--wf-text-md); margin: 0 0 var(--wf-space-4); }
    .wf-card h3.wf-subhead { margin-top: var(--wf-space-5); }

    .wf-kv {
      display: grid; grid-template-columns: 110px 1fr; gap: var(--wf-space-2) var(--wf-space-4);
      font-size: var(--wf-text-sm); margin: 0 0 var(--wf-space-3);
      dt { color: var(--wf-ink-muted); font-weight: 600; }
      dd { margin: 0; }
    }
    .wf-money { color: var(--wf-sage-deep); font-weight: 700; }
    .wf-notes { font-size: var(--wf-text-sm); color: var(--wf-ink-muted); background: var(--wf-ivory-deep); border-radius: var(--wf-radius-sm); padding: var(--wf-space-3); }
    .wf-muted { color: var(--wf-ink-muted); font-size: var(--wf-text-sm); }

    .wf-status-actions { display: flex; gap: var(--wf-space-2); flex-wrap: wrap; margin-bottom: var(--wf-space-3); }
    .wf-status-btn {
      padding: 8px 16px; border: 1px solid var(--wf-line); border-radius: var(--wf-radius-md);
      background: var(--wf-surface); font-size: var(--wf-text-sm); font-weight: 600;
      color: var(--wf-ink-muted); cursor: pointer; text-transform: capitalize;
      &:hover { border-color: var(--wf-line-strong); color: var(--wf-ink); }
      &--active { background: var(--wf-charcoal); color: #fff; border-color: var(--wf-charcoal); }
    }

    .wf-invoice {
      border: 1px dashed var(--wf-line-strong);
      border-radius: var(--wf-radius-md);
      padding: var(--wf-space-4);
    }
    .wf-invoice__row { display: flex; justify-content: space-between; font-size: var(--wf-text-sm); padding: 4px 0;
      span { color: var(--wf-ink-muted); }
    }
    .wf-invoice__total { border-top: 1px solid var(--wf-line); margin-top: var(--wf-space-2); padding-top: var(--wf-space-2); font-weight: 700; }
  `,
})
export class BookingDetailPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly crm = inject(CrmService);
  protected readonly statuses = ['confirmed', 'pending', 'completed', 'cancelled'] as const;

  protected readonly booking = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? this.crm.bookingById(id) : undefined;
  });

  protected categoryLabel(id: string): string {
    return BUSINESS_CATEGORIES.find((c) => c.id === id)?.label ?? id;
  }

  protected badge(s: string): string {
    return s === 'confirmed' ? 'wf-badge--success' : s === 'pending' ? 'wf-badge--warning' : s === 'completed' ? 'wf-badge--info' : 'wf-badge--danger';
  }

  protected async setStatus(s: (typeof this.statuses)[number]): Promise<void> {
    const b = this.booking();
    if (b) await this.crm.updateBooking(b.id, { status: s });
  }

  protected aiSummary(): string {
    const b = this.booking();
    if (!b) return '';
    if (b.status === 'pending') return `WedFlow AI: booking ${b.ref} is awaiting confirmation. ${b.amount > 50000 ? 'High-value — recommend confirming today and assigning a dedicated coordinator.' : 'Send a confirmation message with prep details to secure the slot.'}`;
    if (b.status === 'confirmed') return `WedFlow AI: booking ${b.ref} confirmed for ${b.date}. ${b.guests ? `Guest count (${b.guests}) suggests ${b.guests > 200 ? 'large-scale production' : 'standard package'} requirements. Ensure vendor allocations are locked 14 days out.` : 'Confirm vendor allocations and send the client a run-of-show document.'}`;
    if (b.status === 'completed') return `WedFlow AI: booking ${b.ref} completed. Ideal moment to request a review, upsell post-event services, and log the outcome in the customer profile.`;
    return `WedFlow AI: booking ${b.ref} was cancelled. Review the reason and consider a win-back offer if the cancellation was price-related.`;
  }

  protected downloadInvoice(): void {
    const b = this.booking();
    if (!b) return;
    const text = [
      'WEDFLOW INVOICE (SIMULATED)',
      `Booking: ${b.ref}`,
      `Client: ${b.clientName}`,
      `Service: ${b.service}`,
      `Date: ${b.date}`,
      `Amount: AED ${b.amount.toLocaleString()}`,
      '',
      'This is a mock invoice generated for frontend demonstration.',
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${b.ref}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
