import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { WorkspaceDataService, type Row } from '../../core/services/workspace-data.service';
import { AiNoteComponent } from '../../shared/components/ai-note/ai-note';
import { RouterLink } from '@angular/router';

interface Message { from: 'client' | 'team' | 'system'; text: string; at: string; }
interface Conversation extends Row {
  id: string;
  contact: string;
  channel: string;
  subject: string;
  lastMessage: string;
  lastAt: string;
  unread: number;
  messages: Message[];
}

const CHANNELS = [
  { id: 'all', label: 'All', icon: 'inbox' },
  { id: 'email', label: 'Email', icon: 'mail' },
  { id: 'whatsapp', label: 'WhatsApp', icon: 'message-circle' },
  { id: 'sms', label: 'SMS', icon: 'smartphone' },
];

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

/**
 * Unified inbox: all channels in one thread view.
 * Simulated send — replies append locally until a real API is connected.
 */
@Component({
  selector: 'wf-inbox',
  imports: [DatePipe, FormsModule, RouterLink, LucideDynamicIcon, AiNoteComponent],
  template: `
    <div class="wf-page wf-inbox-page">
      <header class="wf-page-header">
        <div>
          <h1>Communication</h1>
          <p class="wf-page-sub">Unified inbox — email, WhatsApp and SMS in one place</p>
        </div>
        <div class="wf-header-actions">
          <a class="wf-btn" routerLink="/communication/templates"><svg lucideIcon="layout-template" [size]="15" aria-hidden="true" /> Templates</a>
          <a class="wf-btn" routerLink="/communication/automation"><svg lucideIcon="zap" [size]="15" aria-hidden="true" /> Automation</a>
        </div>
      </header>

      <div class="wf-inbox">
        <!-- Conversation list -->
        <aside class="wf-inbox-list wf-card">
          <div class="wf-inbox-tabs">
            @for (c of channels; track c.id) {
              <button type="button" class="wf-inbox-tab" [class.wf-inbox-tab--active]="channel() === c.id" (click)="channel.set(c.id)">
                <svg [lucideIcon]="c.icon" [size]="13" aria-hidden="true" /> {{ c.label }}
              </button>
            }
          </div>
          <div class="wf-inbox-search">
            <svg lucideIcon="search" [size]="14" aria-hidden="true" />
            <input class="wf-input" placeholder="Search conversations…" [ngModel]="query()" (ngModelChange)="query.set($event)" />
          </div>
          <div class="wf-inbox-items">
            @for (c of filtered(); track c.id) {
              <button type="button" class="wf-inbox-item" [class.wf-inbox-item--active]="activeId() === c.id" (click)="open(c)">
                <span class="wf-avatar">{{ initials(c.contact) }}</span>
                <span class="wf-inbox-item__body">
                  <span class="wf-inbox-item__top">
                    <strong>{{ c.contact }}</strong>
                    <time>{{ timeAgo(c.lastAt) }}</time>
                  </span>
                  <span class="wf-inbox-item__subject">{{ c.subject }}</span>
                  <span class="wf-inbox-item__preview">{{ c.lastMessage }}</span>
                </span>
                @if (c.unread) { <span class="wf-unread">{{ c.unread }}</span> }
              </button>
            } @empty {
              <div class="wf-empty-state"><p>No conversations match.</p></div>
            }
          </div>
        </aside>

        <!-- Thread -->
        <section class="wf-card wf-thread">
          @if (active(); as conv) {
            <header class="wf-thread-head">
              <div>
                <h2>{{ conv.contact }}</h2>
                <span class="wf-thread-channel"><svg [lucideIcon]="channelIcon(conv.channel)" [size]="12" aria-hidden="true" /> {{ conv.channel }} · {{ conv.subject }}</span>
              </div>
              <span class="wf-badge wf-badge--info">{{ conv.channel }}</span>
            </header>
            <div class="wf-thread-body">
              @for (m of conv.messages; track $index) {
                <div class="wf-msg" [class.wf-msg--team]="m.from === 'team'" [class.wf-msg--system]="m.from === 'system'">
                  <p>{{ m.text }}</p>
                  <time>{{ m.at | date:'MMM d, HH:mm' }}</time>
                </div>
              }
            </div>
            <form class="wf-reply" (ngSubmit)="send()">
              <input
                class="wf-input"
                name="reply"
                [(ngModel)]="replyText"
                placeholder="Reply via {{ conv.channel }}… (simulated)"
                aria-label="Reply message"
              />
              <button type="submit" class="wf-btn wf-btn--primary" [disabled]="!replyText().trim()">
                <svg lucideIcon="send" [size]="15" aria-hidden="true" /> Send
              </button>
            </form>
          } @else {
            <div class="wf-empty-state wf-thread-empty">
              <svg lucideIcon="messages-square" [size]="40" aria-hidden="true" />
              <h3>Select a conversation</h3>
              <p>Choose a thread from the inbox to read and reply.</p>
            </div>
          }
        </section>
      </div>

      <wf-ai-note text="WedFlow AI: Nora Al-Farsi's seating-chart question is unanswered for 20 minutes. Suggested reply: confirm Friday layout update — draft is ready in Templates." />
    </div>
  `,
  styles: `
    .wf-inbox { display: grid; grid-template-columns: 340px 1fr; gap: var(--wf-space-4); align-items: start; }
    .wf-inbox-list { padding: 0; overflow: hidden; }
    .wf-inbox-tabs { display: flex; gap: 4px; padding: var(--wf-space-3); border-bottom: 1px solid var(--wf-border); flex-wrap: wrap; }
    .wf-inbox-tab { display: inline-flex; align-items: center; gap: 5px; border: none; background: transparent; color: var(--wf-ink-muted); font-size: var(--wf-text-xs); font-weight: 600; padding: 6px 10px; border-radius: var(--wf-radius-full); cursor: pointer; }
    .wf-inbox-tab--active { background: var(--wf-sage-tint); color: var(--wf-sage-strong); }
    .wf-inbox-search { display: flex; align-items: center; gap: 8px; padding: var(--wf-space-3); border-bottom: 1px solid var(--wf-border); color: var(--wf-ink-faint); }
    .wf-inbox-search .wf-input { border: none; padding: 4px 0; }
    .wf-inbox-items { max-height: 560px; overflow-y: auto; }
    .wf-inbox-item { display: flex; align-items: flex-start; gap: var(--wf-space-3); width: 100%; text-align: left; border: none; background: transparent; padding: var(--wf-space-3) var(--wf-space-4); cursor: pointer; border-bottom: 1px solid var(--wf-border); }
    .wf-inbox-item:hover { background: var(--wf-surface-hover, #f4f1ea); }
    .wf-inbox-item--active { background: var(--wf-sage-tint); }
    .wf-avatar { flex-shrink: 0; width: 36px; height: 36px; border-radius: 50%; background: var(--wf-sage); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: var(--wf-text-xs); font-weight: 700; }
    .wf-inbox-item__body { flex: 1; min-width: 0; display: grid; gap: 2px; }
    .wf-inbox-item__top { display: flex; justify-content: space-between; gap: 8px; }
    .wf-inbox-item__top strong { font-size: var(--wf-text-sm); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .wf-inbox-item__top time { font-size: 10px; color: var(--wf-ink-faint); flex-shrink: 0; }
    .wf-inbox-item__subject { font-size: var(--wf-text-xs); font-weight: 600; color: var(--wf-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .wf-inbox-item__preview { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .wf-unread { flex-shrink: 0; min-width: 20px; height: 20px; border-radius: 10px; background: var(--wf-sage); color: #fff; font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; padding: 0 6px; }
    .wf-thread { display: flex; flex-direction: column; min-height: 640px; }
    .wf-thread-head { display: flex; align-items: center; justify-content: space-between; padding: var(--wf-space-4) var(--wf-space-5); border-bottom: 1px solid var(--wf-border); }
    .wf-thread-head h2 { font-size: var(--wf-text-lg); margin: 0; }
    .wf-thread-channel { display: inline-flex; align-items: center; gap: 5px; font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-thread-body { flex: 1; overflow-y: auto; padding: var(--wf-space-4) var(--wf-space-5); display: grid; gap: var(--wf-space-3); align-content: start; }
    .wf-msg { max-width: 72%; padding: var(--wf-space-3) var(--wf-space-4); border-radius: var(--wf-radius-lg); background: var(--wf-bg); border: 1px solid var(--wf-border); }
    .wf-msg p { margin: 0 0 4px; font-size: var(--wf-text-sm); }
    .wf-msg time { font-size: 10px; color: var(--wf-ink-faint); }
    .wf-msg--team { justify-self: end; background: var(--wf-sage-tint); border-color: transparent; }
    .wf-msg--system { justify-self: center; background: transparent; border-style: dashed; max-width: 90%; }
    .wf-reply { display: flex; gap: var(--wf-space-2); padding: var(--wf-space-4) var(--wf-space-5); border-top: 1px solid var(--wf-border); }
    .wf-reply .wf-input { flex: 1; }
    .wf-thread-empty { flex: 1; display: grid; place-items: center; gap: var(--wf-space-2); color: var(--wf-ink-faint); }
    .wf-thread-empty h3 { margin: 0; color: var(--wf-ink); }
    .wf-thread-empty p { margin: 0; font-size: var(--wf-text-sm); }
    @media (max-width: 960px) { .wf-inbox { grid-template-columns: 1fr; } .wf-thread { min-height: 480px; } }
  `,
})
export class InboxComponent {
  private readonly data = inject(WorkspaceDataService);

