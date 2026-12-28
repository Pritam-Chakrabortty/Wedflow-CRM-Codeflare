import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';

type AttendanceStatus = 'present' | 'late' | 'half-day' | 'on-leave' | 'absent';

interface AttendanceRecord {
  id: string;
  staff: string;
  date: string;
  checkIn: string;
  checkOut: string;
  hours: string;
  status: AttendanceStatus;
}

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './attendance.html',
  styleUrl: './attendance.scss',
})
export class Attendance {
  readonly statusOptions: readonly { value: AttendanceStatus; label: string }[] = [
    { value: 'present', label: 'Present' },
    { value: 'late', label: 'Late' },
    { value: 'half-day', label: 'Half-day' },
    { value: 'on-leave', label: 'On Leave' },
    { value: 'absent', label: 'Absent' },
  ];

  readonly columns: { key: keyof AttendanceRecord; title: string }[] = [
    { key: 'staff', title: 'Staff' },
    { key: 'date', title: 'Date' },
    { key: 'checkIn', title: 'Check-in' },
    { key: 'checkOut', title: 'Check-out' },
    { key: 'hours', title: 'Hours' },
    { key: 'status', title: 'Status' },
  ];

  records = signal<AttendanceRecord[]>([
    {
      id: 'ATT-01',
      staff: 'Ava Rose',
      date: '2026-12-20',
      checkIn: '08:55',
      checkOut: '18:02',
      hours: '9.1',
      status: 'present',
    },
    {
      id: 'ATT-02',
      staff: 'Omar Farouk',
      date: '2026-12-20',
      checkIn: '09:10',
      checkOut: '17:45',
      hours: '8.6',
      status: 'present',
    },
    {
      id: 'ATT-03',
      staff: 'Maya Chen',
      date: '2026-12-20',
      checkIn: '09:02',
      checkOut: '18:15',
      hours: '9.2',
      status: 'present',
    },
    {
      id: 'ATT-04',
      staff: 'Lina Nasser',
      date: '2026-12-20',
      checkIn: '08:48',
      checkOut: '17:50',
      hours: '9.0',
      status: 'present',
    },
    {
      id: 'ATT-05',
      staff: 'Karim Haddad',
      date: '2026-12-20',
      checkIn: '09:42',
      checkOut: '18:10',
      hours: '8.5',
      status: 'late',
    },
    {
      id: 'ATT-06',
      staff: 'Rania Khoury',
      date: '2026-12-20',
      checkIn: '09:00',
      checkOut: '17:30',
      hours: '8.5',
      status: 'present',
    },
    {
      id: 'ATT-07',
      staff: 'Tariq Aziz',
      date: '2026-12-20',
      checkIn: '—',
      checkOut: '—',
      hours: '0.0',
      status: 'on-leave',
    },
    {
      id: 'ATT-08',
      staff: 'Sofia Marino',
      date: '2026-12-20',
      checkIn: '09:35',
      checkOut: '14:05',
      hours: '4.5',
      status: 'half-day',
    },
  ]);

  statusFilter = signal<'all' | AttendanceStatus>('all');
  search = signal('');
  sort = signal<{ key: keyof AttendanceRecord; dir: 1 | -1 } | null>(null);

  showForm = signal(false);
  editingRecord = signal<AttendanceRecord | null>(null);

  formStaff = signal('');
  formDate = signal('');
  formCheckIn = signal('');
  formCheckOut = signal('');
  formHours = signal('');
  formStatus = signal<AttendanceStatus>('present');

  pendingDelete = signal<AttendanceRecord | null>(null);
  lastDeleted = signal<{ record: AttendanceRecord; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  presentCount = computed(() => this.records().filter((r) => r.status === 'present').length);
  lateCount = computed(() => this.records().filter((r) => r.status === 'late').length);

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const sf = this.statusFilter();

    const list = this.records().filter(
      (r) =>
        (sf === 'all' || r.status === sf) &&
        `${r.staff} ${r.date} ${r.status}`.toLowerCase().includes(term),
    );

    const s = this.sort();
    if (!s) return list;
    return [...list].sort((a, b) => {
      const diff = String(a[s.key]).localeCompare(String(b[s.key]));
      return diff * s.dir;
    });
  });

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.showForm.set(false);
    this.pendingDelete.set(null);
  }

  sortBy(key: keyof AttendanceRecord): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof AttendanceRecord): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(record: AttendanceRecord, status: AttendanceStatus): void {
    this.records.update((list) =>
      list.map((r) => (r.id === record.id ? { ...r, status } : r)),
    );
  }

  openNew(): void {
    this.editingRecord.set(null);
    this.formStaff.set('');
    this.formDate.set('2026-12-20');
    this.formCheckIn.set('');
    this.formCheckOut.set('');
    this.formHours.set('');
    this.formStatus.set('present');
    this.error.set('');
    this.showForm.set(true);
  }

  openEdit(record: AttendanceRecord): void {
    this.editingRecord.set(record);
    this.formStaff.set(record.staff);
    this.formDate.set(record.date);
    this.formCheckIn.set(record.checkIn === '—' ? '' : record.checkIn);
    this.formCheckOut.set(record.checkOut === '—' ? '' : record.checkOut);
    this.formHours.set(record.hours);
    this.formStatus.set(record.status);
    this.error.set('');
    this.showForm.set(true);
  }

  saveRecord(): void {
    const staff = this.formStaff().trim();
    const date = this.formDate();
    if (!staff || !date) {
      this.error.set('Please fill in Staff member and Date.');
      return;
    }

    const checkIn = this.formCheckIn().trim() || '—';
    const checkOut = this.formCheckOut().trim() || '—';
    const hours = this.formHours().trim() || '0.0';

    const editing = this.editingRecord();
    if (editing) {
      this.records.update((list) =>
        list.map((r) =>
          r.id === editing.id
            ? {
                ...r,
                staff,
                date,
                checkIn,
                checkOut,
                hours,
                status: this.formStatus(),
              }
            : r,
        ),
      );
    } else {
      const next = Math.max(10, ...this.records().map((r) => Number(r.id.slice(4)))) + 1;
      this.records.update((list) => [
        {
          id: `ATT-${next}`,
          staff,
          date,
          checkIn,
          checkOut,
          hours,
          status: this.formStatus(),
        },
        ...list,
      ]);
    }
    this.showForm.set(false);
  }

  exportCsv(): void {
    const headers = ['Staff', 'Date', 'Check-in', 'Check-out', 'Hours', 'Status'];
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...this.rows().map((r) =>
        [r.staff, r.date, r.checkIn, r.checkOut, r.hours, r.status].map(escape).join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'attendance.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  askDelete(record: AttendanceRecord): void {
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
