import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';

type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';
type InvoiceCategory = 'Planning' | 'Videography' | 'Studio' | 'Venue' | 'Rental' | 'Production';

interface InvoiceRecord {
  ref: string;
  client: string;
  category: InvoiceCategory;
  issued: string;
  due: string;
  amount: number;
  status: InvoiceStatus;
}

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './invoices.html',
  styleUrl: './invoices.scss',
})
export class Invoices {
  readonly statusOptions: readonly { value: InvoiceStatus; label: string }[] = [
    { value: 'draft', label: 'Draft' },
    { value: 'sent', label: 'Sent' },
    { value: 'paid', label: 'Paid' },
    { value: 'overdue', label: 'Overdue' },
  ];

  readonly categoryOptions: readonly InvoiceCategory[] = [
    'Planning',
    'Videography',
    'Studio',
    'Venue',
    'Rental',
    'Production',
  ];

  readonly columns: { key: keyof InvoiceRecord; title: string }[] = [
    { key: 'ref', title: 'Ref' },
    { key: 'client', title: 'Client' },
    { key: 'category', title: 'Category' },
    { key: 'issued', title: 'Issued' },
    { key: 'due', title: 'Due' },
    { key: 'amount', title: 'Amount' },
    { key: 'status', title: 'Status' },
  ];

  records = signal<InvoiceRecord[]>([
    {
      ref: 'INV-3391',
      client: 'Lumina Retail Group',
      category: 'Videography',
      issued: '2026-12-15',
      due: '2027-01-14',
      amount: 12500,
      status: 'paid',
    },
    {
      ref: 'INV-3388',
      client: 'Nora Al-Farsi',
      category: 'Planning',
      issued: '2026-12-12',
      due: '2027-01-11',
      amount: 45000,
      status: 'paid',
    },
    {
      ref: 'INV-3402',
      client: 'Sara & Omar Haddad',
      category: 'Studio',
      issued: '2026-12-18',
      due: '2027-01-17',
      amount: 7500,
      status: 'sent',
    },
    {
      ref: 'INV-3375',
      client: 'The Artisan Hotel',
      category: 'Venue',
      issued: '2026-12-05',
      due: '2026-12-20',
      amount: 60000,
      status: 'paid',
    },
    {
      ref: 'INV-3410',
      client: 'Yusuf Ali',
      category: 'Rental',
      issued: '2026-12-20',
      due: '2027-01-19',
      amount: 8000,
      status: 'draft',
    },
    {
      ref: 'INV-3415',
      client: 'Cedar & Co. Law',
      category: 'Production',
      issued: '2026-12-21',
      due: '2027-01-20',
      amount: 15000,
      status: 'sent',
    },
    {
      ref: 'INV-3350',
      client: 'Noor Events Agency',
      category: 'Production',
      issued: '2026-11-28',
      due: '2026-12-13',
      amount: 22000,
      status: 'overdue',
    },
  ]);

  statusFilter = signal<'all' | InvoiceStatus>('all');
  search = signal('');
  sort = signal<{ key: keyof InvoiceRecord; dir: 1 | -1 } | null>(null);

  showForm = signal(false);
  editingRecord = signal<InvoiceRecord | null>(null);

  formRef = signal('');
  formClient = signal('');
  formCategory = signal<InvoiceCategory>('Planning');
  formIssued = signal('');
  formDue = signal('');
  formAmount = signal('');
  formStatus = signal<InvoiceStatus>('draft');

  pendingDelete = signal<InvoiceRecord | null>(null);
  lastDeleted = signal<{ record: InvoiceRecord; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  overdueFirst = computed(() => this.records().find((r) => r.status === 'overdue') ?? null);

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const sf = this.statusFilter();

    const list = this.records().filter(
      (r) =>
        (sf === 'all' || r.status === sf) &&
        `${r.ref} ${r.client} ${r.category} ${r.status}`.toLowerCase().includes(term),
    );

    const s = this.sort();
    if (!s) return list;
    return [...list].sort((a, b) => {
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
    return 'AED ' + value.toLocaleString('en-US');
  }

  sortBy(key: keyof InvoiceRecord): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof InvoiceRecord): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(record: InvoiceRecord, status: InvoiceStatus): void {
    this.records.update((list) =>
      list.map((r) => (r.ref === record.ref ? { ...r, status } : r)),
    );
  }

  openNew(): void {
    const nextNum = Math.max(3400, ...this.records().map((r) => Number(r.ref.slice(4)) || 3400)) + 1;
    this.editingRecord.set(null);
    this.formRef.set(`INV-${nextNum}`);
    this.formClient.set('');
    this.formCategory.set('Planning');
    this.formIssued.set('2026-12-21');
    this.formDue.set('2027-01-20');
    this.formAmount.set('');
    this.formStatus.set('draft');
    this.error.set('');
    this.showForm.set(true);
  }

  openEdit(record: InvoiceRecord): void {
    this.editingRecord.set(record);
    this.formRef.set(record.ref);
    this.formClient.set(record.client);
    this.formCategory.set(record.category);
    this.formIssued.set(record.issued);
    this.formDue.set(record.due);
    this.formAmount.set(String(record.amount));
    this.formStatus.set(record.status);
    this.error.set('');
    this.showForm.set(true);
  }

  saveRecord(): void {
    const ref = this.formRef().trim();
    const client = this.formClient().trim();
    const issued = this.formIssued();
    const due = this.formDue();
    const amount = Number(this.formAmount());

    if (!ref || !client || !issued || !due || !(amount > 0)) {
      this.error.set('Fill Reference, Client, Issue date, Due date, and Amount above 0.');
      return;
    }

    const editing = this.editingRecord();
    if (editing) {
      this.records.update((list) =>
        list.map((r) =>
          r.ref === editing.ref
            ? {
                ref,
                client,
                category: this.formCategory(),
                issued,
                due,
                amount,
                status: this.formStatus(),
              }
            : r,
        ),
      );
    } else {
      this.records.update((list) => [
        {
          ref,
          client,
          category: this.formCategory(),
          issued,
          due,
          amount,
          status: this.formStatus(),
        },
        ...list,
      ]);
    }
    this.showForm.set(false);
  }

  exportCsv(): void {
    const headers = ['Ref', 'Client', 'Category', 'Issued', 'Due', 'Amount (AED)', 'Status'];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...this.rows().map((r) =>
        [r.ref, r.client, r.category, r.issued, r.due, r.amount, r.status].map(escape).join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'invoices.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  askDelete(record: InvoiceRecord): void {
    this.pendingDelete.set(record);
  }

  confirmDelete(): void {
    const record = this.pendingDelete();
    if (!record) return;
    this.pendingDelete.set(null);

    const list = this.records();
    const index = list.findIndex((r) => r.ref === record.ref);
    if (index === -1) return;

    this.records.set(list.filter((r) => r.ref !== record.ref));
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
