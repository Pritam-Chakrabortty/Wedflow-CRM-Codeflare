import { Component, computed, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

export type AutomationChannel = 'email' | 'sms' | 'whatsapp';
export type AutomationAction =
  | 'send-template'
  | 'send-email'
  | 'send-whatsapp'
  | 'send-sms'
  | 'create-task'
  | 'notify-team';

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  action: AutomationAction;
  template: string;
  channel: AutomationChannel;
  active: boolean;
}

type SortKey = 'name' | 'trigger' | 'action' | 'template' | 'channel' | 'active';

interface AutomationForm {
  name: string;
  trigger: string;
  action: AutomationAction;
  template: string;
  channel: AutomationChannel;
  active: boolean;
}

const emptyForm = (): AutomationForm => ({
  name: '',
  trigger: '',
  action: 'send-template',
  template: '',
  channel: 'email',
  active: false,
});

const INITIAL_RULES: AutomationRule[] = [
  {
    id: 'auto-1',
    name: 'Welcome new lead',
    trigger: 'lead-created',
    action: 'send-template',
    template: 'Quote follow-up',
    channel: 'email',
    active: true,
  },
  {
    id: 'auto-2',
    name: 'Booking reminder 24h',
    trigger: 'booking-approaching',
    action: 'send-template',
    template: 'Event reminder (24h)',
    channel: 'whatsapp',
    active: true,
  },
  {
    id: 'auto-3',
    name: 'Booking confirmation',
    trigger: 'booking-confirmed',
    action: 'send-template',
    template: 'Booking confirmation',
    channel: 'sms',
    active: true,
  },
  {
    id: 'auto-4',
    name: 'Payment receipt',
    trigger: 'payment-received',
    action: 'send-template',
    template: 'Payment receipt',
    channel: 'email',
    active: true,
  },
  {
    id: 'auto-5',
    name: 'Post-event review',
    trigger: 'event-completed',
    action: 'send-template',
    template: 'Review request',
    channel: 'sms',
    active: false,
  },
];

@Component({
  selector: 'app-automation',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './automation.html',
  styleUrl: './automation.scss',
})
export class Automation {
  readonly columns: { key: SortKey; label: string }[] = [
    { key: 'name', label: 'Rule' },
    { key: 'trigger', label: 'Trigger' },
    { key: 'action', label: 'Action' },
    { key: 'template', label: 'Template' },
    { key: 'channel', label: 'Channel' },
    { key: 'active', label: 'Active' },
  ];

  readonly actionOptions: { value: AutomationAction; label: string }[] = [
    { value: 'send-template', label: 'Send template' },
    { value: 'send-email', label: 'Send email' },
    { value: 'send-whatsapp', label: 'Send WhatsApp' },
    { value: 'send-sms', label: 'Send SMS' },
    { value: 'create-task', label: 'Create task' },
    { value: 'notify-team', label: 'Notify team' },
  ];

  readonly templateSuggestions = [
    'Quote follow-up',
    'Booking confirmation',
    'Event reminder (24h)',
    'Payment receipt',
    'Gallery delivery',
    'Review request',
  ];

  readonly rules = signal<AutomationRule[]>(INITIAL_RULES);
  readonly search = signal('');
  readonly sortKey = signal<SortKey | null>(null);
  readonly sortDir = signal<1 | -1>(1);

  readonly isModalOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly pendingDelete = signal<AutomationRule | null>(null);
  form: AutomationForm = emptyForm();

  readonly activeCount = computed(() => this.rules().filter((r) => r.active).length);

  readonly filteredRows = computed<AutomationRule[]>(() => {
    const q = this.search().trim().toLowerCase();
    const list = this.rules().filter((r) =>
      `${r.name} ${r.trigger} ${r.action} ${r.template} ${r.channel}`.toLowerCase().includes(q),
    );

    const key = this.sortKey();
    if (!key) return list;

    const dir = this.sortDir();
    return [...list].sort((a, b) => {
      if (key === 'active') return (Number(a.active) - Number(b.active)) * dir;
      return String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true }) * dir;
    });
  });

  sort(key: SortKey): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 1 ? -1 : 1));
    } else {
      this.sortKey.set(key);
      this.sortDir.set(1);
    }
  }

  channelLabel(ch: AutomationChannel): string {
    if (ch === 'sms') return 'SMS';
    if (ch === 'whatsapp') return 'WhatsApp';
    return 'Email';
  }

  openModal(item: AutomationRule | null = null): void {
    this.editingId.set(item ? item.id : null);
    this.form = item
      ? {
          name: item.name,
          trigger: item.trigger,
          action: item.action,
          template: item.template,
          channel: item.channel,
          active: item.active,
        }
      : emptyForm();
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.editingId.set(null);
  }

  save(f: NgForm): void {
    if (f.invalid || !this.form.name.trim() || !this.form.trigger.trim()) {
      f.control.markAllAsTouched();
      return;
    }

    const payload: AutomationForm = {
      name: this.form.name.trim(),
      trigger: this.form.trigger.trim(),
      action: this.form.action,
      template: this.form.template.trim(),
      channel: this.form.channel,
      active: Boolean(this.form.active),
    };

    const editId = this.editingId();
    if (editId) {
      this.rules.update((list) =>
        list.map((r) => (r.id === editId ? { ...r, ...payload } : r)),
      );
    } else {
      const nextId = `auto-${Date.now()}`;
      this.rules.update((list) => [{ id: nextId, ...payload }, ...list]);
    }
    this.closeModal();
  }

  toggleActive(item: AutomationRule): void {
    this.rules.update((list) =>
      list.map((r) => (r.id === item.id ? { ...r, active: !r.active } : r)),
    );
  }

  askDelete(item: AutomationRule): void {
    this.pendingDelete.set(item);
  }

  cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  confirmDelete(): void {
    const target = this.pendingDelete();
    if (!target) return;
    this.rules.update((list) => list.filter((r) => r.id !== target.id));
    this.pendingDelete.set(null);
  }

  exportCsv(): void {
    const quote = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
    const headers = this.columns.map((c) => c.label);
    const rows = this.filteredRows().map((r) => [
      r.name,
      r.trigger,
      r.action,
      r.template,
      this.channelLabel(r.channel),
      r.active ? 'Active' : 'Inactive',
    ]);
    const csv = [headers, ...rows].map((l) => l.map(quote).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'automation-rules.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
