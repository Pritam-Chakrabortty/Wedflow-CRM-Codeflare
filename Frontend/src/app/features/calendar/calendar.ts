import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';
import { ModalComponent } from '../../shared/components/modal/modal';
import { FormFieldComponent } from '../../shared/components/form-field/form-field';

export type CalendarEventType =
  | 'wedding'
  | 'pre-wedding'
  | 'consultation'
  | 'delivery'
  | 'payment';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  type: CalendarEventType;
  client: string;
  location: string;
  notes?: string;
}

interface CalendarDay {
  date: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  events: CalendarEvent[];
}

const EVENT_TYPES: { value: CalendarEventType; label: string; color: string }[] = [
  { value: 'wedding', label: 'Wedding Shoot', color: 'var(--wf-champagne)' },
  { value: 'pre-wedding', label: 'Pre-Wedding', color: 'var(--wf-sage)' },
  { value: 'consultation', label: 'Consultation', color: 'var(--wf-info)' },
  { value: 'delivery', label: 'Delivery', color: 'var(--wf-success)' },
  { value: 'payment', label: 'Payment Due', color: 'var(--wf-warning)' },
];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function seedEvents(): CalendarEvent[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const day = (offset: number) => toIsoDate(new Date(y, m, Math.min(28, Math.max(1, now.getDate() + offset))));

  return [
    {
      id: 'ev-1',
      title: 'Al-Farsi Wedding Ceremony',
      date: day(2),
      time: '16:00',
      type: 'wedding',
      client: 'Nora Al-Farsi',
      location: 'Burj Al Arab Terrace',
      notes: 'Full crew (3 photographers, 2 videographers)',
    },
    {
      id: 'ev-2',
      title: 'Haddad Pre-Wedding Shoot',
      date: day(5),
      time: '07:30',
      type: 'pre-wedding',
      client: 'Sara & Omar Haddad',
      location: 'Al Qudra Desert',
      notes: 'Golden hour session, bring drone',
    },
    {
      id: 'ev-3',
      title: 'Package Consultation',
      date: day(0),
      time: '14:00',
      type: 'consultation',
      client: 'Layla & Tariq',
      location: 'Lumiere Studio',
    },
    {
      id: 'ev-4',
      title: 'Final Album Delivery',
      date: day(7),
      time: '11:00',
      type: 'delivery',
      client: 'Lumina Retail Group',
      location: 'Client Office',
    },
    {
      id: 'ev-5',
      title: '50% Milestone Payment',
      date: day(3),
      time: '10:00',
      type: 'payment',
      client: 'Cedar & Co. Law',
      location: 'Online Invoice',
    },
  ];
}

