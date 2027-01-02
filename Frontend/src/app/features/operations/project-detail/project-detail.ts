import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import { BUSINESS_CATEGORIES } from '../../../core/navigation/nav.config';
import { AiNoteComponent } from '../../../shared/components/ai-note/ai-note';

@Component({
  selector: 'wf-project-detail',
  imports: [RouterLink, DatePipe, CurrencyPipe, LucideDynamicIcon, AiNoteComponent],
  template: `
    @if (project(); as p) {
      <div class="wf-page">
        <a routerLink="/projects" class="wf-back">
          <svg lucideIcon="arrow-left" [size]="15" aria-hidden="true" /> Back to projects
        </a>

        <header class="wf-page-header">
          <div>
            <h1>{{ p.name }}</h1>
            <p class="wf-page-sub">
              {{ categoryLabel(p.category) }} · {{ p.clientName }} · Manager: {{ p.manager }}
            </p>
          </div>
          <span class="wf-badge" [class]="'wf-badge ' + statusBadge(p.status)">{{ p.status }}</span>
        </header>

        <div class="wf-detail-grid">
          <section class="wf-card">
            <h3>Progress</h3>
            <div class="wf-big-progress">
              <span class="wf-big-progress__num">{{ p.progress }}%</span>
              <div class="wf-progress wf-progress--lg"><div class="wf-progress__bar" [style.width.%]="p.progress"></div></div>
            </div>
            <dl class="wf-kv">
              <dt>Start</dt><dd>{{ p.startDate | date:'mediumDate' }}</dd>
              <dt>End</dt><dd>{{ p.endDate | date:'mediumDate' }}</dd>
              <dt>Tasks</dt><dd>{{ p.tasksDone }} / {{ p.tasksTotal }} done</dd>
            </dl>
          </section>

          <section class="wf-card">
            <h3>Budget</h3>
            <div class="wf-budget">
              <div class="wf-budget__row"><span>Budget</span><strong>{{ p.budget | currency:'AED':'symbol':'0' }}</strong></div>
              <div class="wf-budget__row"><span>Spent</span><strong>{{ p.spent | currency:'AED':'symbol':'0' }}</strong></div>
              <div class="wf-budget__row"><span>Remaining</span><strong>{{ p.budget - p.spent | currency:'AED':'symbol':'0' }}</strong></div>
            </div>
            <div class="wf-progress"><div class="wf-progress__bar" [style.width.%]="budgetPct()" [class.wf-progress__bar--warn]="budgetPct() > 85"></div></div>
            <p class="wf-muted">{{ budgetPct() }}% of budget consumed</p>
          </section>
        </div>

        <wf-ai-note [text]="aiSummary()" />

        <section class="wf-card">
          <h3>Linked bookings</h3>
          @for (b of linkedBookings(); track b.id) {
            <div class="wf-mini-row">
              <div>
                <strong>{{ b.service }}</strong>
                <span>{{ b.ref }} · {{ b.date | date:'mediumDate' }} · {{ b.status }}</span>
              </div>
              <span class="wf-money">{{ b.amount | currency:'AED':'symbol':'0' }}</span>
            </div>
          } @empty { <p class="wf-muted">No bookings linked to this project yet.</p> }
        </section>
      </div>
    } @else {
      <div class="wf-page"><div class="wf-empty-state"><p>Project not found.</p><a routerLink="/projects" class="wf-btn">Back to projects</a></div></div>
    }
  `,
  styles: `
    .wf-back {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: var(--wf-text-sm); color: var(--wf-ink-muted);
      text-decoration: none; margin-bottom: var(--wf-space-3);
      &:hover { color: var(--wf-ink); }
    }
    .wf-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); margin-bottom: var(--wf-space-4); }
    @media (max-width: 900px) { .wf-detail-grid { grid-template-columns: 1fr; } }
    .wf-card h3 { font-size: var(--wf-text-md); margin: 0 0 var(--wf-space-4); }

    .wf-big-progress { display: flex; align-items: center; gap: var(--wf-space-4); margin-bottom: var(--wf-space-4); }
    .wf-big-progress__num { font-size: 2rem; font-weight: 700; font-family: var(--wf-font-display); color: var(--wf-sage-deep); }
    .wf-progress--lg { flex: 1; height: 10px; }

    .wf-progress {
      height: 6px; background: var(--wf-ivory-deep); border-radius: 999px; overflow: hidden; margin: var(--wf-space-2) 0;
    }
    .wf-progress__bar { height: 100%; background: var(--wf-sage); border-radius: 999px; transition: width 0.4s ease; }
    .wf-progress__bar--warn { background: var(--wf-warning); }

    .wf-kv {
      display: grid; grid-template-columns: 110px 1fr; gap: var(--wf-space-2) var(--wf-space-4);
      font-size: var(--wf-text-sm); margin: 0;
      dt { color: var(--wf-ink-muted); font-weight: 600; }
      dd { margin: 0; }
    }

    .wf-budget { display: flex; flex-direction: column; gap: var(--wf-space-2); margin-bottom: var(--wf-space-3); }
    .wf-budget__row { display: flex; justify-content: space-between; font-size: var(--wf-text-sm);
      span { color: var(--wf-ink-muted); }
    }
    .wf-muted { color: var(--wf-ink-muted); font-size: var(--wf-text-sm); }

    .wf-mini-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: var(--wf-space-3) 0; border-bottom: 1px solid var(--wf-line);
      &:last-child { border-bottom: none; }
      div { display: flex; flex-direction: column; gap: 2px; }
      span:last-child { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); text-transform: capitalize; }
      strong { font-size: var(--wf-text-sm); }
    }
    .wf-money { font-weight: 700; color: var(--wf-sage-deep); }
  `,
})
export class ProjectDetailPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly crm = inject(CrmService);

  protected readonly project = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? this.crm.projectById(id) : undefined;
  });

  protected readonly linkedBookings = computed(() => {
    const p = this.project();
    if (!p) return [];
    return this.crm.bookings().filter((b) => b.date >= p.startDate && b.date <= p.endDate);
  });

  protected categoryLabel(id: string): string {
    return BUSINESS_CATEGORIES.find((c) => c.id === id)?.label ?? id;
  }

  protected statusBadge(s: string): string {
    return s === 'completed' ? 'wf-badge--success' : s === 'in-progress' ? 'wf-badge--info' : s === 'on-hold' ? 'wf-badge--warning' : 'wf-badge--neutral';
  }

  protected budgetPct(): number {
    const p = this.project();
    return p && p.budget > 0 ? Math.min(100, Math.round((p.spent / p.budget) * 100)) : 0;
  }

  protected aiSummary(): string {
    const p = this.project();
    if (!p) return '';
    const remaining = p.budget - p.spent;
    const pace = p.progress;
    const budgetPace = this.budgetPct();
    if (budgetPace > pace + 15) {
      return `WedFlow AI: "${p.name}" is spending faster than progress (${budgetPace}% budget used vs ${pace}% complete). Recommend reviewing vendor costs or re-scoping deliverables with ${p.clientName}.`;
    }
    if (pace > 80 && p.status !== 'completed') {
      return `WedFlow AI: "${p.name}" is ${pace}% complete with AED ${remaining.toLocaleString()} remaining. On track for on-time delivery — prepare the final client handover checklist.`;
    }
    return `WedFlow AI: "${p.name}" is progressing steadily at ${pace}%. AED ${remaining.toLocaleString()} budget remaining. No intervention needed this week.`;
  }
}
