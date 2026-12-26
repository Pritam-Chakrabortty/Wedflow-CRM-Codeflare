import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';

type ContractStatus = 'draft' | 'sent' | 'signed' | 'expired';

interface ContractItem {
  ref: string;
  client: string;
  project: string;
  type: string;
  value: number;
  sentDate: string;
  status: ContractStatus;
}

@Component({
  selector: 'app-contracts',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './contracts.html',
  styleUrl: './contracts.scss',
})
export class Contracts {
  readonly tabs = ['all', 'draft', 'sent', 'signed', 'expired'] as const;
  readonly statusOptions: readonly ContractStatus[] = ['draft', 'sent', 'signed', 'expired'];
  readonly typeOptions: readonly string[] = [
    'Service Agreement',
    'Photography Contract',
    'Production Agreement',
    'Rental Agreement',
  ];
  readonly columns: { key: keyof ContractItem; title: string }[] = [
    { key: 'ref', title: 'Ref' },
    { key: 'client', title: 'Client' },
    { key: 'project', title: 'Project' },
    { key: 'type', title: 'Type' },
    { key: 'value', title: 'Value' },
    { key: 'sentDate', title: 'Sent' },
    { key: 'status', title: 'Status' },
  ];

  contracts = signal<ContractItem[]>([
    {
      ref: 'CTR-1102',
      client: 'Nora Al-Farsi',
      project: 'Palace Wedding',
      type: 'Service Agreement',
      value: 129500,
      sentDate: '2026-12-10',
      status: 'signed',
    },
    {
      ref: 'CTR-1105',
      client: 'Lumina Retail Group',
      project: 'Product Launch Film',
      type: 'Service Agreement',
      value: 78000,
      sentDate: '2026-12-17',
      status: 'sent',
    },
    {
      ref: 'CTR-1098',
      client: 'Sara & Omar Haddad',
      project: 'Pre-Wedding Shoot',
      type: 'Photography Contract',
      value: 22500,
      sentDate: '2026-12-02',
      status: 'signed',
    },
    {
      ref: 'CTR-1110',
      client: 'Noor Events Agency',
      project: 'Ramadan Iftar',
      type: 'Production Agreement',
      value: 64000,
      sentDate: '2026-12-19',
      status: 'sent',
    },
    {
      ref: 'CTR-1090',
      client: 'Yusuf Ali',
      project: 'Anniversary Dinner',
      type: 'Rental Agreement',
      value: 28000,
      sentDate: '2026-11-20',
      status: 'expired',
    },
    {
      ref: 'CTR-1112',
      client: 'Cedar & Co. Law',
      project: 'Annual Gala',
      type: 'Service Agreement',
      value: 75000,
      sentDate: '2026-12-20',
      status: 'draft',
    },
  ]);

  tab = signal<(typeof this.tabs)[number]>('all');
  search = signal('');
  sort = signal<{ key: keyof ContractItem; dir: 1 | -1 } | null>(null);
  showForm = signal(false);
  pendingDelete = signal<ContractItem | null>(null);
  lastDeleted = signal<{ contract: ContractItem; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  count = (s: ContractStatus) => this.contracts().filter((c) => c.status === s).length;

  awaitingValue = computed(() =>
    this.contracts()
      .filter((c) => c.status === 'sent')
      .reduce((sum, c) => sum + c.value, 0),
  );

  oldestSent = computed(() => {
    const sent = this.contracts().filter((c) => c.status === 'sent');
    if (!sent.length) return null;
    return [...sent].sort((a, b) => a.sentDate.localeCompare(b.sentDate))[0];
  });

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const tab = this.tab();
    const list = this.contracts().filter(
      (c) =>
        (tab === 'all' || c.status === tab) &&
        `${c.ref} ${c.client} ${c.project} ${c.type}`.toLowerCase().includes(term),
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

  sortBy(key: keyof ContractItem): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof ContractItem): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(contract: ContractItem, status: ContractStatus): void {
    this.contracts.update((list) =>
      list.map((c) => (c.ref === contract.ref ? { ...c, status } : c)),
    );
  }

  add(client: string, project: string, type: string, value: string, sentDate: string): void {
    if (!client.trim() || !project.trim() || !type.trim() || !(Number(value) > 0) || !sentDate) {
      this.error.set('Fill all fields. Value must be above 0.');
      return;
    }
    const next = Math.max(1100, ...this.contracts().map((c) => Number(c.ref.slice(4)))) + 1;
    this.contracts.update((list) => [
      {
        ref: `CTR-${next}`,
        client: client.trim(),
        project: project.trim(),
        type: type.trim(),
        value: Number(value),
        sentDate,
        status: 'draft',
      },
      ...list,
    ]);
    this.showForm.set(false);
  }

  askDelete(contract: ContractItem): void {
    this.pendingDelete.set(contract);
  }

  confirmDelete(): void {
    const contract = this.pendingDelete();
    if (!contract) return;
    this.pendingDelete.set(null);

    const list = this.contracts();
    const index = list.findIndex((c) => c.ref === contract.ref);
    if (index === -1) return;

    this.contracts.set(list.filter((c) => c.ref !== contract.ref));
    this.lastDeleted.set({ contract, index });
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.lastDeleted.set(null), 5000);
  }

  undoDelete(): void {
    const entry = this.lastDeleted();
    if (!entry) return;
    clearTimeout(this.undoTimer);
    this.contracts.update((list) => {
      const next = [...list];
      next.splice(Math.min(entry.index, next.length), 0, entry.contract);
      return next;
    });
    this.lastDeleted.set(null);
  }
}
