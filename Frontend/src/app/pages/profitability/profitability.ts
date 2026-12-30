import { Component, computed, signal } from '@angular/core';

interface ProfitLine {
  category: string;
  revenue: number;
  directCost: number;
  netProfit: number;
  marginPct: number;
}

@Component({
  selector: 'app-profitability',
  standalone: true,
  templateUrl: './profitability.html',
  styleUrl: './profitability.scss',
})
export class Profitability {
  readonly lines = signal<ProfitLine[]>([
    { category: 'Wedding Studios', revenue: 142000, directCost: 48500, netProfit: 93500, marginPct: 65.8 },
    { category: 'Luxury Planners', revenue: 128000, directCost: 52400, netProfit: 75600, marginPct: 59.1 },
    { category: 'Venue Teams', revenue: 112000, directCost: 34000, netProfit: 78000, marginPct: 69.6 },
    { category: 'Event Production', revenue: 96000, directCost: 49200, netProfit: 46800, marginPct: 48.8 },
    { category: 'Videography Teams', revenue: 64000, directCost: 24800, netProfit: 39200, marginPct: 61.3 },
    { category: 'Rental Businesses', revenue: 41000, directCost: 11200, netProfit: 29800, marginPct: 72.7 },
  ]);

  totals = computed(() =>
    this.lines().reduce(
      (acc, l) => ({
        revenue: acc.revenue + l.revenue,
        cost: acc.cost + l.directCost,
        profit: acc.profit + l.netProfit,
      }),
      { revenue: 0, cost: 0, profit: 0 },
    ),
  );

  overallMargin = computed(() => {
    const t = this.totals();
    return t.revenue ? ((t.profit / t.revenue) * 100).toFixed(1) : '0.0';
  });

  money(v: number): string {
    return 'AED ' + v.toLocaleString('en-US');
  }
}
