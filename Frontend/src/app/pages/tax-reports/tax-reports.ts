import { Component, computed, signal } from '@angular/core';

type FilingStatus = 'filed' | 'ready' | 'upcoming';

interface TaxPeriodRow {
  period: string;
  taxableSales: number;
  outputVat: number;
  inputVat: number;
  netPayable: number;
  dueDate: string;
  status: FilingStatus;
}

@Component({
  selector: 'app-tax-reports',
  standalone: true,
  templateUrl: './tax-reports.html',
  styleUrl: './tax-reports.scss',
})
export class TaxReports {
  readonly periods = signal<TaxPeriodRow[]>([
    {
      period: 'Q4 2026 (Oct–Dec)',
      taxableSales: 382400,
      outputVat: 19120,
      inputVat: 4620,
      netPayable: 14500,
      dueDate: 'Jan 28, 2027',
      status: 'ready',
    },
    {
      period: 'Q3 2026 (Jul–Sep)',
      taxableSales: 318000,
      outputVat: 15900,
      inputVat: 3850,
      netPayable: 12050,
      dueDate: 'Oct 28, 2026',
      status: 'filed',
    },
    {
      period: 'Q2 2026 (Apr–Jun)',
      taxableSales: 276500,
      outputVat: 13825,
      inputVat: 3410,
      netPayable: 10415,
      dueDate: 'Jul 28, 2026',
      status: 'filed',
    },
    {
      period: 'Q1 2026 (Jan–Mar)',
      taxableSales: 245000,
      outputVat: 12250,
      inputVat: 2980,
      netPayable: 9270,
      dueDate: 'Apr 28, 2026',
      status: 'filed',
    },
  ]);

  statusFilter = signal<'all' | FilingStatus>('all');

  rows = computed(() => {
    const f = this.statusFilter();
    return f === 'all' ? this.periods() : this.periods().filter((r) => r.status === f);
  });

  q4Net = computed(() => this.periods()[0]?.netPayable ?? 0);

  money(v: number): string {
    return 'AED ' + v.toLocaleString('en-US');
  }

  exportCsv(): void {
    const headers = ['Period', 'Taxable Sales (AED)', 'Output VAT 5%', 'Input VAT', 'Net Payable', 'Due Date', 'Status'];
    const lines = [
      headers.join(','),
      ...this.rows().map((r) =>
        `"${r.period}",${r.taxableSales},${r.outputVat},${r.inputVat},${r.netPayable},"${r.dueDate}",${r.status}`,
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tax-reports.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
}
