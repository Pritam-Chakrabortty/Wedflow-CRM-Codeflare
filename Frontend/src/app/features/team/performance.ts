import { Component } from '@angular/core';
import { ChartComponent } from '../../shared/components/chart/chart';
import { AiNoteComponent } from '../../shared/components/ai-note/ai-note';
import type { ChartConfiguration } from 'chart.js';

interface PerfRow {
  name: string;
  role: string;
  tasksDone: number;
  tasksTotal: number;
  hours: number;
  rating: number;
}

/** Team performance analytics: workload, output, ratings. */
@Component({
  selector: 'wf-performance',
  imports: [ChartComponent, AiNoteComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Performance Analytics</h1>
          <p class="wf-page-sub">Team output, workload balance and delivery metrics — Q4 2026</p>
        </div>
      </header>

      <div class="wf-perf-grid">
        <section class="wf-card">
          <header class="wf-card-head"><h2>Task completion</h2><span class="wf-card-sub">done vs total</span></header>
          <wf-chart [configuration]="completionConfig" [height]="260" ariaLabel="Task completion" />
        </section>
        <section class="wf-card">
          <header class="wf-card-head"><h2>Hours logged</h2><span class="wf-card-sub">this month</span></header>
          <wf-chart [configuration]="hoursConfig" [height]="260" ariaLabel="Hours logged" />
        </section>
      </div>

      <section class="wf-card">
        <header class="wf-card-head"><h2>Team scorecard</h2></header>
        <table class="wf-table">
          <thead><tr><th>Member</th><th>Role</th><th class="num">Tasks done</th><th class="num">Completion</th><th class="num">Hours</th><th class="num">Rating</th></tr></thead>
          <tbody>
            @for (r of rows; track r.name) {
              <tr>
                <td><strong>{{ r.name }}</strong></td>
                <td>{{ r.role }}</td>
                <td class="num">{{ r.tasksDone }}/{{ r.tasksTotal }}</td>
                <td class="num">{{ pct(r.tasksDone / r.tasksTotal) }}</td>
                <td class="num">{{ r.hours }}h</td>
                <td class="num"><span class="wf-badge" [class]="r.rating >= 4.5 ? 'wf-badge wf-badge--success' : r.rating >= 4 ? 'wf-badge wf-badge--info' : 'wf-badge wf-badge--warning'">{{ r.rating.toFixed(1) }} ★</span></td>
              </tr>
            }
          </tbody>
        </table>
      </section>

      <wf-ai-note text="WedFlow AI: Omar Farouk has the highest output (94% completion) but also the most logged hours — watch for burnout. Sofia Marino's rating dipped after album delays; a coaching session may help." />
    </div>
  `,
  styles: `
    .wf-perf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); margin-bottom: var(--wf-space-4); }
    .wf-card-head { display: flex; align-items: baseline; justify-content: space-between; padding: var(--wf-space-4) var(--wf-space-5) 0; }
    .wf-card-head h2 { font-size: var(--wf-text-md); font-weight: 600; margin: 0; }
    .wf-card-sub { font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-table { width: 100%; border-collapse: collapse; font-size: var(--wf-text-sm); margin-top: var(--wf-space-3); }
    .wf-table th { text-align: left; padding: var(--wf-space-2) var(--wf-space-5); color: var(--wf-ink-faint); font-weight: 600; font-size: var(--wf-text-xs); text-transform: uppercase; }
    .wf-table td { padding: var(--wf-space-3) var(--wf-space-5); border-top: 1px solid var(--wf-border); }
    .wf-table .num { text-align: right; font-variant-numeric: tabular-nums; }
    @media (max-width: 1100px) { .wf-perf-grid { grid-template-columns: 1fr; } }
  `,
})
export class PerformanceComponent {
  protected readonly rows: PerfRow[] = [
    { name: 'Omar Farouk', role: 'Videographer', tasksDone: 17, tasksTotal: 18, hours: 172, rating: 4.8 },
    { name: 'Maya Chen', role: 'Photographer', tasksDone: 14, tasksTotal: 17, hours: 158, rating: 4.6 },
    { name: 'Ava Rose', role: 'Admin', tasksDone: 22, tasksTotal: 24, hours: 168, rating: 4.9 },
    { name: 'Lina Nasser', role: 'Production Lead', tasksDone: 15, tasksTotal: 19, hours: 161, rating: 4.4 },
    { name: 'Karim Haddad', role: 'Rental Coordinator', tasksDone: 11, tasksTotal: 14, hours: 139, rating: 4.1 },
    { name: 'Rania Khoury', role: 'Sales Executive', tasksDone: 19, tasksTotal: 21, hours: 152, rating: 4.5 },
    { name: 'Sofia Marino', role: 'Designer', tasksDone: 9, tasksTotal: 13, hours: 121, rating: 3.9 },
  ];

  protected readonly completionConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: this.rows.map((r) => r.name.split(' ')[0]),
      datasets: [
        { label: 'Done', data: this.rows.map((r) => r.tasksDone), backgroundColor: '#7d8f69' },
        { label: 'Remaining', data: this.rows.map((r) => r.tasksTotal - r.tasksDone), backgroundColor: '#e4ddd0' },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } },
      scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } },
    },
  };

  protected readonly hoursConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: this.rows.map((r) => r.name.split(' ')[0]),
      datasets: [{
        label: 'Hours',
        data: this.rows.map((r) => r.hours),
        backgroundColor: '#c9a86a',
        borderRadius: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { callback: (v) => `${v}h` } } },
    },
  };

  protected pct(n: number): string {
    return Math.round(n * 100) + '%';
  }
}
