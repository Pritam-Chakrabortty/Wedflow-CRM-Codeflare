import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';

type Status = 'draft' | 'sent' | 'accepted' | 'declined';

interface Quote {
  ref: string;
  client: string;
  event: string;
  total: number;
  validUntil: string;
  status: Status;
}

@Component({
  selector: 'app-quotations',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './quotations.html',
  styleUrl: './quotations.scss',
})
export class Quotations {
  readonly tabs = ['all', 'draft', 'sent', 'accepted', 'declined'] as const;
  readonly statusOptions: readonly Status[] = ['draft', 'sent', 'accepted', 'declined'];
  readonly columns: { key: keyof Quote; title: string }[] = [
    { key: 'ref', title: 'Ref' },
    { key: 'client', title: 'Client' },
    { key: 'event', title: 'Event type' },
    { key: 'total', title: 'Total' },
    { key: 'validUntil', title: 'Valid until' },
    { key: 'status', title: 'Status' },
  ];

  quotes = signal<Quote[]>([
    { ref: 'QT-2041', client: 'Nora Al-Farsi', event: 'Luxury Wedding', total: 114000, validUntil: '2027-01-05', status: 'sent' },
    { ref: 'QT-2044', client: 'Lumina Retail Group', event: 'Product Launch', total: 111600, validUntil: '2027-01-10', status: 'draft' },
    { ref: 'QT-2036', client: 'Sara & Omar Haddad', event: 'Pre-Wedding Shoot', total: 22500, validUntil: '2026-12-30', status: 'accepted' },
    { ref: 'QT-2030', client: 'Yusuf Ali', event: 'Anniversary Dinner', total: 19100, validUntil: '2026-12-20', status: 'declined' },
    { ref: 'QT-2048', client: 'Cedar & Co. Law', event: 'Annual Gala', total: 125500, validUntil: '2027-01-25', status: 'draft' },
  ]);

  tab = signal<(typeof this.tabs)[number]>('all');
  search = signal('');
  sort = signal<{ key: keyof Quote; dir: 1 | -1 } | null>(null);
  showForm = signal(false);
  pendingDelete = signal<Quote | null>(null);
  lastDeleted = signal<{ quote: Quote; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  count = (s: Status) => this.quotes().filter((q) => q.status === s).length;

  pipeline = computed(() =>
    this.quotes()
      .filter((q) => q.status === 'sent' || q.status === 'draft')
      .reduce((sum, q) => sum + q.total, 0),
  );

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const tab = this.tab();
    const list = this.quotes().filter(
      (q) =>
        (tab === 'all' || q.status === tab) &&
        `${q.ref} ${q.client} ${q.event}`.toLowerCase().includes(term),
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

  sortBy(key: keyof Quote): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof Quote): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(quote: Quote, status: Status): void {
    this.quotes.update((list) =>
      list.map((q) => (q.ref === quote.ref ? { ...q, status } : q)),
    );
  }

  add(client: string, event: string, total: string, validUntil: string): void {
    if (!client.trim() || !event.trim() || !(Number(total) > 0) || !validUntil) {
      this.error.set('Fill all fields. Total must be above 0.');
      return;
    }
    const next = Math.max(2000, ...this.quotes().map((q) => Number(q.ref.slice(3)))) + 1;
    this.quotes.update((list) => [
      { ref: `QT-${next}`, client: client.trim(), event: event.trim(), total: Number(total), validUntil, status: 'draft' },
      ...list,
    ]);
    this.showForm.set(false);
  }

  askDelete(quote: Quote): void {
    this.pendingDelete.set(quote);
  }

  confirmDelete(): void {
    const quote = this.pendingDelete();
    if (!quote) return;
    this.pendingDelete.set(null);

    const list = this.quotes();
    const index = list.findIndex((q) => q.ref === quote.ref);
    if (index === -1) return;

    this.quotes.set(list.filter((q) => q.ref !== quote.ref));
    this.lastDeleted.set({ quote, index });
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.lastDeleted.set(null), 5000);
  }

  undoDelete(): void {
    const entry = this.lastDeleted();
    if (!entry) return;
    clearTimeout(this.undoTimer);
    this.quotes.update((list) => {
      const next = [...list];
      next.splice(Math.min(entry.index, next.length), 0, entry.quote);
      return next;
    });
    this.lastDeleted.set(null);
  }
}
