import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import type { TimelineType } from '../../../core/models/crm.models';

const TYPE_META: Record<TimelineType, { label: string; color: string; icon: string }> = {
  booking: { label: 'Bookings', color: 'var(--wf-info)', icon: 'calendar-check' },
  payment: { label: 'Payments', color: 'var(--wf-success)', icon: 'credit-card' },
  project: { label: 'Projects', color: 'var(--wf-sage)', icon: 'folder-kanban' },
  communication: { label: 'Communication', color: 'var(--wf-champagne)', icon: 'messages-square' },
  milestone: { label: 'Milestones', color: 'var(--wf-warning)', icon: 'milestone' },
  lead: { label: 'Leads', color: 'var(--wf-danger)', icon: 'user-round-search' },
};

const TYPES = Object.keys(TYPE_META) as TimelineType[];

/**
 * Event Timeline — chronological feed of bookings, payments, project
 * milestones, communications and leads for a selected day/week/month.
 */
@Component({
  selector: 'wf-timeline',
  imports: [DatePipe, LucideDynamicIcon],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Event Timeline</h1>
          <p class="wf-page-sub">Chronological view of bookings, payments, milestones and communications</p>
        </div>
      </header>

      <div class="wf-timeline-controls">
        <div class="wf-seg" role="group" aria-label="Time range">
          @for (r of ranges; track r.id) {
            <button type="button" class="wf-seg__btn" [class.wf-seg__btn--active]="range() === r.id" (click)="range.set(r.id)">{{ r.label }}</button>
          }
        </div>
        <div class="wf-type-chips">
          @for (t of types; track t) {
            <button
              type="button"
              class="wf-chip"
              [class.wf-chip--active]="activeTypes().has(t)"
              [style.--chip-color]="typeMeta[t].color"
              (click)="toggleType(t)"
            >
              {{ typeMeta[t].label }}
            </button>
          }
        </div>
      </div>

      <div class="wf-timeline-layout">
        <section class="wf-card wf-timeline-list">
          @for (group of grouped(); track group.label) {
            <h3 class="wf-tl-day">{{ group.label }}</h3>
            @for (ev of group.events; track ev.id) {
              <article class="wf-tl-row">
                <span class="wf-tl-icon" [style.background]="typeMeta[ev.type].color + '1a'" [style.color]="typeMeta[ev.type].color">
                  <svg lucideIcon="{{ typeMeta[ev.type].icon }}" [size]="15" aria-hidden="true" />
                </span>
                <div class="wf-tl-content">
                  <div class="wf-tl-head">
                    <strong>{{ ev.title }}</strong>
                    <time>{{ ev.date | date:'shortTime' }}</time>
                  </div>
                  @if (ev.description) { <p>{{ ev.description }}</p> }
                  @if (ev.actor) { <span class="wf-muted">{{ ev.actor }}</span> }
                </div>
              </article>
            }
          } @empty {
            <div class="wf-empty-state"><p>No events in this range. Try widening the filter.</p></div>
          }
        </section>

        <aside class="wf-card wf-timeline-side">
          <h3>Upcoming key dates</h3>
          @for (b of upcomingBookings(); track b.id) {
            <div class="wf-mini-row">
              <div>
                <strong>{{ b.clientName }}</strong>
                <span>{{ b.service }} · {{ b.date | date:'mediumDate' }}</span>
              </div>
              <span class="wf-badge" [class]="'wf-badge ' + bkBadge(b.status)">{{ b.status }}</span>
            </div>
          } @empty { <p class="wf-muted">No upcoming bookings.</p> }
        </aside>
      </div>
    </div>
  `,
  styles: `
    .wf-timeline-controls {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--wf-space-4);
      margin-bottom: var(--wf-space-5);
      flex-wrap: wrap;
    }

    .wf-seg {
      display: inline-flex; background: var(--wf-ivory-deep);
      border: 1px solid var(--wf-line); border-radius: var(--wf-radius-md); padding: 3px;
    }
    .wf-seg__btn {
      padding: 6px 14px; border: none; border-radius: var(--wf-radius-sm);
      background: transparent; font-size: var(--wf-text-sm); font-weight: 600;
      color: var(--wf-ink-muted); cursor: pointer;
      &--active { background: var(--wf-surface); color: var(--wf-ink); box-shadow: var(--wf-shadow-sm); }
    }

    .wf-type-chips { display: flex; gap: var(--wf-space-2); flex-wrap: wrap; }

    .wf-chip {
      padding: 5px 12px;
      border: 1px solid var(--wf-line);
      border-radius: 999px;
      background: var(--wf-surface);
      font-size: var(--wf-text-xs);
      font-weight: 600;
      color: var(--wf-ink-muted);
      cursor: pointer;
      transition: all 0.12s ease;

      &::before {
        content: '';
        display: inline-block;
        width: 7px; height: 7px;
        border-radius: 50%;
        background: var(--chip-color);
        margin-right: 6px;
      }

      &--active {
        border-color: var(--chip-color);
        color: var(--wf-ink);
        background: color-mix(in srgb, var(--chip-color) 8%, var(--wf-surface));
      }
    }

    .wf-timeline-layout {
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: var(--wf-space-4);
      align-items: start;
    }
    @media (max-width: 960px) { .wf-timeline-layout { grid-template-columns: 1fr; } }

    .wf-timeline-list { padding: var(--wf-space-4) var(--wf-space-5); }
    .wf-timeline-side { padding: var(--wf-space-4) var(--wf-space-5); position: sticky; top: var(--wf-space-5); }
    .wf-timeline-side h3, .wf-tl-day { font-size: var(--wf-text-md); margin: 0 0 var(--wf-space-3); }
    .wf-tl-day { margin-top: var(--wf-space-4); color: var(--wf-sage-deep); }
    .wf-tl-day:first-child { margin-top: 0; }

    .wf-tl-row {
      display: flex;
      gap: var(--wf-space-3);
      padding: var(--wf-space-3) 0;
      border-bottom: 1px solid var(--wf-line);
      &:last-child { border-bottom: none; }
    }

    .wf-tl-icon {
      width: 34px; height: 34px;
      border-radius: var(--wf-radius-md);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }

    .wf-tl-content { flex: 1; }
    .wf-tl-head { display: flex; justify-content: space-between; gap: var(--wf-space-3); align-items: baseline; }
    .wf-tl-head time { font-size: var(--wf-text-xs); color: var(--wf-ink-faint); white-space: nowrap; }
    .wf-tl-content p { margin: 2px 0; font-size: var(--wf-text-sm); color: var(--wf-ink-muted); }
    .wf-muted { color: var(--wf-ink-muted); font-size: var(--wf-text-xs); }

    .wf-mini-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: var(--wf-space-3) 0; border-bottom: 1px solid var(--wf-line);
      &:last-child { border-bottom: none; }
      div { display: flex; flex-direction: column; gap: 2px; }
      span:last-child { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); }
      strong { font-size: var(--wf-text-sm); }
    }
  `,
})
export class TimelinePage {
  protected readonly crm = inject(CrmService);
  protected readonly types = TYPES;
  protected readonly typeMeta = TYPE_META;
  protected readonly range = signal<'7d' | '30d' | 'all'>('30d');
  protected readonly ranges = [
    { id: '7d' as const, label: '7 days' },
    { id: '30d' as const, label: '30 days' },
    { id: 'all' as const, label: 'All' },
  ];
  protected readonly activeTypes = signal<Set<TimelineType>>(new Set(TYPES));

  protected toggleType(t: TimelineType): void {
    this.activeTypes.update((set) => {
      const next = new Set(set);
      if (next.has(t)) next.delete(t); else next.add(t);
      return next;
    });
  }

  protected readonly filtered = computed(() => {
    const days = this.range() === '7d' ? 7 : this.range() === '30d' ? 30 : 99999;
    const cutoff = Date.now() - days * 86400000;
    const types = this.activeTypes();
    return this.crm.timeline()
      .filter((e) => types.has(e.type) && new Date(e.date).getTime() >= cutoff)
      .sort((a, b) => b.date.localeCompare(a.date));
  });

  protected readonly grouped = computed(() => {
    const map = new Map<string, { label: string; events: ReturnType<CrmService['timeline']> }>();
    for (const ev of this.filtered()) {
      const d = new Date(ev.date);
      const label = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      if (!map.has(label)) map.set(label, { label, events: [] });
      map.get(label)!.events.push(ev);
    }
    return [...map.values()];
  });

  protected readonly upcomingBookings = computed(() => {
    const today = new Date().toISOString().slice(0, 10);
    return this.crm.bookings()
      .filter((b) => b.date >= today && b.status !== 'cancelled')
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);
  });

  protected bkBadge(s: string): string {
    return s === 'confirmed' ? 'wf-badge--success' : s === 'pending' ? 'wf-badge--warning' : s === 'completed' ? 'wf-badge--info' : 'wf-badge--danger';
  }
}
