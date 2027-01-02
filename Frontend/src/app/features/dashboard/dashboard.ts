import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ChartConfiguration } from 'chart.js';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../core/services/auth.service';
import { OrgContextService } from '../../core/services/org-context.service';
import {
  DashboardService,
  type DashboardData,
  type DashboardRange,
} from '../../core/services/dashboard.service';
import { BUSINESS_CATEGORIES } from '../../core/navigation/nav.config';
import { ChartComponent } from '../../shared/components/chart/chart';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card';

const CHART_FONT = { family: 'Inter, sans-serif', size: 11 };

@Component({
  selector: 'wf-dashboard',
  imports: [RouterLink, LucideDynamicIcon, ChartComponent, StatCardComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardPage implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly orgContext = inject(OrgContextService);
  private readonly auth = inject(AuthService);

  protected readonly data = signal<DashboardData | null>(null);
  protected readonly loading = signal(true);
  protected readonly range = signal<DashboardRange>('30d');
  protected readonly ranges: { id: DashboardRange; label: string }[] = [
    { id: '7d', label: '7D' },
    { id: '30d', label: '30D' },
    { id: '90d', label: '90D' },
  ];

  protected readonly userName = computed(() => this.auth.user()?.name.split(' ')[0] ?? 'there');
  protected readonly orgName = computed(() => this.orgContext.currentOrg().name);
  protected readonly contextLabel = computed(() => {
    const cat = this.orgContext.activeCategoryMeta();
    const unit = this.orgContext.activeUnit();
    if (!cat) return this.orgName();
    return unit ? `${cat.label} · ${unit}` : cat.label;
  });

  protected readonly maxCategoryValue = computed(() => {
    const vals = this.data()?.categoryPerformance.map((c) => c.value) ?? [1];
    return Math.max(...vals, 1);
  });

  /* ---------- Chart configs ---------- */

  protected readonly revenueChart = computed<ChartConfiguration>(() => {
    const d = this.data();
    return {
      type: 'line',
      data: {
        labels: d?.revenue.labels ?? [],
        datasets: [
          {
            label: 'Revenue (AED)',
            data: d?.revenue.datasets[0]?.data ?? [],
            borderColor: '#7d8f69',
            backgroundColor: 'rgba(125, 143, 105, 0.12)',
            fill: true,
            tension: 0.4,
            borderWidth: 2.5,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointBackgroundColor: '#7d8f69',
          },
        ],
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
            callbacks: {
              label: (ctx) => ' AED ' + Number(ctx.parsed.y).toLocaleString(),
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: CHART_FONT, color: '#9a9da1' } },
          y: {
            grid: { color: '#ece7db' },
            ticks: {
              font: CHART_FONT,
              color: '#9a9da1',
              callback: (v) => 'AED ' + Number(v).toLocaleString(),
            },
          },
        },
      },
    };
  });

  protected readonly statusChart = computed<ChartConfiguration>(() => {
    const d = this.data();
    const slices = d?.bookingStatus ?? [];
    return {
      type: 'doughnut',
      data: {
        labels: slices.map((s) => s.label),
        datasets: [
          {
            data: slices.map((s) => s.value),
            backgroundColor: slices.map((s) => s.color),
            borderWidth: 0,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: CHART_FONT, color: '#6b6e72', boxWidth: 10, padding: 14 },
          },
          tooltip: {
            backgroundColor: '#26282b',
            padding: 10,
            cornerRadius: 8,
            titleFont: CHART_FONT,
            bodyFont: CHART_FONT,
          },
        },
      },
    };
  });

  protected readonly bookingsChart = computed<ChartConfiguration>(() => {
    const d = this.data();
    return {
      type: 'bar',
      data: {
        labels: d?.monthlyBookings.labels ?? [],
        datasets: [
          {
            label: 'Bookings',
            data: d?.monthlyBookings.datasets[0]?.data ?? [],
            backgroundColor: '#c9a86a',
            borderRadius: 6,
            barPercentage: 0.6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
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
          y: { grid: { color: '#ece7db' }, ticks: { font: CHART_FONT, color: '#9a9da1', precision: 0 } },
        },
      },
    };
  });

  /* ---------- Behaviour ---------- */

  ngOnInit(): void {
    void this.load();
  }

  protected setRange(range: DashboardRange): void {
    if (this.range() === range) return;
    this.range.set(range);
    void this.load();
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    try {
      this.data.set(
        await this.dashboardService.getDashboard(this.range(), this.orgContext.enabledCategories()),
      );
    } finally {
      this.loading.set(false);
    }
  }

  protected retry(): void {
    void this.load();
  }

  protected initials(name: string): string {
    return name
      .split(' ')
      .map((w) => w.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  protected categoryColor(category: string): string {
    return BUSINESS_CATEGORIES.find((c) => c.id === category)?.accent ?? '#7d8f69';
  }

  protected greeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }
}
