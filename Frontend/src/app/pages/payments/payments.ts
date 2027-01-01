import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';

type PaymentStatus = 'completed' | 'pending' | 'failed';
type PaymentMethod = 'bank-transfer' | 'card' | 'cash';

interface PaymentRecord {
  ref: string;
  date: string;
  client: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  invoice: string;
}

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './payments.html',
  styleUrl: './payments.scss',
})
export class Payments {
  readonly statusOptions: readonly { value: PaymentStatus; label: string }[] = [
    { value: 'completed', label: 'Completed' },
    { value: 'pending', label: 'Pending' },
    { value: 'failed', label: 'Failed' },
  ];

  readonly methodOptions: readonly { value: PaymentMethod; label: string }[] = [
    { value: 'bank-transfer', label: 'Bank transfer' },
    { value: 'card', label: 'Card' },
    { value: 'cash', label: 'Cash' },
  ];

  readonly columns: { key: keyof PaymentRecord; title: string }[] = [
    { key: 'ref', title: 'Ref' },
    { key: 'date', title: 'Date' },
    { key: 'client', title: 'Client' },
    { key: 'method', title: 'Method' },
    { key: 'amount', title: 'Amount' },
    { key: 'status', title: 'Status' },
    { key: 'invoice', title: 'Invoice' },
  ];

  records = signal<PaymentRecord[]>([
    {
      ref: 'PAY-3391',
      date: '2026-12-19',
      client: 'Lumina Retail Group',
      method: 'bank-transfer',
      amount: 12500,
      status: 'completed',
      invoice: 'INV-3391',
    },
    {
      ref: 'PAY-3388',
      date: '2026-12-17',
      client: 'Nora Al-Farsi',
      method: 'card',
      amount: 45000,
      status: 'completed',
      invoice: 'INV-3388',
    },
    {
      ref: 'PAY-3402',
      date: '2026-12-20',
      client: 'Sara & Omar Haddad',
      method: 'bank-transfer',
      amount: 7500,
      status: 'pending',
      invoice: 'INV-3402',
    },
    {
      ref: 'PAY-3375',
      date: '2026-12-10',
      client: 'The Artisan Hotel',
      method: 'bank-transfer',
      amount: 60000,
      status: 'completed',
      invoice: 'INV-3375',
    },
    {
      ref: 'PAY-3410',
      date: '2026-12-21',
      client: 'Yusuf Ali',
      method: 'cash',
      amount: 8000,
      status: 'pending',
      invoice: 'INV-3410',
    },
    {
      ref: 'PAY-3360',
      date: '2026-12-01',
      client: 'Noor Events Agency',
      method: 'bank-transfer',
      amount: 22000,
      status: 'completed',
      invoice: 'INV-3360',
    },
    {
      ref: 'PAY-3415',
      date: '2026-12-22',
      client: 'Cedar & Co. Law',
      method: 'card',
      amount: 15000,
      status: 'failed',
      invoice: 'INV-3415',
    },
  ]);

  statusFilter = signal<'all' | PaymentStatus>('all');
  search = signal('');
  sort = signal<{ key: keyof PaymentRecord; dir: 1 | -1 } | null>(null);

  showForm = signal(false);
  editingRecord = signal<PaymentRecord | null>(null);

  formRef = signal('');
  formDate = signal('');
  formClient = signal('');
  formMethod = signal<PaymentMethod>('bank-transfer');
  formAmount = signal('');
  formStatus = signal<PaymentStatus>('pending');
  formInvoice = signal('');

  pendingDelete = signal<PaymentRecord | null>(null);
  lastDeleted = signal<{ record: PaymentRecord; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  failedCount = computed(() => this.records().filter((r) => r.status === 'failed').length);
  pendingCount = computed(() => this.records().filter((r) => r.status === 'pending').length);
  pendingTotal = computed(() =>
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
        `${r.ref} ${r.client} ${r.method} ${r.invoice} ${r.status}`.toLowerCase().includes(term),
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

  sortBy(key: keyof PaymentRecord): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof PaymentRecord): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(record: PaymentRecord, status: PaymentStatus): void {
    this.records.update((list) =>
      list.map((r) => (r.ref === record.ref ? { ...r, status } : r)),
    );
  }

  openNew(): void {
    const nextNum = Math.max(3400, ...this.records().map((r) => Number(r.ref.slice(4)) || 3400)) + 1;
    this.editingRecord.set(null);
    this.formRef.set(`PAY-${nextNum}`);
    this.formDate.set('2026-12-22');
    this.formClient.set('');
    this.formMethod.set('bank-transfer');
    this.formAmount.set('');
    this.formStatus.set('pending');
    this.formInvoice.set(`INV-${nextNum}`);
    this.error.set('');
    this.showForm.set(true);
  }

  openEdit(record: PaymentRecord): void {
    this.editingRecord.set(record);
    this.formRef.set(record.ref);
    this.formDate.set(record.date);
    this.formClient.set(record.client);
    this.formMethod.set(record.method);
    this.formAmount.set(String(record.amount));
    this.formStatus.set(record.status);
    this.formInvoice.set(record.invoice);
    this.error.set('');
    this.showForm.set(true);
  }

  saveRecord(): void {
    const ref = this.formRef().trim();
    const date = this.formDate();
    const client = this.formClient().trim();
    const amount = Number(this.formAmount());

    if (!ref || !date || !client || !(amount > 0)) {
      this.error.set('Fill Reference, Date, Client, and Amount above 0.');
      return;
    }

    const invoice = this.formInvoice().trim() || '—';
    const editing = this.editingRecord();
    if (editing) {
      this.records.update((list) =>
        list.map((r) =>
          r.ref === editing.ref
            ? {
                ref,
                date,
                client,
                method: this.formMethod(),
                amount,
                status: this.formStatus(),
                invoice,
              }
            : r,
        ),
      );
    } else {
      this.records.update((list) => [
        {
          ref,
          date,
          client,
          method: this.formMethod(),
          amount,
          status: this.formStatus(),
          invoice,
        },
        ...list,
      ]);
    }
    this.showForm.set(false);
  }

  exportCsv(): void {
    const headers = ['Ref', 'Date', 'Client', 'Method', 'Amount (AED)', 'Status', 'Invoice'];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...this.rows().map((r) =>
        [r.ref, r.date, r.client, r.method, r.amount, r.status, r.invoice].map(escape).join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'payments.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  askDelete(record: PaymentRecord): void {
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
