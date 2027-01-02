import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AiService, type AiCard, type AiResponse } from '../../core/services/ai.service';
import { OrgContextService } from '../../core/services/org-context.service';
import { BUSINESS_CATEGORIES, type BusinessCategory } from '../../core/navigation/nav.config';
import { ChartComponent } from '../../shared/components/chart/chart';

interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
  cards?: AiCard[];
  at: Date;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  at: Date;
}

const SUGGESTED = [
  'How much revenue did we generate this month?',
  'Which bookings have pending payments?',
  'Which team members are overloaded?',
  'Suggest a follow-up message for this customer',
  'Create a checklist for a luxury wedding',
  'Which equipment is available next weekend?',
  'Which venue has the highest occupancy?',
  'Give me a business performance summary',
];

const HISTORY: { title: string; preview: string }[] = [
  { title: 'NYE gala planning', preview: 'Checklist for the City Walk gala…' },
  { title: 'Q4 revenue review', preview: 'Revenue was AED 236k this month…' },
  { title: 'Vendor payment chase', preview: 'Catering Partners payment is overdue…' },
  { title: 'Team capacity', preview: 'Maya Chen is at 94% capacity…' },
];

/**
 * WedFlow AI chat interface — conversational assistant with rich
 * response cards (metrics, tables, charts, checklists, actions).
 */
