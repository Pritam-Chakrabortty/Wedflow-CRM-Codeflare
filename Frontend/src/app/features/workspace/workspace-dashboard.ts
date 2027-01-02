import { Component, computed, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import type { ChartConfiguration } from 'chart.js';
import { LucideDynamicIcon } from '@lucide/angular';
import { WORKSPACE_LIST, type ChartDef, type KpiDef } from '../../core/config/workspace-meta';
import type { BusinessCategory } from '../../core/navigation/nav.config';
import { WorkspaceDataService, type Row } from '../../core/services/workspace-data.service';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card';
import { ChartComponent } from '../../shared/components/chart/chart';
import { AiNoteComponent } from '../../shared/components/ai-note/ai-note';
import type { TableColumn } from '../../shared/components/data-table/data-table';

const CHART_FONT = { family: "'Inter', sans-serif", size: 11 } as const;
const PALETTE = ['#7d8f69', '#c9a86a', '#8fa3b8', '#b08968', '#9c8b7a', '#6f7d5c'];

/**
 * Category workspace dashboard — fully config-driven from workspace-meta.
 * KPI strip, primary + secondary charts, category-specific widget,
 * live preview tables and a WedFlow AI insight.
 */
@Component({
  selector: 'wf-workspace-dashboard',
  imports: [DatePipe, RouterLink, LucideDynamicIcon, StatCardComponent, ChartComponent, AiNoteComponent],
  template: `
    @if (ws(); as w) {
      <div class="wf-page">
        <header class="wf-page-header">
          <div>
            <div class="wf-ws-badge" [style.background]="w.accent + '1a'" [style.color]="w.accent">
              <svg [lucideIcon]="w.icon" [size]="14" aria-hidden="true" /> {{ w.label }} workspace
            </div>
            <h1>{{ w.dashboard.subtitle }}</h1>
          </div>
          <div class="wf-header-actions">
            <a routerLink="/ai" class="wf-btn" title="Ask WedFlow AI about this workspace">
              <svg lucideIcon="sparkles" [size]="15" aria-hidden="true" /> Ask AI
            </a>
            <a [routerLink]="'/' + w.routePrefix + '/' + w.modules[0].path" class="wf-btn wf-btn--primary">
              <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New {{ w.modules[0].label.toLowerCase() }}
            </a>
          </div>
        </header>

        <!-- KPI strip -->
        <div class="wf-ws-kpis">
          @for (k of w.dashboard.kpis; track k.label) {
            <wf-stat-card [icon]="kpiIconName(k)" [value]="k.value" [label]="k.label" [delta]="k.delta" [deltaLabel]="k.deltaLabel" />
          }
        </div>

        <!-- Charts -->
        <div class="wf-ws-charts">
          <section class="wf-card">
            <h3>{{ w.dashboard.chart.title }}</h3>
            <wf-chart [configuration]="mainChart()" [height]="260" [ariaLabel]="w.dashboard.chart.title" />
          </section>
          @if (w.dashboard.secondaryChart; as sc) {
            <section class="wf-card">
              <h3>{{ sc.title }}</h3>
              <wf-chart [configuration]="secondaryChartConfig(sc)" [height]="260" [ariaLabel]="sc.title" />
            </section>
          }
        </div>

        <!-- Category-specific widget -->
        @if (w.dashboard.widget && w.dashboard.widget !== 'none') {
          <section class="wf-card wf-ws-widget">
            <h3>{{ widgetTitle() }}</h3>
            <div class="wf-widget-list">
              @for (item of widgetItems(); track item.label) {
                <div class="wf-widget-row">
                  <span class="wf-widget-row__label">{{ item.label }}</span>
                  <div class="wf-progress"><div class="wf-progress__bar" [style.width.%]="item.pct" [style.background]="item.color"></div></div>
                  <span class="wf-widget-row__value">{{ item.value }}</span>
                </div>
              }
            </div>
          </section>
        }

        <!-- Preview tables -->
        <div class="wf-ws-previews">
          @for (p of w.dashboard.previews; track p.title) {
            <section class="wf-card">
              <div class="wf-card__head">
                <h3>{{ p.title }}</h3>
                @if (p.linkTo) { <a [routerLink]="p.linkTo" class="wf-card__link">View all</a> }
              </div>
              <table class="wf-mini-table">
                <thead>
                  <tr>
                    @for (c of p.columns; track c.key) { <th>{{ c.label }}</th> }
                  </tr>
                </thead>
                <tbody>
                  @for (row of previewRows(p.entity).slice(0, p.limit ?? 4); track row['id']) {
                    <tr>
                      @for (c of p.columns; track c.key) {
                        <td>
                          @if (c.type === 'badge') {
                            <span class="wf-badge" [class]="'wf-badge ' + (c.badgeClass?.(row) ?? 'wf-badge--neutral')">{{ display(c.key, row[c.key]) }}</span>
                          } @else if (c.type === 'currency') {
                            {{ money(row[c.key]) }}
                          } @else if (c.type === 'date') {
                            {{ dateValue(row[c.key]) ? (dateValue(row[c.key]) | date:'mediumDate') : '—' }}
                          } @else {
                            {{ display(c.key, row[c.key]) }}
                          }
                        </td>
                      }
                    </tr>
                  } @empty {
                    <tr><td [attr.colspan]="p.columns.length" class="wf-muted">No records yet.</td></tr>
                  }
                </tbody>
              </table>
            </section>
          }
        </div>

        <wf-ai-note [text]="w.dashboard.aiText" />
      </div>
    } @else {
      <div class="wf-page"><div class="wf-empty-state"><p>Workspace not found.</p></div></div>
    }
  `,
  styles: `
    .wf-header-actions { display: flex; gap: var(--wf-space-2); }
    .wf-ws-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: var(--wf-text-xs);
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: var(--wf-space-2);
    }

    .wf-ws-kpis {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: var(--wf-space-4);
      margin-bottom: var(--wf-space-5);
    }

    .wf-ws-charts {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: var(--wf-space-4);
      margin-bottom: var(--wf-space-5);
    }
    @media (max-width: 960px) { .wf-ws-charts { grid-template-columns: 1fr; } }

    .wf-card h3 { font-size: var(--wf-text-md); margin: 0 0 var(--wf-space-4); }
    .wf-card__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--wf-space-3); }
    .wf-card__head h3 { margin: 0; }
    .wf-card__link { font-size: var(--wf-text-xs); font-weight: 600; color: var(--wf-sage-deep); text-decoration: none;
      &:hover { text-decoration: underline; }
    }

    .wf-ws-widget { margin-bottom: var(--wf-space-5); }

    .wf-widget-list { display: flex; flex-direction: column; gap: var(--wf-space-3); }

    .wf-widget-row {
      display: grid;
      grid-template-columns: 160px 1fr 90px;
      align-items: center;
      gap: var(--wf-space-3);
    }
    .wf-widget-row__label { font-size: var(--wf-text-sm); color: var(--wf-ink-muted); }
    .wf-widget-row__value { font-size: var(--wf-text-sm); font-weight: 700; text-align: right; }

    .wf-progress {
      height: 8px;
      background: var(--wf-ivory-deep);
      border-radius: 999px;
      overflow: hidden;
    }
    .wf-progress__bar { height: 100%; background: var(--wf-sage); border-radius: 999px; transition: width 0.4s ease; }

    .wf-ws-previews {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--wf-space-4);
      margin-bottom: var(--wf-space-5);
    }
    @media (max-width: 960px) { .wf-ws-previews { grid-template-columns: 1fr; } }

    .wf-mini-table { width: 100%; border-collapse: collapse; font-size: var(--wf-text-sm); }
    .wf-mini-table th {
      text-align: left; padding: var(--wf-space-2) var(--wf-space-2) var(--wf-space-2) 0;
      font-size: var(--wf-text-xs); font-weight: 600; text-transform: uppercase;
      letter-spacing: 0.04em; color: var(--wf-ink-muted);
      border-bottom: 1px solid var(--wf-line);
    }
    .wf-mini-table td {
      padding: var(--wf-space-2) var(--wf-space-2) var(--wf-space-2) 0;
      border-bottom: 1px solid var(--wf-line);
      vertical-align: middle;
    }
    .wf-mini-table tr:last-child td { border-bottom: none; }
    .wf-muted { color: var(--wf-ink-muted); font-size: var(--wf-text-sm); text-align: center; padding: var(--wf-space-4) 0; }
  `,
})
export class WorkspaceDashboardComponent {
  private readonly data = inject(WorkspaceDataService);

  /** Bound from route data via withComponentInputBinding. */
  readonly category = input.required<BusinessCategory>();

  protected readonly ws = computed(() =>
    WORKSPACE_LIST.find((w) => w.category === this.category()),
  );

  protected previewRows(entity: string): Row[] {
    return this.data.rows(entity);
  }

  protected kpiIconName(k: KpiDef): string {
    // StatCard takes an icon name string; map common data icons.
    return k.icon.name ?? 'activity';
  }

  /* ----- charts ----- */

  protected mainChart = computed<ChartConfiguration>(() => {
    const c = this.ws()?.dashboard.chart;
    return this.chartConfig(c, 'sage');
  });

  protected secondaryChartConfig(c: ChartDef): ChartConfiguration {
    return this.chartConfig(c, 'doughnut');
  }

  private chartConfig(c: ChartDef | undefined, variant: 'sage' | 'doughnut'): ChartConfiguration {
    if (!c) {
      return { type: 'bar', data: { labels: [], datasets: [] } };
    }
    if (variant === 'doughnut' || c.type === 'doughnut') {
      return {
        type: 'doughnut',
        data: {
          labels: c.labels,
          datasets: [{
            data: c.data,
            backgroundColor: c.colors ?? PALETTE,
            borderWidth: 0,
            hoverOffset: 6,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '62%',
          plugins: {
            legend: { position: 'bottom', labels: { font: CHART_FONT, color: '#6b6e72', boxWidth: 10, padding: 12 } },
            tooltip: { backgroundColor: '#26282b', padding: 10, cornerRadius: 8, titleFont: CHART_FONT, bodyFont: CHART_FONT },
          },
        },
      } as ChartConfiguration;
    }
    const isLine = c.type === 'line';
    const color = '#7d8f69';
    return {
      type: c.type === 'bar' ? 'bar' : 'line',
      data: {
        labels: c.labels,
        datasets: [{
          label: c.dataLabel,
          data: c.data,
          borderColor: color,
          backgroundColor: isLine ? 'rgba(125,143,105,0.12)' : 'rgba(201,168,106,0.85)',
          fill: isLine,
          tension: 0.4,
          borderWidth: isLine ? 2.5 : 0,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointBackgroundColor: color,
          borderRadius: isLine ? 0 : 6,
          barPercentage: 0.6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#26282b',
            padding: 10,
            cornerRadius: 8,
            titleFont: CHART_FONT,
            bodyFont: CHART_FONT,
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: CHART_FONT, color: '#9a9da1' } },
          y: { grid: { color: '#ece7db' }, ticks: { font: CHART_FONT, color: '#9a9da1' } },
        },
      },
    };
  }

  /* ----- special widget ----- */

  protected widgetTitle(): string {
    switch (this.ws()?.dashboard.widget) {
      case 'budget': return 'Budget burn by event';
      case 'occupancy': return 'Space utilisation';
      case 'availability': return 'Equipment & stock availability';
      case 'pipeline': return 'Workflow distribution';
      default: return 'Overview';
    }
  }

  protected widgetItems = computed<{ label: string; pct: number; value: string; color: string }[]>(() => {
    const ws = this.ws();
    if (!ws) return [];
    const colors = [ws.accent, '#c9a86a', '#8fa3b8', '#b08968', '#9c8b7a'];
    switch (ws.dashboard.widget) {
      case 'budget': {
        return this.data.rows('planner-events').map((r) => {
          const budget = Number(r['budget'] ?? 0);
          const spent = Number(r['spent'] ?? 0);
          const pct = budget ? Math.round((spent / budget) * 100) : 0;
          return { label: String(r['name']), pct: Math.min(100, pct), value: pct + '% used', color: pct > 90 ? '#b08968' : ws.accent };
        });
      }
      case 'occupancy': {
        return this.data.rows('venue-spaces').map((r) => ({
          label: String(r['name']),
          pct: Math.min(100, Number(r['rate'] ? 55 + (Number(r['capacity']) / 10) : 50)),
          value: String(r['capacity']) + ' guests',
          color: ws.accent,
        }));
      }
      case 'availability': {
        const entity = ws.category === 'production' ? 'prod-inventory' : 'rental-products';
        return this.data.rows(entity).slice(0, 6).map((r) => ({
          label: String(r['item'] ?? r['name']),
          pct: Math.min(100, Number(r['qty'] ?? r['stock'] ?? 0) * 8),
          value: String(r['status']),
          color: String(r['status']) === 'available' ? ws.accent : '#b08968',
        }));
      }
      case 'pipeline': {
        const entity = ws.category === 'videography' ? 'video-projects' : 'studio-shoots';
        const stages = ws.modules.find((m) => m.kind === 'board')?.stages ?? [];
        const rows = this.data.rows(entity);
        return stages.map((s, i) => ({
          label: s.label,
          pct: rows.length ? Math.round((rows.filter((r) => r['stage'] === s.id).length / rows.length) * 100) : 0,
          value: String(rows.filter((r) => r['stage'] === s.id).length),
          color: colors[i % colors.length],
        }));
      }
      default:
        return [];
    }
  });

  /* ----- display helpers ----- */

  protected display(key: string, value: unknown): string {
    if (value == null || value === '') return '—';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'number' && ['budget', 'value', 'price', 'dailyRate', 'amount', 'rate', 'estimated', 'actual', 'spent', 'guests', 'capacity'].some((k) => key.toLowerCase().includes(k))) {
      return Number(value).toLocaleString();
    }
    return String(value);
  }

  protected dateValue(value: unknown): string | null {
    return value == null || value === '' ? null : String(value);
  }

  protected money(value: unknown): string {
    const n = Number(value);
    return isNaN(n) ? '—' : 'AED ' + n.toLocaleString();
  }
}
