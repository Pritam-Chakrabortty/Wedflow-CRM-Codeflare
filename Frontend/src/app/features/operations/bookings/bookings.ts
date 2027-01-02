import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import { BUSINESS_CATEGORIES } from '../../../core/navigation/nav.config';
import type { Booking, BookingStatus } from '../../../core/models/crm.models';
import { DataTableComponent, type TableAction, type TableColumn } from '../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';

const STATUSES: BookingStatus[] = ['confirmed', 'pending', 'completed', 'cancelled'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

@Component({
  selector: 'wf-bookings',
  imports: [ReactiveFormsModule, LucideDynamicIcon, DataTableComponent, ModalComponent, FormFieldComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Bookings</h1>
          <p class="wf-page-sub">{{ crm.bookings().length }} bookings · {{ confirmedCount() }} confirmed</p>
        </div>
        <div class="wf-header-actions">
          <div class="wf-view-toggle" role="group" aria-label="View mode">
            <button type="button" class="wf-view-toggle__btn" [class.wf-view-toggle__btn--active]="view() === 'table'" (click)="view.set('table')">
              <svg lucideIcon="table" [size]="15" aria-hidden="true" /> Table
            </button>
            <button type="button" class="wf-view-toggle__btn" [class.wf-view-toggle__btn--active]="view() === 'calendar'" (click)="view.set('calendar')">
              <svg lucideIcon="calendar-days" [size]="15" aria-hidden="true" /> Calendar
            </button>
          </div>
          <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
            <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New booking
          </button>
        </div>
      </header>

      <div class="wf-filterbar">
        <input class="wf-input" type="month" [value]="monthFilter()" (change)="monthFilter.set($any($event.target).value)" aria-label="Filter by month" />
        <select class="wf-input wf-select" [value]="statusFilter()" (change)="statusFilter.set($any($event.target).value)">
          <option value="">All statuses</option>
          @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
        </select>
        <select class="wf-input wf-select" [value]="catFilter()" (change)="catFilter.set($any($event.target).value)">
          <option value="">All categories</option>
          @for (c of categories; track c.id) { <option [value]="c.id">{{ c.label }}</option> }
        </select>
      </div>

      @if (view() === 'table') {
        <wf-data-table
          [columns]="columns"
          [rows]="filtered()"
          [pageSize]="8"
          searchable
          searchPlaceholder="Search bookings…"
          emptyMessage="No bookings found."
          [actions]="rowActions"
          (rowClick)="open($any($event))"
          (actionClick)="onAction($event.row, $event.action)"
        />
      } @else {
        <section class="wf-card wf-cal">
          <header class="wf-cal__head">
            <button type="button" class="wf-btn wf-btn--sm" (click)="shiftMonth(-1)">‹ Prev</button>
            <h2>{{ monthLabel() }}</h2>
            <button type="button" class="wf-btn wf-btn--sm" (click)="shiftMonth(1)">Next ›</button>
          </header>
          <div class="wf-cal__grid">
            @for (d of weekdays; track d) { <div class="wf-cal__dow">{{ d }}</div> }
            @for (cell of calendarCells(); track $index) {
              <div class="wf-cal__cell" [class.wf-cal__cell--out]="!cell.inMonth" [class.wf-cal__cell--today]="cell.isToday">
                <span class="wf-cal__num">{{ cell.day }}</span>
                @for (b of cell.bookings; track b.id) {
                  <button
                    type="button"
                    class="wf-cal__event"
                    [style.borderLeftColor]="statusColor(b.status)"
                    [title]="b.clientName + ' · ' + b.service"
                    (click)="openBooking(b)"
                  >
                    {{ b.time }} · {{ b.clientName }}
                  </button>
                }
              </div>
            }
          </div>
        </section>
      }

      <!-- Create / edit modal -->
      <wf-modal [open]="modalOpen()" [title]="editing() ? 'Edit booking' : 'New booking'" (closed)="modalOpen.set(false)">
        <form [formGroup]="form" (ngSubmit)="submit()" class="wf-form-grid">
          <wf-form-field label="Client name" [control]="form.controls.clientName" [required]="true">
            <input class="wf-input" formControlName="clientName" />
          </wf-form-field>
          <wf-form-field label="Client email" [control]="form.controls.clientEmail">
            <input class="wf-input" type="email" formControlName="clientEmail" />
          </wf-form-field>
          <wf-form-field label="Service" [control]="form.controls.service" [required]="true">
            <input class="wf-input" formControlName="service" />
          </wf-form-field>
          <wf-form-field label="Category" [control]="form.controls.category" [required]="true">
            <select class="wf-input wf-select" formControlName="category">
              @for (c of categories; track c.id) { <option [value]="c.id">{{ c.label }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Date" [control]="form.controls.date" [required]="true">
            <input class="wf-input" type="date" formControlName="date" />
          </wf-form-field>
          <wf-form-field label="Time" [control]="form.controls.time" [required]="true">
            <input class="wf-input" formControlName="time" placeholder="e.g. 16:00 or All day" />
          </wf-form-field>
          <wf-form-field label="Status" [control]="form.controls.status" [required]="true">
            <select class="wf-input wf-select" formControlName="status">
              @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Amount (AED)" [control]="form.controls.amount" [required]="true">
            <input class="wf-input" type="number" min="0" formControlName="amount" />
          </wf-form-field>
          <wf-form-field label="Location" [control]="form.controls.location">
            <input class="wf-input" formControlName="location" />
          </wf-form-field>
          <wf-form-field label="Guests" [control]="form.controls.guests">
            <input class="wf-input" type="number" min="0" formControlName="guests" />
          </wf-form-field>
          <wf-form-field label="Notes" [control]="form.controls.notes">
            <textarea class="wf-input" rows="2" formControlName="notes"></textarea>
          </wf-form-field>
          <div modal-footer>
            <button type="button" class="wf-btn" (click)="modalOpen.set(false)">Cancel</button>
            <button type="submit" class="wf-btn wf-btn--primary" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving…' : (editing() ? 'Save changes' : 'Create booking') }}
            </button>
          </div>
        </form>
      </wf-modal>
    </div>
  `,
  styles: `
    .wf-header-actions { display: flex; gap: var(--wf-space-2); align-items: center; }

    .wf-view-toggle {
      display: inline-flex;
      background: var(--wf-ivory-deep);
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-md);
      padding: 3px;
    }
    .wf-view-toggle__btn {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 12px; border: none; border-radius: var(--wf-radius-sm);
      background: transparent; font-size: var(--wf-text-sm); font-weight: 600;
      color: var(--wf-ink-muted); cursor: pointer;
      &--active { background: var(--wf-surface); color: var(--wf-ink); box-shadow: var(--wf-shadow-sm); }
    }

    .wf-filterbar {
      display: flex; gap: var(--wf-space-3); margin-bottom: var(--wf-space-4); flex-wrap: wrap;
      .wf-input[type='month'] { width: auto; cursor: pointer; }
      .wf-select { cursor: pointer; width: auto; min-width: 160px; }
    }

    .wf-cal { padding: var(--wf-space-4); overflow: hidden; }

    .wf-cal__head {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: var(--wf-space-4);
      h2 { font-size: var(--wf-text-lg); margin: 0; }
    }

    .wf-cal__grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-md);
      overflow: hidden;
    }

    .wf-cal__dow {
      padding: var(--wf-space-2);
      font-size: var(--wf-text-xs);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--wf-ink-muted);
      background: var(--wf-surface-raised);
      border-bottom: 1px solid var(--wf-line);
      text-align: center;
    }

    .wf-cal__cell {
      min-height: 110px;
      padding: var(--wf-space-2);
      border-bottom: 1px solid var(--wf-line);
      border-right: 1px solid var(--wf-line);
      display: flex;
      flex-direction: column;
      gap: 4px;

      &:nth-child(7n) { border-right: none; }
      &--out { background: var(--wf-ivory); opacity: 0.6; }
      &--today .wf-cal__num { color: var(--wf-sage-deep); font-weight: 800; }
    }

    .wf-cal__num { font-size: var(--wf-text-xs); font-weight: 600; color: var(--wf-ink-muted); }

    .wf-cal__event {
      display: block;
      width: 100%;
      text-align: left;
      font-size: 0.625rem;
      padding: 3px 6px;
      border: none;
      border-left: 3px solid var(--wf-line-strong);
      border-radius: 4px;
      background: var(--wf-ivory-deep);
      color: var(--wf-ink);
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      &:hover { background: var(--wf-ivory); }
    }

    .wf-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    @media (max-width: 640px) { .wf-form-grid { grid-template-columns: 1fr; } }

    @media (max-width: 900px) {
      .wf-cal__cell { min-height: 80px; }
      .wf-cal__grid { grid-template-columns: repeat(7, minmax(90px, 1fr)); overflow-x: auto; }
    }
  `,
})
export class BookingsPage {
  protected readonly crm = inject(CrmService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly statuses = STATUSES;
  protected readonly categories = BUSINESS_CATEGORIES;
  protected readonly weekdays = WEEKDAYS;
  protected readonly months = MONTHS;

  protected readonly view = signal<'table' | 'calendar'>('table');
  protected readonly monthFilter = signal('');
  protected readonly statusFilter = signal('');
  protected readonly catFilter = signal('');
  protected readonly modalOpen = signal(false);
  protected readonly editing = signal<Booking | null>(null);
  protected readonly saving = signal(false);

  /** Calendar cursor — first of displayed month (local). */
  private readonly cursor = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  protected readonly columns: TableColumn[] = [
    { key: 'ref', label: 'Ref', sortable: true },
    { key: 'clientName', label: 'Client', sortable: true },
    { key: 'service', label: 'Service', sortable: true },
    { key: 'categoryLabel', label: 'Category' },
    { key: 'date', label: 'Date', type: 'date', sortable: true },
    { key: 'time', label: 'Time' },
    { key: 'status', label: 'Status', type: 'badge', badgeClass: (r) => this.badge(r['status'] as string), sortable: true },
    { key: 'amount', label: 'Amount', type: 'currency', sortable: true },
  ];

  protected readonly rowActions: TableAction[] = [
    { id: 'edit', label: 'Edit', icon: 'pencil' },
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  protected readonly filtered = computed(() => {
    const s = this.statusFilter();
    const c = this.catFilter();
    const m = this.monthFilter(); // 'YYYY-MM'
    return this.crm.bookings()
      .filter((b) => (!s || b.status === s) && (!c || b.category === c) && (!m || b.date.startsWith(m)))
      .map((b) => ({ ...b, categoryLabel: BUSINESS_CATEGORIES.find((x) => x.id === b.category)?.label ?? b.category }));
  });

  protected readonly confirmedCount = computed(() => this.crm.bookings().filter((b) => b.status === 'confirmed').length);

  /* ----- calendar ----- */

  protected monthLabel(): string {
    const d = this.cursor();
    return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  protected calendarCells = computed(() => {
    const cursor = this.cursor();
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = first.getDay(); // Sunday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const today = new Date().toISOString().slice(0, 10);

    const cells: { day: number; inMonth: boolean; isToday: boolean; bookings: Booking[] }[] = [];
    const prefix = this.filtered(); // bookings already filtered

    for (let i = startOffset - 1; i >= 0; i--) {
      cells.push({ day: prevDays - i, inMonth: false, isToday: false, bookings: [] });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        day: d,
        inMonth: true,
        isToday: iso === today,
        bookings: prefix.filter((b) => b.date === iso).slice(0, 3),
      });
    }
    const total = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    for (let d = 1; cells.length < total; d++) {
      cells.push({ day: d, inMonth: false, isToday: false, bookings: [] });
    }
    return cells;
  });

  protected shiftMonth(delta: number): void {
    this.cursor.update((d) => new Date(d.getFullYear(), d.getMonth() + delta, 1));
  }

  protected statusColor(s: BookingStatus): string {
    return s === 'confirmed' ? 'var(--wf-success)' : s === 'pending' ? 'var(--wf-warning)' : s === 'completed' ? 'var(--wf-info)' : 'var(--wf-danger)';
  }

  /* ----- form ----- */

  protected readonly form = this.fb.nonNullable.group({
    clientName: ['', Validators.required],
    clientEmail: [''],
    service: ['', Validators.required],
    category: ['luxury-planner', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
    status: ['confirmed' as BookingStatus, Validators.required],
    amount: [0, [Validators.required, Validators.min(0)]],
    location: [''],
    guests: [null as number | null],
    notes: [''],
  });

  protected open(row: Record<string, unknown>): void {
    void this.router.navigate(['/bookings', (row as unknown as Booking).id]);
  }

  protected openBooking(b: Booking): void {
    void this.router.navigate(['/bookings', b.id]);
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.form.reset({ category: 'luxury-planner', status: 'confirmed', amount: 0, date: '', time: '' });
    this.modalOpen.set(true);
  }

  protected openEdit(b: Booking): void {
    this.editing.set(b);
    this.form.patchValue({
      clientName: b.clientName,
      clientEmail: b.clientEmail ?? '',
      service: b.service,
      category: b.category,
      date: b.date,
      time: b.time,
      status: b.status,
      amount: b.amount,
      location: b.location ?? '',
      guests: b.guests ?? null,
      notes: b.notes ?? '',
    });
    this.modalOpen.set(true);
  }

  protected badge(s: string): string {
    return s === 'confirmed' ? 'wf-badge--success' : s === 'pending' ? 'wf-badge--warning' : s === 'completed' ? 'wf-badge--info' : 'wf-badge--danger';
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.getRawValue();
    const payload = {
      clientName: v.clientName,
      clientEmail: v.clientEmail || undefined,
      service: v.service,
      category: v.category as Booking['category'],
      date: v.date,
      time: v.time,
      status: v.status as BookingStatus,
      amount: v.amount,
      location: v.location || undefined,
      guests: v.guests ?? undefined,
      notes: v.notes || undefined,
    };
    const editing = this.editing();
    if (editing) {
      await this.crm.updateBooking(editing.id, payload);
    } else {
      await this.crm.addBooking(payload);
    }
    this.saving.set(false);
    this.modalOpen.set(false);
  }

  protected async onAction(row: Record<string, unknown>, action: string): Promise<void> {
    const b = row as unknown as Booking;
    if (action === 'edit') this.openEdit(b);
    if (action === 'delete' && confirm(`Delete booking ${b.ref}?`)) {
      await this.crm.deleteBooking(b.id);
    }
  }
}
