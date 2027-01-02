import { Component, computed, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { ChartComponent } from '../../shared/components/chart/chart';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card';
import { AiNoteComponent } from '../../shared/components/ai-note/ai-note';
import { WorkspaceDataService } from '../../core/services/workspace-data.service';
import type { ChartConfiguration } from 'chart.js';

interface TaxRow { period: string; outputVat: number; inputVat: number; net: number; }

/** Tax reporting: VAT collected vs recoverable, quarterly breakdown, liability. */
@Component({
  selector: 'wf-tax-reports',
  imports: [LucideDynamicIcon, ChartComponent, StatCardComponent, AiNoteComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Tax Reports</h1>
          <p class="wf-page-sub">VAT position and filing summary — simulated figures</p>
        </div>
        <button type="button" class="wf-btn" (click)="exportCsv()">
          <svg lucideIcon="download" [size]="15" aria-hidden="true" /> Export filing pack
        </button>
      </header>

      <div class="wf-kpi-grid">
        <wf-stat-card icon="receipt" [value]="fmt(totalOutput())" label="VAT collected (output)" deltaLabel="on issued invoices" />
        <wf-stat-card icon="wallet" [value]="fmt(totalInput())" label="VAT recoverable (input)" deltaLabel="on expenses" />
        <wf-stat-card icon="landmark" [value]="fmt(netVat())" label="Net VAT liability" [delta]="8.2" deltaLabel="vs last quarter" />
        <wf-stat-card icon="calendar" [value]="'Q4 2026'" label="Next filing deadline" deltaLabel="Jan 28, 2027" />
      </div>

      <div class="wf-tax-grid">
        <section class="wf-card wf-tax-main">
          <header class="wf-card-head"><h2>Quarterly VAT position</h2><span class="wf-card-sub">Output vs input</span></header>
          <wf-chart [configuration]="vatConfig" [height]="280" ariaLabel="VAT by quarter" />
        </section>
        <section class="wf-card">
          <header class="wf-card-head"><h2>By business line</h2></header>
          <table class="wf-table">
            <thead><tr><th>Category</th><th class="num">Output VAT</th><th class="num">Input VAT</th><th class="num">Net</th></tr></thead>
            <tbody>
              @for (r of byCategory(); track r.category) {
                <tr>
                  <td>{{ r.category }}</td>
                  <td class="num">{{ fmt(r.output) }}</td>
                  <td class="num">{{ fmt(r.input) }}</td>
                  <td class="num">{{ fmt(r.net) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </section>
      </div>

      <section class="wf-card">
        <header class="wf-card-head"><h2>Quarterly summary</h2></header>
        <table class="wf-table">
          <thead><tr><th>Period</th><th class="num">Output VAT</th><th class="num">Input VAT</th><th class="num">Net payable</th></tr></thead>
          <tbody>
            @for (t of taxRows; track t.period) {
              <tr>
                <td>{{ t.period }}</td>
                <td class="num">{{ fmt(t.outputVat) }}</td>
                <td class="num">{{ fmt(t.inputVat) }}</td>
                <td class="num"><strong>{{ fmt(t.net) }}</strong></td>
              </tr>
            }
          </tbody>
        </table>
      </section>

      <wf-ai-note text="WedFlow AI: Q4 net VAT liability is AED 14,800 — 12% higher than Q3 due to the venue booking surge. Remember to claim input VAT on the AED 21k equipment spend before filing." />
    </div>
  `,
  styles: `
    .wf-kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: var(--wf-space-4); margin-bottom: var(--wf-space-5); }
    .wf-tax-grid { display: grid; grid-template-columns: 2fr 1fr; gap: var(--wf-space-4); margin-bottom: var(--wf-space-4); }
    .wf-card-head { display: flex; align-items: baseline; justify-content: space-between; padding: var(--wf-space-4) var(--wf-space-5) 0; }
    .wf-card-head h2 { font-size: var(--wf-text-md); font-weight: 600; margin: 0; }
    .wf-card-sub { font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-table { width: 100%; border-collapse: collapse; font-size: var(--wf-text-sm); margin-top: var(--wf-space-3); }
    .wf-table th { text-align: left; padding: var(--wf-space-2) var(--wf-space-5); color: var(--wf-ink-faint); font-weight: 600; font-size: var(--wf-text-xs); text-transform: uppercase; }
    .wf-table td { padding: var(--wf-space-3) var(--wf-space-5); border-top: 1px solid var(--wf-border); }
    .wf-table .num { text-align: right; font-variant-numeric: tabular-nums; }
    @media (max-width: 1100px) { .wf-tax-grid { grid-template-columns: 1fr; } }
  `,
})
export class TaxReportsComponent {
  private readonly data = inject(WorkspaceDataService);

  protected readonly taxRows: TaxRow[] = [
    { period: 'Q1 2026', outputVat: 18200, inputVat: 9400, net: 8800 },
    { period: 'Q2 2026', outputVat: 24600, inputVat: 12100, net: 12500 },
    { period: 'Q3 2026', outputVat: 31200, inputVat: 16800, net: 14400 },
    { period: 'Q4 2026', outputVat: 38900, inputVat: 24100, net: 14800 },
  ];

  protected readonly vatConfig: ChartConfiguration<'bar'> = {
    type: 'bar',
    data: {
      labels: this.taxRows.map((t) => t.period),
      datasets: [
        { label: 'VAT collected', data: this.taxRows.map((t) => t.outputVat), backgroundColor: '#7d8f69' },
        { label: 'VAT recoverable', data: this.taxRows.map((t) => t.inputVat), backgroundColor: '#c9a86a' },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } },
      scales: { y: { beginAtZero: true, ticks: { callback: (v) => `AED ${(v as number) / 1000}k` } } },
    },
  };

  protected readonly byCategory = computed(() => {
    const cats: Record<string, { output: number; input: number }> = {};
    for (const inv of this.data.rows('invoices')) {
      const c = String(inv['category'] ?? 'Other');
      cats[c] = cats[c] ?? { output: 0, input: 0 };
      cats[c].output += Math.round(Number(inv['amount']) * 0.05);
    }
    for (const exp of this.data.rows('expenses')) {
      const c = String(exp['category'] ?? 'Other');
      cats[c] = cats[c] ?? { output: 0, input: 0 };
      cats[c].input += Math.round(Number(exp['amount']) * 0.05);
    }
    return Object.entries(cats)
      .map(([category, v]) => ({ category, ...v, net: v.output - v.input }))
      .sort((a, b) => b.net - a.net);
  });

  protected totalOutput(): number {
    return this.taxRows.reduce((s, t) => s + t.outputVat, 0);
  }
  protected totalInput(): number {
    return this.taxRows.reduce((s, t) => s + t.inputVat, 0);
  }
  protected netVat(): number {
    return this.totalOutput() - this.totalInput();
  }
  protected fmt(n: number): string {
    return 'AED ' + n.toLocaleString('en-US');
  }
  protected exportCsv(): void {
    const lines = ['Period,Output VAT,Input VAT,Net', ...this.taxRows.map((t) => `${t.period},${t.outputVat},${t.inputVat},${t.net}`)];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tax-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