  protected readonly channels = CHANNELS;
  protected readonly channel = signal('all');
  protected readonly query = signal('');
  protected readonly activeId = signal<string | null>(null);
  protected readonly replyText = signal('');

  protected readonly conversations = computed(() =>
    (this.data.rows('conversations') as Conversation[]).sort((a, b) => b.lastAt.localeCompare(a.lastAt)),
  );

  protected readonly filtered = computed(() => {
    const ch = this.channel();
    const q = this.query().toLowerCase();
    return this.conversations().filter((c) =>
      (ch === 'all' || c.channel === ch) &&
      (!q || c.contact.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q) || c.lastMessage.toLowerCase().includes(q)),
    );
  });

  protected readonly active = computed(() =>
    this.conversations().find((c) => c.id === this.activeId()) ?? null,
  );

  protected readonly unreadCount = computed(() =>
    this.conversations().reduce((s, c) => s + (c.unread ?? 0), 0),
  );

  protected readonly String = String;
  protected readonly timeAgo = timeAgo;

  protected channelIcon(ch: string): string {
    return CHANNELS.find((c) => c.id === ch)?.icon ?? 'message-circle';
  }

  protected initials(name: string): string {
    return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  }

  protected open(c: Conversation): void {
    this.activeId.set(c.id);
    // Mark read locally
    (c as Row)['unread'] = 0;
  }

  protected send(): void {
    const conv = this.active();
    const text = this.replyText().trim();
    if (!conv || !text) return;
    const msg: Message = { from: 'team', text, at: new Date().toISOString() };
    conv.messages = [...conv.messages, msg];
    conv.lastMessage = text;
    conv.lastAt = msg.at;
    this.replyText.set('');
  }
}
