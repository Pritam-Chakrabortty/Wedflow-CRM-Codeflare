import { Component, HostListener, computed, signal } from '@angular/core';

interface CashFlowPoint {
  week: string;
  inflow: number;
  outflow: number;
}

interface ExpenseSlice {
  label: string;
  amount: number;
  pct: number;
  color: string;
}

interface PaymentRow {
  ref: string;
  client: string;
  date: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
}

interface ReceivableRow {
  invoice: string;
  client: string;
  due: string;
  amount: number;
}

@Component({
  selector: 'app-finance-overview',
  standalone: true,
  templateUrl: './finance-overview.html',
  styleUrl: './finance-overview.scss',
})
export class FinanceOverview {
  readonly cashFlowTicks = [70, 60, 50, 40, 30, 20, 10, 0];

  readonly cashFlow: CashFlowPoint[] = [
    { week: 'W1', inflow: 18, outflow: 14 },
    { week: 'W2', inflow: 24, outflow: 19 },
    { week: 'W3', inflow: 21, outflow: 17 },
    { week: 'W4', inflow: 32, outflow: 22 },
    { week: 'W5', inflow: 28, outflow: 24 },
    { week: 'W6', inflow: 41, outflow: 26 },
    { week: 'W7', inflow: 36, outflow: 23 },
    { week: 'W8', inflow: 48, outflow: 30 },
    { week: 'W9', inflow: 44, outflow: 28 },
    { week: 'W10', inflow: 52, outflow: 33 },
    { week: 'W11', inflow: 47, outflow: 31 },
    { week: 'W12', inflow: 61, outflow: 36 },
  ];

  readonly expenseMix: ExpenseSlice[] = [
    { label: 'Crew & Freelancers', amount: 12400, pct: 40, color: '#7d8f69' },
    { label: 'Venue & Decor', amount: 8600, pct: 28, color: '#c9a662' },
    { label: 'Gear & Rentals', amount: 5200, pct: 17, color: '#5b7a94' },
    { label: 'Marketing', amount: 2800, pct: 9, color: '#b07b2e' },
    { label: 'Operations', amount: 1800, pct: 6, color: '#9c8c78' },
  ];

  readonly recentPayments = signal<PaymentRow[]>([
    { ref: 'PAY-3415', client: 'Cedar & Co. Law', date: '2026-12-22', amount: 15000, status: 'failed' },
    { ref: 'PAY-3410', client: 'Yusuf Ali', date: '2026-12-21', amount: 8000, status: 'pending' },
    { ref: 'PAY-3402', client: 'Sara & Omar Haddad', date: '2026-12-20', amount: 7500, status: 'pending' },
    { ref: 'PAY-3391', client: 'Lumina Retail Group', date: '2026-12-19', amount: 12500, status: 'completed' },
    { ref: 'PAY-3388', client: 'Nora Al-Farsi', date: '2026-12-17', amount: 45000, status: 'completed' },
    { ref: 'PAY-3375', client: 'The Artisan Hotel', date: '2026-12-10', amount: 60000, status: 'completed' },
  ]);

  receivables = signal<ReceivableRow[]>([
    { invoice: 'INV-3402', client: 'Sara & Omar Haddad', due: '2027-01-17', amount: 7500 },
    { invoice: 'INV-3415', client: 'Cedar & Co. Law', due: '2027-01-20', amount: 15000 },
    { invoice: 'INV-3350', client: 'Noor Events Agency', due: '2026-12-13', amount: 22000 },
  ]);

  showInvoiceForm = signal(false);
  formClient = signal('');
  formDue = signal('');
  formAmount = signal('');
  error = signal('');

  receivablesTotal = computed(() =>
    this.receivables().reduce((sum, r) => sum + r.amount, 0),
  );

  // SVG chart coordinates (viewBox 0 0 600 220)
  readonly chartW = 600;
  readonly chartH = 220;
  readonly padL = 12;
  readonly padR = 12;
  readonly padT = 14;
  readonly padB = 14;

  inflowPoints = computed(() => this.mapPoints(this.cashFlow.map((p) => p.inflow)));
  outflowPoints = computed(() => this.mapPoints(this.cashFlow.map((p) => p.outflow)));
  inflowPath = computed(() => this.buildSmoothPath(this.inflowPoints()));
  outflowPath = computed(() => this.buildSmoothPath(this.outflowPoints()));

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.showInvoiceForm.set(false);
  }

  money(value: number): string {
    return 'AED ' + value.toLocaleString('en-US');
  }

  openNewInvoice(): void {
    this.formClient.set('');
    this.formDue.set('2027-01-30');
    this.formAmount.set('');
    this.error.set('');
    this.showInvoiceForm.set(true);
  }

  saveInvoice(): void {
    const client = this.formClient().trim();
    const due = this.formDue();
    const amount = Number(this.formAmount());

    if (!client || !due || !(amount > 0)) {
      this.error.set('Please fill in Client, Due date, and Amount above 0.');
      return;
    }

    const next = Math.max(3400, ...this.receivables().map((r) => Number(r.invoice.slice(4)))) + 1;
    this.receivables.update((list) => [
      { invoice: `INV-${next}`, client, due, amount },
      ...list,
    ]);
    this.showInvoiceForm.set(false);
  }

  exportReport(): void {
    const lines = [
      'Section,Ref,Client,Date,Amount (AED),Status',
      ...this.recentPayments().map(
        (p) => `Payment,${p.ref},"${p.client}",${p.date},${p.amount},${p.status}`,
      ),
      ...this.receivables().map(
        (r) => `Receivable,${r.invoice},"${r.client}",${r.due},${r.amount},open`,
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'finance-overview-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  private mapPoints(values: number[]): { x: number; y: number; value: number; week: string }[] {
    const usableW = this.chartW - this.padL - this.padR;
    const usableH = this.chartH - this.padT - this.padB;
    const maxVal = 70;

    return values.map((v, i) => ({
      x: this.padL + (i / (values.length - 1)) * usableW,
      y: this.padT + usableH - (v / maxVal) * usableH,
      value: v,
      week: this.cashFlow[i].week,
    }));
  }

  private buildSmoothPath(pts: { x: number; y: number }[]): string {
    if (!pts.length) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  }
}
