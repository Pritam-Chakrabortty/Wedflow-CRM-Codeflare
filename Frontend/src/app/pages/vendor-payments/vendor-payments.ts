import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';

type VendorPaymentStatus = 'scheduled' | 'pending' | 'paid' | 'overdue';
type VendorPaymentMethod = 'bank-transfer' | 'card' | 'cheque';

interface VendorPaymentRecord {
  id: string;
  vendor: string;
  invoice: string;
  due: string;
  amount: number;
  method: VendorPaymentMethod;
  status: VendorPaymentStatus;
}

@Component({
  selector: 'app-vendor-payments',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './vendor-payments.html',
  styleUrl: './vendor-payments.scss',
})
export class VendorPayments {
  readonly statusOptions: readonly { value: VendorPaymentStatus; label: string }[] = [
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'pending', label: 'Pending' },
    { value: 'paid', label: 'Paid' },
    { value: 'overdue', label: 'Overdue' },
  ];

  readonly methodOptions: readonly { value: VendorPaymentMethod; label: string }[] = [
    { value: 'bank-transfer', label: 'Bank transfer' },
    { value: 'card', label: 'Card' },
    { value: 'cheque', label: 'Cheque' },
  ];

  readonly columns: { key: keyof VendorPaymentRecord; title: string }[] = [
    { key: 'vendor', title: 'Vendor' },
    { key: 'invoice', title: 'Invoice' },
    { key: 'due', title: 'Due' },
    { key: 'amount', title: 'Amount' },
    { key: 'method', title: 'Method' },
    { key: 'status', title: 'Status' },
  ];

  records = signal<VendorPaymentRecord[]>([
    {
      id: 'VP-01',
      vendor: 'City Walk Events',
      invoice: 'VE-1023',
      due: '2026-12-25',
      amount: 15000,
      method: 'bank-transfer',
      status: 'scheduled',
    },
    {
      id: 'VP-02',
      vendor: 'Catering Partners LLC',
      invoice: 'VE-1019',
      due: '2026-12-18',
      amount: 38500,
      method: 'bank-transfer',
      status: 'overdue',
    },
    {
      id: 'VP-03',
      vendor: 'Lumina AV Rigging',
      invoice: 'VE-1026',
      due: '2026-12-29',
      amount: 12400,
      method: 'card',
      status: 'pending',
    },
    {
      id: 'VP-04',
      vendor: 'Bloom & Co. Florals',
      invoice: 'VE-1014',
      due: '2026-12-15',
      amount: 9200,
      method: 'bank-transfer',
      status: 'paid',
    },
    {
      id: 'VP-05',
      vendor: 'Desert Sound Systems',
      invoice: 'VE-1028',
      due: '2027-01-04',
      amount: 18000,
      method: 'cheque',
      status: 'scheduled',
    },
    {
      id: 'VP-06',
      vendor: 'CineRentals Dubai',
      invoice: 'VE-1011',
      due: '2026-12-10',
      amount: 7600,
      method: 'card',
      status: 'paid',
    },
  ]);

  statusFilter = signal<'all' | VendorPaymentStatus>('all');
  search = signal('');
  sort = signal<{ key: keyof VendorPaymentRecord; dir: 1 | -1 } | null>(null);

  showForm = signal(false);
  editingRecord = signal<VendorPaymentRecord | null>(null);

  formVendor = signal('');
  formInvoice = signal('');
  formDue = signal('');
  formAmount = signal('');
  formMethod = signal<VendorPaymentMethod>('bank-transfer');
  formStatus = signal<VendorPaymentStatus>('pending');

  pendingDelete = signal<VendorPaymentRecord | null>(null);
  lastDeleted = signal<{ record: VendorPaymentRecord; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  overdueFirst = computed(() => this.records().find((r) => r.status === 'overdue') ?? null);

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const sf = this.statusFilter();

    const list = this.records().filter(
      (r) =>
        (sf === 'all' || r.status === sf) &&
        `${r.vendor} ${r.invoice} ${r.method} ${r.status}`.toLowerCase().includes(term),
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

  sortBy(key: keyof VendorPaymentRecord): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof VendorPaymentRecord): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(record: VendorPaymentRecord, status: VendorPaymentStatus): void {
    this.records.update((list) =>
      list.map((r) => (r.id === record.id ? { ...r, status } : r)),
    );
  }

  openNew(): void {
    this.editingRecord.set(null);
    this.formVendor.set('');
    this.formInvoice.set('');
    this.formDue.set('2026-12-30');
    this.formAmount.set('');
    this.formMethod.set('bank-transfer');
    this.formStatus.set('pending');
    this.error.set('');
    this.showForm.set(true);
  }

  openEdit(record: VendorPaymentRecord): void {
    this.editingRecord.set(record);
    this.formVendor.set(record.vendor);
    this.formInvoice.set(record.invoice);
    this.formDue.set(record.due);
    this.formAmount.set(String(record.amount));
    this.formMethod.set(record.method);
    this.formStatus.set(record.status);
    this.error.set('');
    this.showForm.set(true);
  }

  saveRecord(): void {
    const vendor = this.formVendor().trim();
    const invoice = this.formInvoice().trim();
    const due = this.formDue();
    const amount = Number(this.formAmount());

    if (!vendor || !invoice || !due || !(amount > 0)) {
      this.error.set('Fill Vendor, Invoice ref, Due date, and Amount above 0.');
      return;
    }

    const editing = this.editingRecord();
    if (editing) {
      this.records.update((list) =>
        list.map((r) =>
          r.id === editing.id
            ? {
                ...r,
                vendor,
                invoice,
                due,
                amount,
                method: this.formMethod(),
                status: this.formStatus(),
              }
            : r,
        ),
      );
    } else {
      const next = Math.max(10, ...this.records().map((r) => Number(r.id.slice(3)))) + 1;
      this.records.update((list) => [
        {
          id: `VP-${next}`,
          vendor,
          invoice,
          due,
          amount,
          method: this.formMethod(),
          status: this.formStatus(),
        },
        ...list,
      ]);
    }
    this.showForm.set(false);
  }

  exportCsv(): void {
    const headers = ['Vendor', 'Invoice', 'Due', 'Amount (AED)', 'Method', 'Status'];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...this.rows().map((r) =>
        [r.vendor, r.invoice, r.due, r.amount, r.method, r.status].map(escape).join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vendor-payments.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  askDelete(record: VendorPaymentRecord): void {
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
