import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';

type ExpenseStatus = 'pending' | 'approved' | 'rejected';
type ExpenseCategory =
  | 'Software'
  | 'Transport'
  | 'Venue & Decor'
  | 'Gear & Rentals'
  | 'Crew & Freelancers'
  | 'Marketing'
  | 'Operations';

interface ExpenseRecord {
  id: string;
  date: string;
  vendor: string;
  category: ExpenseCategory;
  amount: number;
  status: ExpenseStatus;
  receipt: boolean;
}

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './expenses.html',
  styleUrl: './expenses.scss',
})
export class Expenses {
  readonly statusOptions: readonly { value: ExpenseStatus; label: string }[] = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ];

  readonly categoryOptions: readonly ExpenseCategory[] = [
    'Software',
    'Transport',
    'Venue & Decor',
    'Gear & Rentals',
    'Crew & Freelancers',
    'Marketing',
    'Operations',
  ];

  readonly columns: { key: keyof ExpenseRecord; title: string }[] = [
    { key: 'date', title: 'Date' },
    { key: 'vendor', title: 'Vendor' },
    { key: 'category', title: 'Category' },
    { key: 'amount', title: 'Amount' },
    { key: 'status', title: 'Status' },
    { key: 'receipt', title: 'Receipt' },
  ];

  records = signal<ExpenseRecord[]>([
    {
      id: 'EXP-01',
      date: '2026-12-18',
      vendor: 'Adobe Creative Cloud',
      category: 'Software',
      amount: 1450,
      status: 'approved',
      receipt: true,
    },
    {
      id: 'EXP-02',
      date: '2026-12-16',
      vendor: 'City Walk Venue Decor',
      category: 'Venue & Decor',
      amount: 8600,
      status: 'approved',
      receipt: true,
    },
    {
      id: 'EXP-03',
      date: '2026-12-15',
      vendor: 'Desert Fleet Transport',
      category: 'Transport',
      amount: 3200,
      status: 'pending',
      receipt: false,
    },
    {
      id: 'EXP-04',
      date: '2026-12-14',
      vendor: 'CineRentals Dubai',
      category: 'Gear & Rentals',
      amount: 5200,
      status: 'approved',
      receipt: true,
    },
    {
      id: 'EXP-05',
      date: '2026-12-12',
      vendor: 'Lumiere Freelance Crew',
      category: 'Crew & Freelancers',
      amount: 8950,
      status: 'approved',
      receipt: true,
    },
    {
      id: 'EXP-06',
      date: '2026-12-10',
      vendor: 'Meta Ads Campaign',
      category: 'Marketing',
      amount: 2100,
      status: 'approved',
      receipt: true,
    },
    {
      id: 'EXP-07',
      date: '2026-12-08',
      vendor: 'Studio Pantry & Supplies',
      category: 'Operations',
      amount: 1300,
      status: 'rejected',
      receipt: false,
    },
  ]);

  statusFilter = signal<'all' | ExpenseStatus>('all');
  search = signal('');
  sort = signal<{ key: keyof ExpenseRecord; dir: 1 | -1 } | null>(null);

  showForm = signal(false);
  editingRecord = signal<ExpenseRecord | null>(null);

  formDate = signal('');
  formVendor = signal('');
  formCategory = signal<ExpenseCategory>('Software');
  formAmount = signal('');
  formStatus = signal<ExpenseStatus>('pending');
  formReceipt = signal(false);

  pendingDelete = signal<ExpenseRecord | null>(null);
  lastDeleted = signal<{ record: ExpenseRecord; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  pendingAmount = computed(() =>
    this.records()
      .filter((r) => r.status === 'pending')
      .reduce((sum, r) => sum + r.amount, 0),
  );

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const sf = this.statusFilter();

    const list = this.records().filter(
      (r) =>
        (sf === 'all' || r.status === sf) &&
        `${r.vendor} ${r.category} ${r.status} ${r.receipt}`.toLowerCase().includes(term),
    );

    const s = this.sort();
    if (!s) return list;
    return [...list].sort((a, b) => {
      const x = a[s.key];
      const y = b[s.key];
      const diff =
        typeof x === 'number' && typeof y === 'number'
          ? x - y
          : typeof x === 'boolean' && typeof y === 'boolean'
            ? Number(x) - Number(y)
            : String(x).localeCompare(String(y));
      return diff * s.dir;
    });
  });

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.showForm.set(false);
    this.pendingDelete.set(null);
  }

  money(value: number): string {
    return 'AED ' + value.toLocaleString('en-US');
  }

  sortBy(key: keyof ExpenseRecord): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof ExpenseRecord): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(record: ExpenseRecord, status: ExpenseStatus): void {
    this.records.update((list) =>
      list.map((r) => (r.id === record.id ? { ...r, status } : r)),
    );
  }

  openNew(): void {
    this.editingRecord.set(null);
    this.formDate.set('2026-12-18');
    this.formVendor.set('');
    this.formCategory.set('Software');
    this.formAmount.set('');
    this.formStatus.set('pending');
    this.formReceipt.set(false);
    this.error.set('');
    this.showForm.set(true);
  }

  openEdit(record: ExpenseRecord): void {
    this.editingRecord.set(record);
    this.formDate.set(record.date);
    this.formVendor.set(record.vendor);
    this.formCategory.set(record.category);
    this.formAmount.set(String(record.amount));
    this.formStatus.set(record.status);
    this.formReceipt.set(record.receipt);
    this.error.set('');
    this.showForm.set(true);
  }

  saveRecord(): void {
    const date = this.formDate();
    const vendor = this.formVendor().trim();
    const amount = Number(this.formAmount());

    if (!date || !vendor || !(amount > 0)) {
      this.error.set('Fill Date, Vendor / payee, and Amount above 0.');
      return;
    }

    const editing = this.editingRecord();
    if (editing) {
      this.records.update((list) =>
        list.map((r) =>
          r.id === editing.id
            ? {
                ...r,
                date,
                vendor,
                category: this.formCategory(),
                amount,
                status: this.formStatus(),
                receipt: this.formReceipt(),
              }
            : r,
        ),
      );
    } else {
      const next = Math.max(10, ...this.records().map((r) => Number(r.id.slice(4)))) + 1;
      this.records.update((list) => [
        {
          id: `EXP-${next}`,
          date,
          vendor,
          category: this.formCategory(),
          amount,
          status: this.formStatus(),
          receipt: this.formReceipt(),
        },
        ...list,
      ]);
    }
    this.showForm.set(false);
  }

  exportCsv(): void {
    const headers = ['Date', 'Vendor', 'Category', 'Amount (AED)', 'Status', 'Receipt'];
    const escape = (v: string | number | boolean) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...this.rows().map((r) =>
        [r.date, r.vendor, r.category, r.amount, r.status, r.receipt].map(escape).join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'expenses.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  askDelete(record: ExpenseRecord): void {
    this.pendingDelete.set(record);
  }

  confirmDelete(): void {
    const record = this.pendingDelete();
    if (!record) return;
    this.pendingDelete.set(null);

    const list = this.records();
    const index = list.findIndex((r) => r.id === record.id);
    if (index === -1) return;

    this.records.set(list.filter((r) => r.id !== record.id));
    this.lastDeleted.set({ record, index });
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.lastDeleted.set(null), 5000);
  }

  undoDelete(): void {
    const entry = this.lastDeleted();
    if (!entry) return;
    clearTimeout(this.undoTimer);
    this.records.update((list) => {
      const next = [...list];
      next.splice(Math.min(entry.index, next.length), 0, entry.record);
      return next;
    });
    this.lastDeleted.set(null);
  }
}
