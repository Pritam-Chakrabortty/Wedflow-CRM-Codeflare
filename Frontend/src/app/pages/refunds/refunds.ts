import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';

type RefundStatus = 'pending' | 'approved' | 'processed' | 'rejected';

interface RefundRecord {
  ref: string;
  client: string;
  booking: string;
  date: string;
  amount: number;
  reason: string;
  status: RefundStatus;
}

@Component({
  selector: 'app-refunds',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './refunds.html',
  styleUrl: './refunds.scss',
})
export class Refunds {
  readonly statusOptions: readonly { value: RefundStatus; label: string }[] = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'processed', label: 'Processed' },
    { value: 'rejected', label: 'Rejected' },
  ];

  readonly columns: { key: keyof RefundRecord; title: string }[] = [
    { key: 'ref', title: 'Ref' },
    { key: 'client', title: 'Client' },
    { key: 'booking', title: 'Booking' },
    { key: 'date', title: 'Requested' },
    { key: 'amount', title: 'Amount' },
    { key: 'reason', title: 'Reason' },
    { key: 'status', title: 'Status' },
  ];

  records = signal<RefundRecord[]>([
    {
      ref: 'RFD-401',
      client: 'Yusuf Ali',
      booking: 'BK-1042',
      date: '2026-12-18',
      amount: 8000,
      reason: 'Event rescheduled',
      status: 'pending',
    },
    {
      ref: 'RFD-402',
      client: 'Lumina Retail Group',
      booking: 'BK-1051',
      date: '2026-12-16',
      amount: 11200,
      reason: 'Reduced camera crew',
      status: 'approved',
    },
    {
      ref: 'RFD-403',
      client: 'Sara & Omar Haddad',
      booking: 'BK-1058',
      date: '2026-12-12',
      amount: 5600,
      reason: 'Unused drone package',
      status: 'pending',
    },
    {
      ref: 'RFD-398',
      client: 'Noor Events Agency',
      booking: 'BK-1030',
      date: '2026-12-04',
      amount: 6400,
      reason: 'Overpayment adjustment',
      status: 'processed',
    },
  ]);

  statusFilter = signal<'all' | RefundStatus>('all');
  search = signal('');
  sort = signal<{ key: keyof RefundRecord; dir: 1 | -1 } | null>(null);

  showForm = signal(false);
  editingRecord = signal<RefundRecord | null>(null);

  formClient = signal('');
  formBooking = signal('');
  formDate = signal('');
  formAmount = signal('');
  formReason = signal('');
  formStatus = signal<RefundStatus>('pending');

  pendingDelete = signal<RefundRecord | null>(null);
  lastDeleted = signal<{ record: RefundRecord; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  pendingTotal = computed(() =>
    this.records()
      .filter((r) => r.status === 'pending' || r.status === 'approved')
      .reduce((sum, r) => sum + r.amount, 0),
  );

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const sf = this.statusFilter();

    const list = this.records().filter(
      (r) =>
        (sf === 'all' || r.status === sf) &&
        `${r.ref} ${r.client} ${r.booking} ${r.reason} ${r.status}`.toLowerCase().includes(term),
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

  sortBy(key: keyof RefundRecord): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof RefundRecord): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(record: RefundRecord, status: RefundStatus): void {
    this.records.update((list) =>
      list.map((r) => (r.ref === record.ref ? { ...r, status } : r)),
    );
  }

  openNew(): void {
    this.editingRecord.set(null);
    this.formClient.set('');
    this.formBooking.set('');
    this.formDate.set('2026-12-20');
    this.formAmount.set('');
    this.formReason.set('');
    this.formStatus.set('pending');
    this.error.set('');
    this.showForm.set(true);
  }

  openEdit(record: RefundRecord): void {
    this.editingRecord.set(record);
    this.formClient.set(record.client);
    this.formBooking.set(record.booking);
    this.formDate.set(record.date);
    this.formAmount.set(String(record.amount));
    this.formReason.set(record.reason);
    this.formStatus.set(record.status);
    this.error.set('');
    this.showForm.set(true);
  }

  saveRecord(): void {
    const client = this.formClient().trim();
    const booking = this.formBooking().trim() || 'BK-1060';
    const date = this.formDate();
    const amount = Number(this.formAmount());
    const reason = this.formReason().trim() || 'Client request';

    if (!client || !date || !(amount > 0)) {
      this.error.set('Fill Client, Date, and Amount above 0.');
      return;
    }

    const editing = this.editingRecord();
    if (editing) {
      this.records.update((list) =>
        list.map((r) =>
          r.ref === editing.ref
            ? { ...r, client, booking, date, amount, reason, status: this.formStatus() }
            : r,
        ),
      );
    } else {
      const next = Math.max(400, ...this.records().map((r) => Number(r.ref.slice(4)) || 400)) + 1;
      this.records.update((list) => [
        {
          ref: `RFD-${next}`,
          client,
          booking,
          date,
          amount,
          reason,
          status: this.formStatus(),
        },
        ...list,
      ]);
    }
    this.showForm.set(false);
  }

  exportCsv(): void {
    const headers = ['Ref', 'Client', 'Booking', 'Requested', 'Amount (AED)', 'Reason', 'Status'];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...this.rows().map((r) =>
        [r.ref, r.client, r.booking, r.date, r.amount, r.reason, r.status].map(escape).join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'refunds.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  askDelete(record: RefundRecord): void {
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