@Component({
  selector: 'wf-calendar',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, LucideDynamicIcon, ModalComponent, FormFieldComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Calendar</h1>
          <p class="wf-page-sub">Schedule shoots, consultations, deliveries, and payment milestones</p>
        </div>
        <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
          <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New event
        </button>
      </header>

      <div class="wf-cal-toolbar">
        <div class="wf-cal-nav">
          <button type="button" class="wf-btn" (click)="prevMonth()" aria-label="Previous month">
            <svg lucideIcon="arrow-left" [size]="16" aria-hidden="true" />
          </button>
          <h2 class="wf-cal-month">{{ currentMonthLabel() }}</h2>
          <button type="button" class="wf-btn" (click)="nextMonth()" aria-label="Next month">
            <svg lucideIcon="arrow-right" [size]="16" aria-hidden="true" />
          </button>
          <button type="button" class="wf-btn" (click)="goToday()">Today</button>
        </div>

        <div class="wf-cal-filters">
          <select
            class="wf-input wf-select"
            [value]="typeFilter()"
            (change)="typeFilter.set($any($event.target).value)"
            aria-label="Filter by event type"
          >
            <option value="">All event types</option>
            @for (t of eventTypes; track t.value) {
              <option [value]="t.value">{{ t.label }}</option>
            }
          </select>
        </div>
      </div>

      <div class="wf-cal-layout">
        <section class="wf-cal-grid-wrap">
          <div class="wf-cal-weekdays">
            @for (wd of weekdays; track wd) {
              <div class="wf-cal-weekday">{{ wd }}</div>
            }
          </div>

          <div class="wf-cal-grid">
            @for (day of calendarDays(); track day.date) {
              <div
                class="wf-cal-cell"
                [class.wf-cal-cell--muted]="!day.inCurrentMonth"
                [class.wf-cal-cell--today]="day.isToday"
                [class.wf-cal-cell--dragover]="dragOverDate() === day.date"
                (dragover)="onDragOver($event, day.date)"
                (dragleave)="onDragLeave(day.date)"
                (drop)="onDrop($event, day.date)"
                (click)="openCreate(day.date)"
              >
                <div class="wf-cal-cell__head">
                  <span class="wf-cal-cell__num">{{ day.dayNumber }}</span>
                </div>
                <div class="wf-cal-cell__events">
                  @for (ev of day.events; track ev.id) {
                    <button
                      type="button"
                      class="wf-cal-pill"
                      [style.--pill-color]="colorFor(ev.type)"
                      draggable="true"
                      (dragstart)="onDragStart($event, ev)"
                      (click)="openDetail(ev, $event)"
                    >
                      <span class="wf-cal-pill__dot"></span>
                      <span class="wf-cal-pill__time">{{ ev.time }}</span>
                      <span class="wf-cal-pill__title">{{ ev.title }}</span>
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        </section>

        <aside class="wf-cal-sidebar">
          <h3>Upcoming Events</h3>
          @if (upcomingEvents().length === 0) {
            <p class="wf-cal-empty">No upcoming events match your filter.</p>
          } @else {
            <div class="wf-cal-upcoming">
              @for (ev of upcomingEvents(); track ev.id) {
                <button type="button" class="wf-cal-upcoming__item" (click)="openDetail(ev, $event)">
                  <span class="wf-cal-upcoming__bar" [style.background]="colorFor(ev.type)"></span>
                  <div class="wf-cal-upcoming__body">
                    <strong>{{ ev.title }}</strong>
                    <span>{{ ev.date | date:'MMM d, y' }} · {{ ev.time }}</span>
                    <small>{{ ev.client }} · {{ ev.location }}</small>
                  </div>
                </button>
              }
            </div>
          }
        </aside>
      </div>

      <wf-modal [open]="createOpen()" title="New Calendar Event" (close)="createOpen.set(false)">
        <form [formGroup]="eventForm" (ngSubmit)="saveEvent()" class="wf-form-stack">
          <wf-form-field label="Event Title" [required]="true">
            <input class="wf-input" formControlName="title" placeholder="e.g., Al-Farsi Wedding Shoot" />
          </wf-form-field>

          <div class="wf-form-row">
            <wf-form-field label="Date" [required]="true">
              <input type="date" class="wf-input" formControlName="date" />
            </wf-form-field>
            <wf-form-field label="Time" [required]="true">
              <input type="time" class="wf-input" formControlName="time" />
            </wf-form-field>
          </div>

          <div class="wf-form-row">
            <wf-form-field label="Event Type" [required]="true">
              <select class="wf-input wf-select" formControlName="type">
                @for (t of eventTypes; track t.value) {
                  <option [value]="t.value">{{ t.label }}</option>
                }
              </select>
            </wf-form-field>
            <wf-form-field label="Client" [required]="true">
              <input class="wf-input" formControlName="client" placeholder="Client name" />
            </wf-form-field>
          </div>

          <wf-form-field label="Location" [required]="true">
            <input class="wf-input" formControlName="location" placeholder="Venue or studio" />
          </wf-form-field>

          <wf-form-field label="Notes">
            <textarea class="wf-input" rows="3" formControlName="notes" placeholder="Crew, gear, or timing notes…"></textarea>
          </wf-form-field>

          <div class="wf-modal-actions">
            <button type="button" class="wf-btn" (click)="createOpen.set(false)">Cancel</button>
            <button type="submit" class="wf-btn wf-btn--primary" [disabled]="eventForm.invalid">Save Event</button>
          </div>
        </form>
      </wf-modal>

      <wf-modal [open]="!!selectedEvent()" [title]="selectedEvent()?.title ?? 'Event Details'" (close)="selectedEvent.set(null)">
        @if (selectedEvent(); as ev) {
          <div class="wf-detail-stack">
            <p><strong>Type:</strong> {{ labelFor(ev.type) }}</p>
            <p><strong>Date &amp; Time:</strong> {{ ev.date | date:'fullDate' }} at {{ ev.time }}</p>
            <p><strong>Client:</strong> {{ ev.client }}</p>
            <p><strong>Location:</strong> {{ ev.location }}</p>
            @if (ev.notes) {
              <p><strong>Notes:</strong> {{ ev.notes }}</p>
            }
          </div>
          <div modal-footer class="wf-modal-actions">
            <button type="button" class="wf-btn wf-btn--danger" (click)="deleteEvent(ev.id)">Delete</button>
            <button type="button" class="wf-btn" (click)="selectedEvent.set(null)">Close</button>
          </div>
        }
      </wf-modal>
    </div>
  `,
  styles: [`
    .wf-cal-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.25rem;
      padding: 0.75rem 1rem;
      background: var(--wf-surface, #fff);
      border: 1px solid var(--wf-border, #e5e7eb);
      border-radius: 12px;
      flex-wrap: wrap;
    }
    .wf-cal-nav {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .wf-cal-month {
      margin: 0 0.5rem;
      font-size: 1.125rem;
      font-weight: 600;
      min-width: 170px;
      text-align: center;
    }
    .wf-cal-filters {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .wf-cal-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 320px;
      gap: 1.25rem;
      align-items: start;
    }
    @media (max-width: 1080px) {
      .wf-cal-layout {
        grid-template-columns: 1fr;
      }
    }
    .wf-cal-grid-wrap {
      background: var(--wf-surface, #fff);
      border: 1px solid var(--wf-border, #e5e7eb);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }
    .wf-cal-weekdays {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      border-bottom: 1px solid var(--wf-border, #e5e7eb);
      background: var(--wf-surface-subtle, #f8fafc);
    }
    .wf-cal-weekday {
      padding: 0.7rem 0.5rem;
      text-align: center;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--wf-text-muted, #6b7280);
    }
    .wf-cal-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
    }
    .wf-cal-cell {
      min-width: 0;
      min-height: 112px;
      padding: 0.5rem;
      border-right: 1px solid var(--wf-border, #e5e7eb);
      border-bottom: 1px solid var(--wf-border, #e5e7eb);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      transition: background 0.15s ease;
    }
    .wf-cal-cell:nth-child(7n) {
      border-right: none;
    }
    .wf-cal-cell:hover {
      background: var(--wf-surface-subtle, #f8fafc);
    }
    .wf-cal-cell--muted {
      background: rgba(248, 250, 252, 0.6);
      opacity: 0.55;
    }
    .wf-cal-cell--today {
      background: rgba(212, 175, 55, 0.08);
    }
    .wf-cal-cell--dragover {
      background: rgba(212, 175, 55, 0.16);
      outline: 2px dashed var(--wf-champagne, #b8860b);
      outline-offset: -2px;
    }
    .wf-cal-cell__head {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .wf-cal-cell--today .wf-cal-cell__num {
      background: var(--wf-champagne, #b8860b);
      color: #fff;
      border-radius: 999px;
      width: 24px;
      height: 24px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .wf-cal-cell__num {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--wf-text, #111827);
    }
    .wf-cal-cell__events {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      min-width: 0;
    }
    .wf-cal-pill {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      width: 100%;
      min-width: 0;
      text-align: left;
      padding: 0.24rem 0.45rem;
      border-radius: 6px;
      border: 1px solid var(--wf-border, #e5e7eb);
      border-left: 3px solid var(--pill-color, var(--wf-champagne));
      background: var(--wf-surface, #fff);
      font-size: 0.72rem;
      line-height: 1.2;
      cursor: pointer;
      overflow: hidden;
      transition: transform 0.12s ease, box-shadow 0.12s ease;
    }
    .wf-cal-pill:hover {
      transform: translateY(-1px);
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
    }
    .wf-cal-pill__dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: var(--pill-color, var(--wf-champagne));
      flex-shrink: 0;
    }
    .wf-cal-pill__time {
      color: var(--wf-text-muted, #6b7280);
      font-weight: 500;
      flex-shrink: 0;
    }
    .wf-cal-pill__title {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-weight: 600;
      color: var(--wf-text, #111827);
    }
    .wf-cal-sidebar {
      background: var(--wf-surface, #fff);
      border: 1px solid var(--wf-border, #e5e7eb);
      border-radius: 12px;
      padding: 1.1rem;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }
    .wf-cal-sidebar h3 {
      margin: 0 0 0.85rem;
      font-size: 1rem;
      font-weight: 600;
    }
    .wf-cal-empty {
      font-size: 0.85rem;
      color: var(--wf-text-muted, #6b7280);
      margin: 0;
    }
    .wf-cal-upcoming {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }
    .wf-cal-upcoming__item {
      display: flex;
      align-items: stretch;
      gap: 0.7rem;
      padding: 0.7rem;
      border-radius: 10px;
      border: 1px solid var(--wf-border, #e5e7eb);
      background: var(--wf-surface-subtle, #f9fafb);
      text-align: left;
      cursor: pointer;
      width: 100%;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .wf-cal-upcoming__item:hover {
      background: var(--wf-surface, #fff);
      border-color: var(--wf-champagne, #b8860b);
    }
    .wf-cal-upcoming__bar {
      width: 4px;
      border-radius: 4px;
      flex-shrink: 0;
    }
    .wf-cal-upcoming__body {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      font-size: 0.82rem;
      min-width: 0;
    }
    .wf-cal-upcoming__body strong {
      font-weight: 600;
      color: var(--wf-text, #111827);
    }
    .wf-cal-upcoming__body span {
      color: var(--wf-text-muted, #4b5563);
    }
    .wf-cal-upcoming__body small {
      color: var(--wf-text-muted, #6b7280);
    }
    .wf-form-stack, .wf-detail-stack {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .wf-form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .wf-modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 0.5rem;
    }
  `],
})
export class CalendarPage {
  private readonly fb = inject(FormBuilder);

  protected readonly weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  protected readonly eventTypes = EVENT_TYPES;

  protected readonly viewDate = signal(new Date());
  protected readonly typeFilter = signal<string>('');
  protected readonly events = signal<CalendarEvent[]>(seedEvents());
  protected readonly createOpen = signal(false);
  protected readonly selectedEvent = signal<CalendarEvent | null>(null);
  protected readonly dragOverDate = signal<string | null>(null);
  private draggingEventId: string | null = null;

  protected readonly eventForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    date: [toIsoDate(new Date()), Validators.required],
    time: ['10:00', Validators.required],
    type: ['wedding' as CalendarEventType, Validators.required],
    client: ['', Validators.required],
    location: ['', Validators.required],
    notes: [''],
  });

  protected readonly currentMonthLabel = computed(() =>
    this.viewDate().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  );

  protected readonly filteredEvents = computed(() => {
    const filter = this.typeFilter();
    return this.events().filter((ev) => !filter || ev.type === filter);
  });

  protected readonly calendarDays = computed<CalendarDay[]>(() => {
    const current = this.viewDate();
    const year = current.getFullYear();
    const month = current.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);
    const todayIso = toIsoDate(new Date());

    const byDate = new Map<string, CalendarEvent[]>();
    for (const ev of this.filteredEvents()) {
      const list = byDate.get(ev.date) ?? [];
      list.push(ev);
      byDate.set(ev.date, list);
    }

    const days: CalendarDay[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const iso = toIsoDate(d);
      days.push({
        date: iso,
        dayNumber: d.getDate(),
        inCurrentMonth: d.getMonth() === month,
        isToday: iso === todayIso,
        events: (byDate.get(iso) ?? []).sort((a, b) => a.time.localeCompare(b.time)),
      });
    }
    return days;
  });

  protected readonly upcomingEvents = computed(() => {
    const todayIso = toIsoDate(new Date());
    return this.filteredEvents()
      .filter((ev) => ev.date >= todayIso)
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
      .slice(0, 6);
  });

  protected prevMonth(): void {
    const d = this.viewDate();
    this.viewDate.set(new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  protected nextMonth(): void {
    const d = this.viewDate();
    this.viewDate.set(new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  protected goToday(): void {
    this.viewDate.set(new Date());
  }

  protected openCreate(date?: string): void {
    this.eventForm.reset({
      title: '',
      date: date ?? toIsoDate(new Date()),
      time: '10:00',
      type: 'wedding',
      client: '',
      location: '',
      notes: '',
    });
    this.createOpen.set(true);
  }

  protected saveEvent(): void {
    if (this.eventForm.invalid) return;
    const val = this.eventForm.getRawValue();
    const newEvent: CalendarEvent = {
      id: `ev-${Date.now()}`,
      ...val,
    };
    this.events.update((list) => [...list, newEvent]);
    this.createOpen.set(false);
  }

  protected openDetail(ev: CalendarEvent, event: Event): void {
    event.stopPropagation();
    this.selectedEvent.set(ev);
  }

  protected deleteEvent(id: string): void {
    this.events.update((list) => list.filter((e) => e.id !== id));
    this.selectedEvent.set(null);
  }

  protected onDragStart(event: DragEvent, ev: CalendarEvent): void {
    this.draggingEventId = ev.id;
    event.dataTransfer?.setData('text/plain', ev.id);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
  }

  protected onDragOver(event: DragEvent, date: string): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    if (this.dragOverDate() !== date) {
      this.dragOverDate.set(date);
    }
  }

  protected onDragLeave(date: string): void {
    if (this.dragOverDate() === date) {
      this.dragOverDate.set(null);
    }
  }

  protected onDrop(event: DragEvent, targetDate: string): void {
    event.preventDefault();
    this.dragOverDate.set(null);
    const id = this.draggingEventId || event.dataTransfer?.getData('text/plain');
    this.draggingEventId = null;
    if (!id) return;

    this.events.update((list) =>
      list.map((ev) => (ev.id === id ? { ...ev, date: targetDate } : ev)),
    );
  }

  protected colorFor(type: CalendarEventType): string {
    return EVENT_TYPES.find((t) => t.value === type)?.color ?? 'var(--wf-champagne)';
  }

  protected labelFor(type: CalendarEventType): string {
    return EVENT_TYPES.find((t) => t.value === type)?.label ?? type;
  }
}
