import { Component, computed, signal } from '@angular/core';

interface QuarterVatRow {
  period: string;
  outputVat: number;
  inputVat: number;
  netPayable: number;
}

interface BusinessLineVatRow {
  category: string;
  outputVat: number;
  inputVat: number;
  net: number;
}

@Component({
  selector: 'app-tax-reports',
  standalone: true,
  templateUrl: './tax-reports.html',
  styleUrl: './tax-reports.scss',
})
export class TaxReports {
  readonly chartTicks = [40, 35, 30, 25, 20, 15, 10, 5, 0];

  readonly quarters: QuarterVatRow[] = [
    { period: 'Q1 2026', outputVat: 18200, inputVat: 9400, netPayable: 8800 },
    { period: 'Q2 2026', outputVat: 24600, inputVat: 12100, netPayable: 12500 },
    { period: 'Q3 2026', outputVat: 31200, inputVat: 16800, netPayable: 14400 },
    { period: 'Q4 2026', outputVat: 38900, inputVat: 24100, netPayable: 14800 },
  ];

  readonly byBusinessLine: BusinessLineVatRow[] = [
    { category: 'Venue', outputVat: 3000, inputVat: 0, net: 3000 },
    { category: 'Planning', outputVat: 2250, inputVat: 0, net: 2250 },
    { category: 'Production', outputVat: 1850, inputVat: 0, net: 1850 },
    { category: 'Videography', outputVat: 625, inputVat: 0, net: 625 },
    { category: 'Rental', outputVat: 400, inputVat: 0, net: 400 },
    { category: 'Venue hire', outputVat: 0, inputVat: 750, net: -750 },
  ];

  hoveredBar = signal<{
    period: string;
    series: 'collected' | 'recoverable';
    label: string;
    value: number;
    color: string;
  } | null>(null);

  readonly totalCollected = computed(() =>
    this.quarters.reduce((sum, q) => sum + q.outputVat, 0),
  );
  readonly totalRecoverable = computed(() =>
    this.quarters.reduce((sum, q) => sum + q.inputVat, 0),
  );
  readonly netLiability = computed(() => this.totalCollected() - this.totalRecoverable());

  money(v: number): string {
    if (v < 0) return `AED -${Math.abs(v).toLocaleString('en-US')}`;
    return `AED ${v.toLocaleString('en-US')}`;
  }

  barHeight(value: number): number {
    return Math.min(100, (value / 40000) * 100);
  }

  onBarEnter(period: string, series: 'collected' | 'recoverable', value: number): void {
    this.hoveredBar.set({
      period,
      series,
      label: series === 'collected' ? 'VAT collected' : 'VAT recoverable',
      value,
      color: series === 'collected' ? '#7d8f69' : '#c9a662',
    });
  }

  onBarLeave(): void {
    this.hoveredBar.set(null);
  }

  exportFilingPack(): void {
    const lines = [
      'Section,Label,Output VAT (AED),Input VAT (AED),Net (AED)',
      ...this.quarters.map((q) => `Quarter,${q.period},${q.outputVat},${q.inputVat},${q.netPayable}`),
      ...this.byBusinessLine.map(
        (b) => `Business Line,${b.category},${b.outputVat},${b.inputVat},${b.net}`,
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vat-filing-pack-q4-2026.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
}