@Component({
  selector: 'wf-ai-chat',
  imports: [NgTemplateOutlet, FormsModule, LucideDynamicIcon, ChartComponent],
  template: `
    <div class="wf-ai">
      <!-- Chat history sidebar -->
      <aside class="wf-ai-history">
        <button type="button" class="wf-btn wf-btn--primary wf-ai-new" (click)="newChat()">
          <svg lucideIcon="plus" [size]="15" aria-hidden="true" /> New chat
        </button>
        <p class="wf-ai-history-label">Recent</p>
        @for (h of history; track h.title) {
          <button type="button" class="wf-ai-history-item" (click)="loadHistory(h)">
            <svg lucideIcon="message-square" [size]="14" aria-hidden="true" />
            <span>
              <strong>{{ h.title }}</strong>
              <small>{{ h.preview }}</small>
            </span>
          </button>
        }
        <div class="wf-ai-history-foot">
          <svg lucideIcon="sparkles" [size]="13" aria-hidden="true" />
          <span>Simulated AI — connect an API later</span>
        </div>
      </aside>

      <!-- Chat pane -->
      <section class="wf-ai-pane">
        <header class="wf-ai-head">
          <div class="wf-ai-head-id">
            <span class="wf-ai-avatar"><svg lucideIcon="sparkles" [size]="18" aria-hidden="true" /></span>
            <div>
              <h1>WedFlow AI</h1>
              <span class="wf-ai-status"><i></i> Online · knows your live data</span>
            </div>
          </div>
          <div class="wf-ai-context">
            <label for="ai-category">Context</label>
            <select id="ai-category" class="wf-input wf-select" [value]="contextCategory() ?? ''" (change)="setContext($any($event.target).value)">
              <option value="">All businesses</option>
              @for (c of categories; track c.id) {
                <option [value]="c.id">{{ c.label }}</option>
              }
            </select>
          </div>
        </header>

        <div class="wf-ai-messages" #scrollArea>
          @if (messages().length === 0) {
            <div class="wf-ai-empty">
              <span class="wf-ai-empty-icon"><svg lucideIcon="sparkles" [size]="28" aria-hidden="true" /></span>
              <h2>How can I help today?</h2>
              <p>Ask about revenue, bookings, team capacity — or let me draft messages and checklists.</p>
              <div class="wf-ai-suggest">
                @for (s of suggested; track s) {
                  <button type="button" class="wf-ai-chip" (click)="send(s)">{{ s }}</button>
                }
              </div>
            </div>
          } @else {
            @for (m of messages(); track $index) {
              <div class="wf-msg-row" [class.wf-msg-row--user]="m.role === 'user'">
                @if (m.role === 'ai') {
                  <span class="wf-msg-avatar"><svg lucideIcon="sparkles" [size]="13" aria-hidden="true" /></span>
                }
                <div class="wf-msg-bubble" [class.wf-msg-bubble--user]="m.role === 'user'">
                  <p class="wf-msg-text">{{ m.text }}</p>
                  @for (card of m.cards ?? []; track $index) {
                    <ng-container [ngTemplateOutlet]="cardTpl" [ngTemplateOutletContext]="{ card: card }" />
                  }
                </div>
              </div>
            }
            @if (thinking()) {
              <div class="wf-msg-row">
                <span class="wf-msg-avatar"><svg lucideIcon="sparkles" [size]="13" aria-hidden="true" /></span>
                <div class="wf-msg-bubble wf-typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            }
          }
        </div>

        <form class="wf-ai-input" (ngSubmit)="send(input())">
          <input
            class="wf-input"
            name="ai-input"
            [ngModel]="input()"
            (ngModelChange)="input.set($event)"
            placeholder="Ask WedFlow AI anything…"
            aria-label="Ask WedFlow AI"
            [disabled]="thinking()"
          />
          <button type="submit" class="wf-btn wf-btn--primary wf-ai-send" [disabled]="!input().trim() || thinking()" aria-label="Send">
            <svg lucideIcon="send" [size]="16" aria-hidden="true" />
          </button>
        </form>
      </section>
    </div>

    <!-- Card templates -->
    <ng-template #cardTpl let-card="card">
      @switch (card.kind) {
        @case ('metric') {
          <div class="wf-ai-card wf-ai-metric">
            <span class="wf-ai-metric-label">{{ card.label }}</span>
            <strong class="wf-ai-metric-value">{{ card.value }}</strong>
            @if (card.sub) { <small>{{ card.sub }}</small> }
          </div>
        }
        @case ('table') {
          <div class="wf-ai-card">
            @if (card.title) { <h4>{{ card.title }}</h4> }
            <table class="wf-ai-table">
              <thead><tr>@for (c of card.columns; track c) { <th>{{ c }}</th> }</tr></thead>
              <tbody>
                @for (r of card.rows; track $index) {
                  <tr>@for (cell of r; track $index) { <td>{{ cell }}</td> }</tr>
                }
              </tbody>
            </table>
          </div>
        }
        @case ('chart') {
          <div class="wf-ai-card">
            @if (card.title) { <h4>{{ card.title }}</h4> }
            <wf-chart [configuration]="card.config" [height]="200" />
          </div>
        }
        @case ('checklist') {
          <div class="wf-ai-card">
            <h4>{{ card.title }}</h4>
            <ul class="wf-ai-checklist">
              @for (item of card.items; track $index) {
                <li [class.wf-ai-checklist--done]="item.done">
                  <svg [lucideIcon]="item.done ? 'check' : 'circle'" [size]="14" aria-hidden="true" />
                  {{ item.text }}
                </li>
              }
            </ul>
          </div>
        }
        @case ('message') {
          <div class="wf-ai-card wf-ai-msgcard">
            <div class="wf-ai-msgcard-head">
              <span class="wf-ai-msgcard-channel"><svg [lucideIcon]="card.channel ?? 'mail'" [size]="12" aria-hidden="true" /> {{ card.channel ?? 'message' }}</span>
              <span>{{ card.label }}</span>
            </div>
            <p>{{ card.body }}</p>
          </div>
        }
        @case ('actions') {
          <div class="wf-ai-actions">
            @for (a of card.items; track a.label) {
              <button type="button" class="wf-ai-action" (click)="runAction(a)">{{ a.label }}</button>
            }
          </div>
        }
      }
    </ng-template>
  `,
  styles: `
    .wf-ai { display: grid; grid-template-columns: 260px 1fr; gap: var(--wf-space-4); height: calc(100vh - 140px); min-height: 560px; }
    .wf-ai-history { display: flex; flex-direction: column; gap: var(--wf-space-2); background: var(--wf-card); border: 1px solid var(--wf-border); border-radius: var(--wf-radius-lg); padding: var(--wf-space-4); overflow-y: auto; }
    .wf-ai-new { justify-content: center; }
    .wf-ai-history-label { font-size: var(--wf-text-xs); font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: var(--wf-ink-faint); margin: var(--wf-space-3) 0 var(--wf-space-1); }
    .wf-ai-history-item { display: flex; gap: var(--wf-space-2); align-items: flex-start; text-align: left; border: none; background: transparent; padding: var(--wf-space-2) var(--wf-space-3); border-radius: var(--wf-radius-md); cursor: pointer; color: var(--wf-ink-muted); }
    .wf-ai-history-item:hover { background: var(--wf-bg); }
    .wf-ai-history-item strong { display: block; font-size: var(--wf-text-sm); color: var(--wf-ink); }
    .wf-ai-history-item small { font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-ai-history-foot { margin-top: auto; display: flex; gap: 6px; align-items: center; font-size: var(--wf-text-xs); color: var(--wf-ink-faint); padding-top: var(--wf-space-3); border-top: 1px solid var(--wf-border); }
    .wf-ai-pane { display: flex; flex-direction: column; background: var(--wf-card); border: 1px solid var(--wf-border); border-radius: var(--wf-radius-lg); overflow: hidden; }
    .wf-ai-head { display: flex; align-items: center; justify-content: space-between; padding: var(--wf-space-4) var(--wf-space-5); border-bottom: 1px solid var(--wf-border); flex-wrap: wrap; gap: var(--wf-space-3); }
    .wf-ai-head-id { display: flex; align-items: center; gap: var(--wf-space-3); }
    .wf-ai-head h1 { font-size: var(--wf-text-lg); margin: 0; }
    .wf-ai-avatar, .wf-ai-empty-icon { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; background: var(--wf-ink); color: var(--wf-champagne, #c9a86a); }
    .wf-ai-status { display: inline-flex; align-items: center; gap: 6px; font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-ai-status i { width: 7px; height: 7px; border-radius: 50%; background: var(--wf-success); }
    .wf-ai-context { display: flex; align-items: center; gap: var(--wf-space-2); font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-ai-context .wf-select { width: auto; min-width: 150px; padding: 6px 10px; font-size: var(--wf-text-sm); }
    .wf-ai-messages { flex: 1; overflow-y: auto; padding: var(--wf-space-5); display: flex; flex-direction: column; gap: var(--wf-space-4); }
    .wf-ai-empty { margin: auto; text-align: center; max-width: 560px; }
    .wf-ai-empty-icon { margin-bottom: var(--wf-space-3); }
    .wf-ai-empty h2 { font-family: var(--wf-font-display); font-size: var(--wf-text-xl); margin: 0 0 var(--wf-space-2); }
    .wf-ai-empty p { color: var(--wf-ink-muted); margin: 0 0 var(--wf-space-5); }
    .wf-ai-suggest { display: flex; flex-wrap: wrap; gap: var(--wf-space-2); justify-content: center; }
    .wf-ai-chip { border: 1px solid var(--wf-border); background: var(--wf-bg); color: var(--wf-ink-muted); border-radius: var(--wf-radius-full); padding: 8px 14px; font-size: var(--wf-text-sm); cursor: pointer; transition: all .15s; }
    .wf-ai-chip:hover { border-color: var(--wf-sage); color: var(--wf-sage-strong); }
    .wf-msg-row { display: flex; gap: var(--wf-space-3); align-items: flex-start; }
    .wf-msg-row--user { flex-direction: row-reverse; }
    .wf-msg-avatar { flex-shrink: 0; width: 28px; height: 28px; border-radius: 8px; background: var(--wf-sage-tint); color: var(--wf-sage-strong); display: inline-flex; align-items: center; justify-content: center; margin-top: 4px; }
    .wf-msg-bubble { max-width: 78%; padding: var(--wf-space-3) var(--wf-space-4); border-radius: var(--wf-radius-lg); background: var(--wf-bg); border: 1px solid var(--wf-border); }
    .wf-msg-bubble--user { background: var(--wf-ink); color: var(--wf-card); border-color: var(--wf-ink); }
    .wf-msg-text { margin: 0; font-size: var(--wf-text-sm); line-height: 1.55; white-space: pre-wrap; }
    .wf-msg-bubble--user .wf-msg-text { color: inherit; }
    .wf-ai-card { margin-top: var(--wf-space-3); border: 1px solid var(--wf-border); border-radius: var(--wf-radius-md); padding: var(--wf-space-3) var(--wf-space-4); background: var(--wf-card); }
    .wf-ai-card h4 { margin: 0 0 var(--wf-space-2); font-size: var(--wf-text-xs); font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--wf-ink-faint); }
    .wf-ai-metric { display: grid; gap: 2px; }
    .wf-ai-metric-label { font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-ai-metric-value { font-family: var(--wf-font-display); font-size: var(--wf-text-xl); }
    .wf-ai-metric small { color: var(--wf-ink-faint); }
    .wf-ai-table { width: 100%; border-collapse: collapse; font-size: var(--wf-text-xs); }
    .wf-ai-table th { text-align: left; padding: 5px 8px; color: var(--wf-ink-faint); font-weight: 600; border-bottom: 1px solid var(--wf-border); }
    .wf-ai-table td { padding: 5px 8px; border-bottom: 1px solid var(--wf-border); }
    .wf-ai-checklist { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
    .wf-ai-checklist li { display: flex; gap: 8px; align-items: center; font-size: var(--wf-text-sm); }
    .wf-ai-checklist li svg { color: var(--wf-ink-faint); flex-shrink: 0; }
    .wf-ai-checklist--done { color: var(--wf-ink-faint); text-decoration: line-through; }
    .wf-ai-checklist--done svg { color: var(--wf-success); }
    .wf-ai-msgcard-head { display: flex; justify-content: space-between; font-size: var(--wf-text-xs); color: var(--wf-ink-faint); margin-bottom: 6px; }
    .wf-ai-msgcard-channel { display: inline-flex; align-items: center; gap: 4px; font-weight: 600; text-transform: capitalize; }
    .wf-ai-msgcard p { margin: 0; font-size: var(--wf-text-sm); font-style: italic; }
    .wf-ai-actions { display: flex; flex-wrap: wrap; gap: var(--wf-space-2); margin-top: var(--wf-space-3); }
    .wf-ai-action { border: 1px solid var(--wf-sage); background: var(--wf-sage-tint); color: var(--wf-sage-strong); border-radius: var(--wf-radius-full); padding: 6px 14px; font-size: var(--wf-text-xs); font-weight: 600; cursor: pointer; }
    .wf-ai-action:hover { background: var(--wf-sage); color: #fff; }
    .wf-typing { display: flex; gap: 5px; padding: 14px 18px; }
    .wf-typing span { width: 7px; height: 7px; border-radius: 50%; background: var(--wf-ink-faint); animation: wf-blink 1.2s infinite; }
    .wf-typing span:nth-child(2) { animation-delay: .2s; }
    .wf-typing span:nth-child(3) { animation-delay: .4s; }
    @keyframes wf-blink { 0%, 80%, 100% { opacity: .3; } 40% { opacity: 1; } }
    .wf-ai-input { display: flex; gap: var(--wf-space-2); padding: var(--wf-space-4) var(--wf-space-5); border-top: 1px solid var(--wf-border); }
    .wf-ai-input .wf-input { flex: 1; }
    .wf-ai-send { border-radius: var(--wf-radius-md); }
    @media (max-width: 900px) { .wf-ai { grid-template-columns: 1fr; height: auto; } .wf-ai-history { display: none; } }
  `,
})
export class AiChatComponent {
  private readonly ai = inject(AiService);
  private readonly org = inject(OrgContextService);
  private readonly router = inject(Router);

