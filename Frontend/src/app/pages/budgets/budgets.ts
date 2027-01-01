import { Component, HostListener, computed, signal } from '@angular/core';

type BudgetStatus = 'active' | 'exceeded' | 'closed';
type BudgetCategory = 'Marketing' | 'Equipment' | 'Events' | 'Studio' | 'Operations';

interface BudgetRecord {
  id: string;
  name: string;
  category: BudgetCategory;
  period: string;
  allocated: number;
  spent: number;
  status: BudgetStatus;
}

@Component({
  selector: 'app-budgets',
  standalone: true,
  templateUrl: './budgets.html',
  styleUrl: './budgets.scss',
})
export class Budgets {
  readonly statusOptions: readonly { value: BudgetStatus; label: string }[] = [
    { value: 'active', label: 'Active' },
    { value: 'exceeded', label: 'Exceeded' },
    { value: 'closed', label: 'Closed' },
  ];

  readonly categoryOptions: readonly BudgetCategory[] = [
    'Marketing',
    'Equipment',
    'Events',
    'Studio',
    'Operations',
  ];

  readonly columns: { key: keyof BudgetRecord; title: string }[] = [
    { key: 'name', title: 'Budget' },
    { key: 'category', title: 'Category' },
    { key: 'period', title: 'Period' },
    { key: 'allocated', title: 'Allocated' },
    { key: 'spent', title: 'Spent' },
  ];

  records = signal<BudgetRecord[]>([
    {
      id: 'BDG-01',
      name: 'Q4 Marketing',
      category: 'Marketing',
      period: 'Oct–Dec',
      allocated: 40000,
      spent: 28500,
      status: 'active',
    },
    {
      id: 'BDG-02',
      name: 'Production equipment',
      category: 'Equipment',
      period: 'FY 2026',
      allocated: 120000,
      spent: 85400,
      status: 'active',
    },
    {
      id: 'BDG-03',
      name: 'NYE gala contingency',
      category: 'Events',
      period: 'Dec 2026',
      allocated: 25000,
      spent: 26000,
      status: 'exceeded',
    },
    {
      id: 'BDG-04',
      name: 'Studio lighting upgrade',
      category: 'Studio',
      period: 'Q4 2026',
      allocated: 35000,
      spent: 31200,
      status: 'active',
    },
    {
      id: 'BDG-05',
      name: 'Freelance crew pool',
      category: 'Operations',
      period: 'Dec 2026',
      allocated: 50000,
      spent: 42000,
      status: 'active',
    },
  ]);

  statusFilter = signal<'all' | BudgetStatus>('all');
  search = signal('');
  sort = signal<{ key: keyof BudgetRecord | 'remaining'; dir: 1 | -1 } | null>(null);

  showForm = signal(false);
  editingRecord = signal<BudgetRecord | null>(null);

  formName = signal('');
  formCategory = signal<BudgetCategory>('Marketing');
  formPeriod = signal('');
  formAllocated = signal('');
  formSpent = signal('');
  formStatus = signal<BudgetStatus>('active');

  pendingDelete = signal<BudgetRecord | null>(null);
  lastDeleted = signal<{ record: BudgetRecord; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  exceededItem = computed(() => this.records().find((r) => r.spent > r.allocated) ?? null);

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const sf = this.statusFilter();

    const list = this.records().filter(
      (r) =>
        (sf === 'all' || r.status === sf) &&
        `${r.name} ${r.category} ${r.period} ${r.status}`.toLowerCase().includes(term),
    );

    const s = this.sort();
    if (!s) return list;
    return [...list].sort((a, b) => {
      if (s.key === 'remaining') {
        return ((a.allocated - a.spent) - (b.allocated - b.spent)) * s.dir;
      }
      const x = a[s.key];
      const y = b[s.key];
      const diff =
        typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return diff * s.dir;
    });
  });

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.showForm.set(false);
    this.pendingDelete.set(null);
  }

  money(value: number): string {
    const abs = Math.abs(value).toLocaleString('en-US');
    return value < 0 ? `-AED ${abs}` : `AED ${abs}`;
  }

  sortBy(key: keyof BudgetRecord | 'remaining'): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof BudgetRecord | 'remaining'): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(record: BudgetRecord, status: BudgetStatus): void {
    this.records.update((list) =>
      list.map((r) => (r.id === record.id ? { ...r, status } : r)),
    );
  }

  openNew(): void {
    this.editingRecord.set(null);
    this.formName.set('');
    this.formCategory.set('Marketing');
    this.formPeriod.set('');
    this.formAllocated.set('');
    this.formSpent.set('0');
    this.formStatus.set('active');
    this.error.set('');
    this.showForm.set(true);
  }

  openEdit(record: BudgetRecord): void {
    this.editingRecord.set(record);
    this.formName.set(record.name);
    this.formCategory.set(record.category);
    this.formPeriod.set(record.period);
    this.formAllocated.set(String(record.allocated));
    this.formSpent.set(String(record.spent));
    this.formStatus.set(record.status);
    this.error.set('');
    this.showForm.set(true);
  }

  saveRecord(): void {
    const name = this.formName().trim();
    const period = this.formPeriod().trim();
    const allocated = Number(this.formAllocated());
    const spent = Number(this.formSpent() || 0);

    if (!name || !period || !(allocated > 0) || spent < 0) {
      this.error.set('Fill Budget name, Period, and Allocated amount above 0.');
      return;
    }

    const editing = this.editingRecord();
    if (editing) {
      this.records.update((list) =>
        list.map((r) =>
          r.id === editing.id
            ? {
                ...r,
                name,
                category: this.formCategory(),
                period,
                allocated,
                spent,
                status: this.formStatus(),
              }
            : r,
        ),
      );
    } else {
      const next = Math.max(10, ...this.records().map((r) => Number(r.id.slice(4)))) + 1;
      this.records.update((list) => [
        {
          id: `BDG-${next}`,
          name,
          category: this.formCategory(),
          period,
          allocated,
          spent,
          status: this.formStatus(),
        },
        ...list,
      ]);
    }
    this.showForm.set(false);
  }

  exportCsv(): void {
    const headers = ['Budget', 'Category', 'Period', 'Allocated (AED)', 'Spent (AED)', 'Remaining (AED)', 'Status'];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...this.rows().map((r) =>
        [r.name, r.category, r.period, r.allocated, r.spent, r.allocated - r.spent, r.status]
          .map(escape)
          .join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'budgets.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  askDelete(record: BudgetRecord): void {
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
