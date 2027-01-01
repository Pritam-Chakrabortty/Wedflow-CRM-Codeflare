import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';

type LeaveStatus = 'pending' | 'approved' | 'rejected';
type LeaveType = 'Annual' | 'Sick' | 'Personal' | 'Emergency' | 'Unpaid';

interface LeaveRecord {
  id: string;
  staff: string;
  type: LeaveType;
  from: string;
  to: string;
  days: number;
  reason: string;
  status: LeaveStatus;
}

@Component({
  selector: 'app-leave-management',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './leave-management.html',
  styleUrl: './leave-management.scss',
})
export class LeaveManagement {
  readonly statusOptions: readonly { value: LeaveStatus; label: string }[] = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ];

  readonly typeOptions: readonly LeaveType[] = [
    'Annual',
    'Sick',
    'Personal',
    'Emergency',
    'Unpaid',
  ];

  readonly columns: { key: keyof LeaveRecord; title: string }[] = [
    { key: 'staff', title: 'Staff' },
    { key: 'type', title: 'Type' },
    { key: 'from', title: 'From' },
    { key: 'to', title: 'To' },
    { key: 'days', title: 'Days' },
    { key: 'reason', title: 'Reason' },
    { key: 'status', title: 'Status' },
  ];

  records = signal<LeaveRecord[]>([
    {
      id: 'LV-01',
      staff: 'Tariq Aziz',
      type: 'Annual',
      from: '2026-12-22',
      to: '2026-12-26',
      days: 5,
      reason: 'Family trip',
      status: 'approved',
    },
    {
      id: 'LV-02',
      staff: 'Sofia Marino',
      type: 'Sick',
      from: '2026-12-20',
      to: '2026-12-21',
      days: 2,
      reason: 'Medical certificate provided',
      status: 'approved',
    },
    {
      id: 'LV-03',
      staff: 'Rania Khoury',
      type: 'Annual',
      from: '2027-01-15',
      to: '2027-01-22',
      days: 6,
      reason: 'Winter holiday',
      status: 'pending',
    },
    {
      id: 'LV-04',
      staff: 'Karim Haddad',
      type: 'Personal',
      from: '2026-12-29',
      to: '2026-12-30',
      days: 2,
      reason: 'Family obligation',
      status: 'pending',
    },
    {
      id: 'LV-05',
      staff: 'Omar Khalil',
      type: 'Emergency',
      from: '2026-12-14',
      to: '2026-12-14',
      days: 1,
      reason: 'Urgent home repair',
      status: 'rejected',
    },
  ]);

  statusFilter = signal<'all' | LeaveStatus>('all');
  search = signal('');
  sort = signal<{ key: keyof LeaveRecord; dir: 1 | -1 } | null>(null);

  showForm = signal(false);
  editingRecord = signal<LeaveRecord | null>(null);

  formStaff = signal('');
  formType = signal<LeaveType>('Annual');
  formFrom = signal('');
  formTo = signal('');
  formDays = signal('');
  formReason = signal('');
  formStatus = signal<LeaveStatus>('pending');

  pendingDelete = signal<LeaveRecord | null>(null);
  lastDeleted = signal<{ record: LeaveRecord; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const sf = this.statusFilter();

    const list = this.records().filter(
      (r) =>
        (sf === 'all' || r.status === sf) &&
        `${r.staff} ${r.type} ${r.reason} ${r.status}`.toLowerCase().includes(term),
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

  sortBy(key: keyof LeaveRecord): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof LeaveRecord): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(record: LeaveRecord, status: LeaveStatus): void {
    this.records.update((list) =>
      list.map((r) => (r.id === record.id ? { ...r, status } : r)),
    );
  }

  openNew(): void {
    this.editingRecord.set(null);
    this.formStaff.set('');
    this.formType.set('Annual');
    this.formFrom.set('');
    this.formTo.set('');
    this.formDays.set('');
    this.formReason.set('');
    this.formStatus.set('pending');
    this.error.set('');
    this.showForm.set(true);
  }

  openEdit(record: LeaveRecord): void {
    this.editingRecord.set(record);
    this.formStaff.set(record.staff);
    this.formType.set(record.type);
    this.formFrom.set(record.from);
    this.formTo.set(record.to);
    this.formDays.set(String(record.days));
    this.formReason.set(record.reason);
    this.formStatus.set(record.status);
    this.error.set('');
    this.showForm.set(true);
  }

  saveRecord(): void {
    const staff = this.formStaff().trim();
    const from = this.formFrom();
    const to = this.formTo();
    if (!staff || !from || !to) {
      this.error.set('Please fill in Staff member, From, and To dates.');
      return;
    }

    let days = Number(this.formDays());
    if (!(days > 0)) {
      const diffMs = new Date(to).getTime() - new Date(from).getTime();
      days = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);
    }

    const reason = this.formReason().trim() || '—';
    const editing = this.editingRecord();
    if (editing) {
      this.records.update((list) =>
        list.map((r) =>
          r.id === editing.id
            ? {
                ...r,
                staff,
                type: this.formType(),
                from,
                to,
                days,
                reason,
                status: this.formStatus(),
              }
            : r,
        ),
      );
    } else {
      const next = Math.max(10, ...this.records().map((r) => Number(r.id.slice(3)))) + 1;
      this.records.update((list) => [
        {
          id: `LV-${next}`,
          staff,
          type: this.formType(),
          from,
          to,
          days,
          reason,
          status: this.formStatus(),
        },
        ...list,
      ]);
    }
    this.showForm.set(false);
  }

  exportCsv(): void {
    const headers = ['Staff', 'Type', 'From', 'To', 'Days', 'Reason', 'Status'];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...this.rows().map((r) =>
        [r.staff, r.type, r.from, r.to, r.days, r.reason, r.status].map(escape).join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leave-management.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  askDelete(record: LeaveRecord): void {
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
