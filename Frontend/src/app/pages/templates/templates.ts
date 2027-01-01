import { Component, computed, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

export type TemplateChannel = 'email' | 'sms' | 'whatsapp';

export interface MessageTemplate {
  id: string;
  name: string;
  channel: TemplateChannel;
  subject: string;
  body: string;
  used: number;
  active: boolean;
}

type SortKey = 'name' | 'channel' | 'subject' | 'body' | 'used' | 'active';

interface TemplateForm {
  name: string;
  channel: TemplateChannel;
  subject: string;
  body: string;
  used: number;
  active: boolean;
}

const emptyForm = (): TemplateForm => ({
  name: '',
  channel: 'email',
  subject: '',
  body: '',
  used: 0,
  active: true,
});

const INITIAL_TEMPLATES: MessageTemplate[] = [
  {
    id: 'tpl-1',
    name: 'Quote follow-up',
    channel: 'email',
    subject: 'Following up on your quotation',
    body: 'Hi {client}, just checking in on QT-{ref}...',
    used: 34,
    active: true,
  },
  {
    id: 'tpl-2',
    name: 'Booking confirmation',
    channel: 'sms',
    subject: '',
    body: 'WedFlow: Your booking {ref} on {date} is confirmed.',
    used: 58,
    active: true,
  },
  {
    id: 'tpl-3',
    name: 'Event reminder (24h)',
    channel: 'whatsapp',
    subject: '',
    body: 'Reminder: {event} tomorrow at {time}. See you there!',
    used: 21,
    active: true,
  },
  {
    id: 'tpl-4',
    name: 'Payment receipt',
    channel: 'email',
    subject: 'Payment received — AED {amount}',
    body: 'Thank you {client}, we received your payment...',
    used: 47,
    active: true,
  },
  {
    id: 'tpl-5',
    name: 'Gallery delivery',
    channel: 'email',
    subject: 'Your photos are ready!',
    body: 'Hi {client}, your gallery is live — {count} photos...',
    used: 12,
    active: true,
  },
  {
    id: 'tpl-6',
    name: 'Review request',
    channel: 'sms',
    subject: '',
    body: 'How was your event? Share your experience: {link}',
    used: 19,
    active: false,
  },
];

@Component({
  selector: 'app-templates',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './templates.html',
  styleUrl: './templates.scss',
})
export class Templates {
  readonly columns: { key: SortKey; label: string }[] = [
    { key: 'name', label: 'Template' },
    { key: 'channel', label: 'Channel' },
    { key: 'subject', label: 'Subject' },
    { key: 'body', label: 'Preview' },
    { key: 'used', label: 'Used' },
    { key: 'active', label: 'Status' },
  ];

  readonly templates = signal<MessageTemplate[]>(INITIAL_TEMPLATES);
  readonly search = signal('');
  readonly channelFilter = signal<'all' | TemplateChannel>('all');
  readonly sortKey = signal<SortKey | null>(null);
  readonly sortDir = signal<1 | -1>(1);

  readonly isModalOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly pendingDelete = signal<MessageTemplate | null>(null);
  form: TemplateForm = emptyForm();

  readonly filteredRows = computed<MessageTemplate[]>(() => {
    const q = this.search().trim().toLowerCase();
    const ch = this.channelFilter();
    const list = this.templates().filter(
      (t) =>
        (ch === 'all' || t.channel === ch) &&
        `${t.name} ${t.channel} ${t.subject} ${t.body}`.toLowerCase().includes(q),
    );

    const key = this.sortKey();
    if (!key) return list;

    const dir = this.sortDir();
    return [...list].sort((a, b) => {
      if (key === 'used') return (a.used - b.used) * dir;
      if (key === 'active') return (Number(a.active) - Number(b.active)) * dir;
      return String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true }) * dir;
    });
  });

  readonly topTemplate = computed<MessageTemplate | null>(() => {
    const list = this.templates();
    if (!list.length) return null;
    return list.reduce((best, cur) => (cur.used > best.used ? cur : best), list[0]);
  });

  sort(key: SortKey): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 1 ? -1 : 1));
    } else {
      this.sortKey.set(key);
      this.sortDir.set(1);
    }
  }

  channelLabel(ch: TemplateChannel): string {
    if (ch === 'sms') return 'SMS';
    if (ch === 'whatsapp') return 'WhatsApp';
    return 'Email';
  }

  openModal(item: MessageTemplate | null = null): void {
    this.editingId.set(item ? item.id : null);
    this.form = item
      ? {
          name: item.name,
          channel: item.channel,
          subject: item.subject,
          body: item.body,
          used: item.used,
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
    if (f.invalid || !this.form.name.trim() || !this.form.body.trim()) {
      f.control.markAllAsTouched();
      return;
    }

    const payload: TemplateForm = {
      name: this.form.name.trim(),
      channel: this.form.channel,
      subject: this.form.subject.trim(),
      body: this.form.body.trim(),
      used: Math.max(0, Number(this.form.used) || 0),
      active: Boolean(this.form.active),
    };

    const editId = this.editingId();
    if (editId) {
      this.templates.update((list) =>
        list.map((t) => (t.id === editId ? { ...t, ...payload } : t)),
      );
    } else {
      const nextId = `tpl-${Date.now()}`;
      this.templates.update((list) => [{ id: nextId, ...payload }, ...list]);
    }
    this.closeModal();
  }

  toggleActive(item: MessageTemplate): void {
    this.templates.update((list) =>
      list.map((t) => (t.id === item.id ? { ...t, active: !t.active } : t)),
    );
  }

  askDelete(item: MessageTemplate): void {
    this.pendingDelete.set(item);
  }

  cancelDelete(): void {
    this.pendingDelete.set(null);
  }

  confirmDelete(): void {
    const target = this.pendingDelete();
    if (!target) return;
    this.templates.update((list) => list.filter((t) => t.id !== target.id));
    this.pendingDelete.set(null);
  }

  exportCsv(): void {
    const quote = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
    const headers = this.columns.map((c) => c.label);
    const rows = this.filteredRows().map((r) => [
      r.name,
      this.channelLabel(r.channel),
      r.subject,
      r.body,
      r.used,
      r.active ? 'Active' : 'Inactive',
    ]);
    const csv = [headers, ...rows].map((l) => l.map(quote).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'message-templates.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
