import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import type { TimelineType } from '../../../core/models/crm.models';

const TYPE_META: Record<TimelineType, { label: string; color: string; icon: string }> = {
  booking: { label: 'Booking', color: 'var(--wf-info)', icon: 'calendar-check' },
  payment: { label: 'Payment', color: 'var(--wf-success)', icon: 'credit-card' },
  project: { label: 'Project', color: 'var(--wf-sage)', icon: 'folder-kanban' },
  communication: { label: 'Communication', color: 'var(--wf-champagne)', icon: 'messages-square' },
  milestone: { label: 'Milestone', color: 'var(--wf-warning)', icon: 'milestone' },
  lead: { label: 'Lead', color: 'var(--wf-danger)', icon: 'user-round-search' },
};

const TYPES = Object.keys(TYPE_META) as TimelineType[];

@Component({
  selector: 'wf-customer-history',
  imports: [DatePipe, LucideDynamicIcon],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Customer History</h1>
          <p class="wf-page-sub">{{ filtered().length }} events · unified activity across customers</p>
        </div>
        <button type="button" class="wf-btn" (click)="exportCsv()">
          <svg lucideIcon="download" [size]="15" aria-hidden="true" /> Export
        </button>
      </header>

      <div class="wf-filterbar">
        <input class="wf-input" placeholder="Search events…" [value]="query()" (input)="query.set($any($event.target).value)" aria-label="Search history" />
        <select class="wf-input wf-select" [value]="typeFilter()" (change)="typeFilter.set($any($event.target).value)">
          <option value="">All types</option>
          @for (t of types; track t) { <option [value]="t">{{ typeMeta[t].label }}</option> }
        </select>
        <select class="wf-input wf-select" [value]="actorFilter()" (change)="actorFilter.set($any($event.target).value)">
          <option value="">All actors</option>
          @for (a of actors(); track a) { <option [value]="a">{{ a }}</option> }
        </select>
      </div>

      <section class="wf-card wf-timeline-card">
        @for (ev of filtered(); track ev.id) {
          <article class="wf-hist-item">
            <span class="wf-hist-icon" [style.background]="typeMeta[ev.type].color + '1a'" [style.color]="typeMeta[ev.type].color">
              <svg lucideIcon="{{ typeMeta[ev.type].icon }}" [size]="16" aria-hidden="true" />
            </span>
            <div class="wf-hist-body">
              <div class="wf-hist-head">
                <strong>{{ ev.title }}</strong>
                <span class="wf-badge wf-badge--neutral">{{ typeMeta[ev.type].label }}</span>
              </div>
              @if (ev.description) { <p>{{ ev.description }}</p> }
              <div class="wf-hist-meta">
                <time>{{ ev.date | date:'medium' }}</time>
                @if (ev.actor) { <span>· {{ ev.actor }}</span> }
              </div>
            </div>
          </article>
        } @empty {
          <div class="wf-empty-state"><p>No history matches your filters.</p></div>
        }
      </section>
    </div>
  `,
  styles: `
    .wf-filterbar {
      display: flex;
      gap: var(--wf-space-3);
      margin-bottom: var(--wf-space-4);
      flex-wrap: wrap;
      .wf-input { max-width: 240px; }
      .wf-select { cursor: pointer; width: auto; }
    }

    .wf-timeline-card { padding: var(--wf-space-2) var(--wf-space-5); }

    .wf-hist-item {
      display: flex;
      gap: var(--wf-space-4);
      padding: var(--wf-space-4) 0;
      border-bottom: 1px solid var(--wf-line);
      &:last-child { border-bottom: none; }
    }

    .wf-hist-icon {
      width: 38px;
      height: 38px;
      border-radius: var(--wf-radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .wf-hist-body { flex: 1; }

    .wf-hist-head {
      display: flex;
      align-items: center;
      gap: var(--wf-space-2);
      flex-wrap: wrap;
      strong { font-size: var(--wf-text-sm); }
    }

    .wf-hist-body p { margin: 4px 0; font-size: var(--wf-text-sm); color: var(--wf-ink-muted); }

    .wf-hist-meta {
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-faint);
    }
  `,
})
export class CustomerHistoryPage {
  protected readonly crm = inject(CrmService);
  protected readonly types = TYPES;
  protected readonly typeMeta = TYPE_META;

  protected readonly query = signal('');
  protected readonly typeFilter = signal('');
  protected readonly actorFilter = signal('');

  protected readonly actors = computed(() =>
    [...new Set(this.crm.timeline().map((t) => t.actor).filter((a): a is string => !!a))],
  );

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const t = this.typeFilter();
    const a = this.actorFilter();
    return [...this.crm.timeline()]
      .sort((x, y) => y.date.localeCompare(x.date))
      .filter((ev) => {
        if (t && ev.type !== t) return false;
        if (a && ev.actor !== a) return false;
        if (q && ![ev.title, ev.description, ev.actor].some((v) => v?.toLowerCase().includes(q))) return false;
        return true;
      });
  });

  protected exportCsv(): void {
    const header = 'Date,Type,Title,Description,Actor';
    const lines = this.filtered().map((e) =>
      [e.date, TYPE_META[e.type].label, e.title, e.description ?? '', e.actor ?? '']
        .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','),
    );
    const blob = new Blob([header + '\n' + lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customer-history.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
