import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { ChartComponent } from '../../shared/components/chart/chart';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card';
import { AiNoteComponent } from '../../shared/components/ai-note/ai-note';
import { WorkspaceDataService, type Row } from '../../core/services/workspace-data.service';
import type { ChartConfiguration } from 'chart.js';

/** Financial overview: KPIs, cash-flow chart, expense mix, recent payments. */
@Component({
  selector: 'wf-finance-dashboard',
  imports: [RouterLink, LucideDynamicIcon, ChartComponent, StatCardComponent, AiNoteComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Finance Overview</h1>
          <p class="wf-page-sub">Cash position, receivables and payables — all business lines</p>
        </div>
        <div class="wf-header-actions">
          <button type="button" class="wf-btn" (click)="exportSummary()">
            <svg lucideIcon="download" [size]="15" aria-hidden="true" /> Export report
          </button>
          <button type="button" class="wf-btn wf-btn--primary" (click)="openInvoice()">
            <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New invoice
          </button>
        </div>
      </header>

      @if (loading()) {
        <div class="wf-kpi-grid">
          @for (i of [1,2,3,4,5,6]; track i) { <div class="wf-skeleton wf-skeleton--card"></div> }
        </div>
      } @else {
        <div class="wf-kpi-grid">
          <wf-stat-card icon="banknote" [value]="fmt(totalRevenue())" label="Revenue (MTD)" [delta]="12.4" deltaLabel="vs last month" />
          <wf-stat-card icon="receipt" [value]="fmt(totalExpenses())" label="Expenses (MTD)" [delta]="-3.1" deltaLabel="vs last month" />
          <wf-stat-card icon="trending-up" [value]="fmt(netProfit())" label="Net profit" [delta]="18.7" deltaLabel="margin " />
          <wf-stat-card icon="clock" [value]="fmt(pendingPayments())" label="Pending payments" deltaLabel="2 transactions" />
          <wf-stat-card icon="circle-alert" [value]="String(overdueCount())" label="Overdue invoices" deltaLabel="AED " />
          <wf-stat-card icon="rotate-ccw" [value]="fmt(refundsPending())" label="Refunds pending" deltaLabel="3 requests" />
        </div>

        <div class="wf-fin-grid">
          <section class="wf-card wf-fin-main">
            <header class="wf-card-head">
              <h2>Cash flow</h2>
              <span class="wf-card-sub">In vs out · last 12 weeks</span>
            </header>
            <wf-chart [configuration]="cashFlowConfig" [height]="280" ariaLabel="Cash flow chart" />
          </section>

          <section class="wf-card wf-fin-side">
            <header class="wf-card-head"><h2>Expense mix</h2></header>
            <wf-chart [configuration]="expenseConfig" [height]="280" ariaLabel="Expense breakdown" />
          </section>
        </div>

        <div class="wf-fin-grid wf-fin-grid--2">
          <section class="wf-card">
            <header class="wf-card-head">
              <h2>Recent payments</h2>
              <a class="wf-card-link" routerLink="/payments">View all</a>
            </header>
            <table class="wf-table">
              <thead><tr><th>Ref</th><th>Client</th><th>Date</th><th class="num">Amount</th><th>Status</th></tr></thead>
              <tbody>
                @for (p of recentPayments(); track p['id']) {
                  <tr>
                    <td class="mono">{{ p['ref'] }}</td>
                    <td>{{ p['client'] }}</td>
                    <td>{{ p['date'] }}</td>
                    <td class="num">{{ fmt(Number(p['amount'])) }}</td>
                    <td><span class="wf-badge" [class]="'wf-badge ' + payBadge(p)">{{ p['status'] }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </section>

          <section class="wf-card">
            <header class="wf-card-head">
              <h2>Receivables watchlist</h2>
              <a class="wf-card-link" routerLink="/invoices">Invoices</a>
            </header>
            <table class="wf-table">
              <thead><tr><th>Invoice</th><th>Client</th><th>Due</th><th class="num">Amount</th></tr></thead>
              <tbody>
                @for (i of overdueInvoices(); track i['id']) {
                  <tr>
                    <td class="mono">{{ i['ref'] }}</td>
                    <td>{{ i['client'] }}</td>
                    <td>{{ i['dueDate'] }}</td>
                    <td class="num">{{ fmt(Number(i['amount'])) }}</td>
                  </tr>
                } @empty {
                  <tr><td colspan="4" class="wf-empty-cell">Nothing overdue — nice work.</td></tr>
                }
              </tbody>
            </table>
          </section>
        </div>
      }

      <wf-ai-note [text]="aiNote()" />
    </div>
  `,
  styles: `
    .wf-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: var(--wf-space-4); margin-bottom: var(--wf-space-5); }
    .wf-skeleton--card { height: 130px; border-radius: var(--wf-radius-lg); }
    .wf-fin-grid { display: grid; grid-template-columns: 2fr 1fr; gap: var(--wf-space-4); margin-bottom: var(--wf-space-4); }
    .wf-fin-grid--2 { grid-template-columns: 1fr 1fr; }
    .wf-card-head { display: flex; align-items: baseline; justify-content: space-between; padding: var(--wf-space-4) var(--wf-space-5) 0; }
    .wf-card-head h2 { font-size: var(--wf-text-md); font-weight: 600; margin: 0; }
    .wf-card-sub, .wf-card-link { font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-card-link { color: var(--wf-sage-strong); text-decoration: none; font-weight: 600; }
    .wf-table { width: 100%; border-collapse: collapse; font-size: var(--wf-text-sm); }
    .wf-table th { text-align: left; padding: var(--wf-space-2) var(--wf-space-5); color: var(--wf-ink-faint); font-weight: 600; font-size: var(--wf-text-xs); text-transform: uppercase; letter-spacing: .04em; }
    .wf-table td { padding: var(--wf-space-3) var(--wf-space-5); border-top: 1px solid var(--wf-border); }
    .wf-table .num { text-align: right; font-variant-numeric: tabular-nums; }
    .mono { font-family: ui-monospace, monospace; font-size: var(--wf-text-xs); }
    .wf-empty-cell { text-align: center; color: var(--wf-ink-faint); padding: var(--wf-space-6) !important; }
    @media (max-width: 1100px) { .wf-fin-grid, .wf-fin-grid--2 { grid-template-columns: 1fr; } }
  `,
})
export class FinanceDashboardComponent {
  private readonly data = inject(WorkspaceDataService);
  protected readonly loading = signal(true);
  protected readonly String = String;
  protected readonly Number = Number;

  protected readonly payments = computed(() => this.data.rows('payments'));
  protected readonly invoices = computed(() => this.data.rows('invoices'));
  protected readonly expenses = computed(() => this.data.rows('expenses'));

  protected readonly totalRevenue = computed(() =>
    this.payments().filter((p) => p['status'] === 'completed').reduce((s, p) => s + Number(p['amount']), 0),
  );
  protected readonly totalExpenses = computed(() =>
    this.expenses().reduce((s, e) => s + Number(e['amount']), 0),
  );
  protected readonly netProfit = computed(() => this.totalRevenue() - this.totalExpenses());
  protected readonly pendingPayments = computed(() =>
    this.payments().filter((p) => p['status'] === 'pending').reduce((s, p) => s + Number(p['amount']), 0),
  );
  protected readonly overdueCount = computed(() =>
    this.invoices().filter((i) => i['status'] === 'overdue').length,
  );
  protected readonly overdueInvoices = computed(() =>
    this.invoices().filter((i) => i['status'] === 'overdue' || i['status'] === 'sent'),
  );
  protected readonly refundsPending = computed(() =>
    this.data.rows('refunds').filter((r) => r['status'] === 'pending').reduce((s, r) => s + Number(r['amount']), 0),
  );
  protected readonly recentPayments = computed(() =>
    [...this.payments()].sort((a, b) => String(b['date']).localeCompare(String(a['date']))).slice(0, 6),
  );

  protected readonly cashFlowConfig: ChartConfiguration<'line'> = {
    type: 'line',
    data: {
      labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'],
      datasets: [
        {
          label: 'Money in',
          data: [18, 24, 21, 32, 28, 41, 36, 48, 44, 52, 47, 61],
          borderColor: '#7d8f69',
          backgroundColor: 'rgba(125,143,105,0.12)',
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Money out',
          data: [14, 19, 17, 22, 24, 26, 23, 30, 28, 33, 31, 36],
          borderColor: '#c9a86a',
          backgroundColor: 'rgba(201,168,106,0.08)',
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } },
      scales: {
        y: { beginAtZero: true, ticks: { callback: (v) => `AED ${(v as number) / 1000}k` } },
      },
    },
  };

  protected readonly expenseConfig: ChartConfiguration<'doughnut'> = {
    type: 'doughnut',
    data: {
      labels: ['Venue hire', 'Equipment', 'Transport', 'Software', 'Marketing', 'Team'],
      datasets: [{
        data: [21000, 16400, 4300, 2900, 2400, 850],
        backgroundColor: ['#7d8f69', '#c9a86a', '#a8b5a0', '#8fa3c8', '#c98a8a', '#b0a8c9'],
        borderWidth: 0,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: { legend: { position: 'bottom' } },
    },
  };

  constructor() {
    setTimeout(() => this.loading.set(false), 450);
  }

  protected fmt(n: number): string {
    return 'AED ' + n.toLocaleString('en-US');
  }
  protected payBadge(p: Row): string {
    const s = String(p['status']);
    if (s === 'completed') return 'wf-badge--success';
    if (s === 'failed') return 'wf-badge--danger';
    return 'wf-badge--warning';
  }
  protected aiNote(): string {
    return `WedFlow AI: Net profit is tracking 18.7% above last month, driven by the Artisan Hotel venue booking. ${this.overdueCount()} invoice${this.overdueCount() === 1 ? ' is' : 's are'} overdue — collect AED ${this.overdueInvoices().reduce((s, i) => s + Number(i['amount']), 0).toLocaleString()} this week to protect cash flow.`;
  }
  protected openInvoice(): void {
    window.location.href = '/quotations/new';
  }
  protected exportSummary(): void {
    const lines = [
      'Metric,Value',
      `Revenue MTD,${this.totalRevenue()}`,
      `Expenses MTD,${this.totalExpenses()}`,
      `Net profit,${this.netProfit()}`,
      `Pending payments,${this.pendingPayments()}`,
      `Overdue invoices,${this.overdueCount()}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finance-summary.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