  @ViewChild('scrollArea') private scrollArea?: ElementRef<HTMLElement>;

  protected readonly categories = BUSINESS_CATEGORIES;
  protected readonly suggested = SUGGESTED;
  protected readonly history = HISTORY;

  protected readonly messages = signal<ChatMessage[]>([]);
  protected readonly thinking = signal(false);
  protected readonly input = signal('');
  protected readonly contextCategory = signal<BusinessCategory | null>(null);

  constructor() {
    // Default context follows the active business category.
    const active = this.org.activeCategory();
    if (active) this.contextCategory.set(active);
  }

  protected setContext(value: string): void {
    this.contextCategory.set((value || null) as BusinessCategory | null);
  }

  protected newChat(): void {
    this.messages.set([]);
  }

  protected loadHistory(_h: { title: string; preview: string }): void {
    // Mock history — loads are simulated; sessions aren't persisted yet.
    this.send('Give me a business performance summary');
  }

  protected send(text: string): void {
    const q = text.trim();
    if (!q || this.thinking()) return;
    this.messages.update((m) => [...m, { role: 'user', text: q, at: new Date() }]);
    this.input.set('');
    this.thinking.set(true);
    this.scrollBottom();

    this.ai.ask(q, this.contextCategory()).subscribe((res: AiResponse) => {
      this.messages.update((m) => [...m, { role: 'ai', text: res.text, cards: res.cards, at: new Date() }]);
      this.thinking.set(false);
      this.scrollBottom();
    });
  }

  protected runAction(a: { label: string; route?: string; prompt?: string }): void {
    if (a.route) {
      this.router.navigateByUrl(a.route);
    } else if (a.prompt) {
      this.send(a.prompt);
    }
  }

  private scrollBottom(): void {
    setTimeout(() => {
      const el = this.scrollArea?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    }, 50);
  }
}
