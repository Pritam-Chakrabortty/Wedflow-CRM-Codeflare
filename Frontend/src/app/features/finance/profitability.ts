import { Component } from '@angular/core';
import { ChartComponent } from '../../shared/components/chart/chart';
import { AiNoteComponent } from '../../shared/components/ai-note/ai-note';
import type { ChartConfiguration } from 'chart.js';

interface ProfitRow {
  project: string;
  category: string;
  revenue: number;
  cost: number;
  margin: number;
  status: string;
}

/** Profitability analytics: margin by category, project P&L table. */
@Component({
  selector: 'wf-profitability',
  imports: [ChartComponent, AiNoteComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Profitability</h1>
          <p class="wf-page-sub">Margin analysis across projects and business lines</p>
        </div>
      </header>

      <section class="wf-card wf-profit-main">
        <header class="wf-card-head">
          <h2>Margin by business line</h2>
          <span class="wf-card-sub">Gross margin % · YTD</span>
        </header>
        <wf-chart [configuration]="marginConfig" [height]="280" ariaLabel="Profit margin by category" />
      </section>

      <section class="wf-card">
        <header class="wf-card-head"><h2>Project P&L</h2><span class="wf-card-sub">Top engagements</span></header>
        <table class="wf-table">
          <thead><tr><th>Project</th><th>Category</th><th class="num">Revenue</th><th class="num">Cost</th><th class="num">Margin</th><th class="num">Margin %</th><th>Status</th></tr></thead>
          <tbody>
            @for (r of rows; track r.project) {
              <tr>
                <td><strong>{{ r.project }}</strong></td>
                <td>{{ r.category }}</td>
                <td class="num">{{ fmt(r.revenue) }}</td>
                <td class="num">{{ fmt(r.cost) }}</td>
                <td class="num">{{ fmt(r.margin) }}</td>
                <td class="num"><span class="wf-badge" [class]="r.margin / r.revenue > 0.35 ? 'wf-badge wf-badge--success' : 'wf-badge wf-badge--warning'">{{ pct(r.margin / r.revenue) }}</span></td>
                <td><span class="wf-badge" [class]="r.status === 'Active' ? 'wf-badge wf-badge--info' : 'wf-badge wf-badge--neutral'">{{ r.status }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </section>

      <wf-ai-note text="WedFlow AI: Wedding Studio shoots deliver the highest margin (58% avg) while venue packages carry thin 22% margins — consider repricing minimum venue spend or bundling coordination fees." />
    </div>
  `,
  styles: `
    .wf-profit-main { margin-bottom: var(--wf-space-4); }
    .wf-card-head { display: flex; align-items: baseline; justify-content: space-between; padding: var(--wf-space-4) var(--wf-space-5) 0; }
    .wf-card-head h2 { font-size: var(--wf-text-md); font-weight: 600; margin: 0; }
    .wf-card-sub { font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-table { width: 100%; border-collapse: collapse; font-size: var(--wf-text-sm); margin-top: var(--wf-space-3); }
    .wf-table th { text-align: left; padding: var(--wf-space-2) var(--wf-space-5); color: var(--wf-ink-faint); font-weight: 600; font-size: var(--wf-text-xs); text-transform: uppercase; }
    .wf-table td { padding: var(--wf-space-3) var(--wf-space-5); border-top: 1px solid var(--wf-border); }
    .wf-table .num { text-align: right; font-variant-numeric: tabular-nums; }
  `,
})
export class ProfitabilityComponent {
  protected readonly rows: ProfitRow[] = [
    { project: 'Palace Wedding — Noor & Fahad', category: 'Planning', revenue: 85000, cost: 41000, margin: 44000, status: 'Active' },
    { project: 'Al Noor Ramadan film', category: 'Videography', revenue: 62000, cost: 24800, margin: 37200, status: 'Active' },
    { project: 'Sara & Omar album package', category: 'Studio', revenue: 18500, cost: 6800, margin: 11700, status: 'Delivered' },
    { project: 'Lumina Retail launch', category: 'Production', revenue: 54000, cost: 31200, margin: 22800, status: 'Active' },
    { project: 'City Walk venue — NYE gala', category: 'Venue', revenue: 60000, cost: 46800, margin: 13200, status: 'Active' },
    { project: 'Desert iftar package', category: 'Rental', revenue: 22500, cost: 11700, margin: 10800, status: 'Delivered' },
  ];

  protected readonly marginConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: ['Planning', 'Videography', 'Studio', 'Production', 'Venue', 'Rental'],
      datasets: [{
        label: 'Gross margin %',
        data: [52, 60, 63, 42, 22, 48],
        backgroundColor: ['#7d8f69', '#8fa3c8', '#c9a86a', '#a8b5a0', '#c98a8a', '#b0a8c9'],
        borderRadius: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: { x: { beginAtZero: true, max: 100, ticks: { callback: (v) => `${v}%` } } },
    },
  };

  protected fmt(n: number): string {
    return 'AED ' + n.toLocaleString('en-US');
  }
  protected pct(n: number): string {
    return Math.round(n * 100) + '%';
  }
}
