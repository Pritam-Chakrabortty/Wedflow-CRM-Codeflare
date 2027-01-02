import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import { DataTableComponent, type TableColumn } from '../../../shared/components/data-table/data-table';
import { AiNoteComponent } from '../../../shared/components/ai-note/ai-note';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

type Tab = 'overview' | 'bookings' | 'projects' | 'timeline' | 'contacts';

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'projects', label: 'Projects' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'contacts', label: 'Contacts' },
];

const TIMELINE_TYPES = ['booking', 'payment', 'project', 'communication', 'milestone', 'lead'];
const TIMELINE_DOT: Record<string, string> = {
  booking: 'var(--wf-info)',
  payment: 'var(--wf-success)',
  project: 'var(--wf-sage)',
  communication: 'var(--wf-champagne)',
  milestone: 'var(--wf-warning)',
  lead: 'var(--wf-danger)',
};

@Component({
  selector: 'wf-customer-profile',
  imports: [RouterLink, DatePipe, CurrencyPipe, ReactiveFormsModule, LucideDynamicIcon, DataTableComponent, AiNoteComponent, ModalComponent, FormFieldComponent],
  template: `
    @if (client(); as c) {
      <div class="wf-page">
        <a routerLink="/customers" class="wf-back">
          <svg lucideIcon="arrow-left" [size]="15" aria-hidden="true" /> Back to customers
        </a>

        <header class="wf-profile-head">
          <div class="wf-profile-avatar" aria-hidden="true">{{ initials(c.name) }}</div>
          <div class="wf-profile-info">
            <div class="wf-profile-title">
              <h1>{{ c.name }}</h1>
              <span class="wf-badge" [class]="'wf-badge ' + statusBadge(c.status)">{{ c.status }}</span>
              <span class="wf-badge wf-badge--neutral">{{ c.type }}</span>
            </div>
            <p class="wf-profile-meta">
              {{ c.email }}
              @if (c.phone) { · {{ c.phone }} }
              @if (c.city) { · {{ c.city }} }
            </p>
            <div class="wf-profile-tags">
              @for (t of c.tags; track t) { <span class="wf-badge wf-badge--champagne">{{ t }}</span> }
            </div>
          </div>
          <div class="wf-profile-actions">
            <button type="button" class="wf-btn" (click)="addFollowUp()">
              <svg lucideIcon="phone-call" [size]="15" aria-hidden="true" /> Log follow-up
            </button>
            <button type="button" class="wf-btn wf-btn--primary" (click)="addContact()">
              <svg lucideIcon="plus" [size]="15" aria-hidden="true" /> Add contact
            </button>
          </div>
        </header>

        <div class="wf-profile-stats">
          <div class="wf-card wf-stat"><span>Total spent</span><strong>{{ c.totalSpent | currency:'AED':'symbol':'0' }}</strong></div>
          <div class="wf-card wf-stat"><span>Bookings</span><strong>{{ c.bookingsCount }}</strong></div>
          <div class="wf-card wf-stat"><span>Projects</span><strong>{{ projects().length }}</strong></div>
          <div class="wf-card wf-stat"><span>Contacts</span><strong>{{ contacts().length }}</strong></div>
          <div class="wf-card wf-stat"><span>Customer since</span><strong>{{ c.createdAt | date:'MMM y' }}</strong></div>
        </div>

        <wf-ai-note [text]="aiSummary()" />

        <nav class="wf-tabs" role="tablist">
          @for (t of tabs; track t.id) {
            <button
              type="button"
              role="tab"
              class="wf-tab"
              [class.wf-tab--active]="tab() === t.id"
              [attr.aria-selected]="tab() === t.id"
              (click)="tab.set(t.id)"
            >
              {{ t.label }}
            </button>
          }
        </nav>

        <!-- Overview -->
        @if (tab() === 'overview') {
          <div class="wf-grid-2">
            <section class="wf-card">
              <h3>Details</h3>
              <dl class="wf-kv">
                <dt>Email</dt><dd>{{ c.email }}</dd>
                <dt>Phone</dt><dd>{{ c.phone ?? '—' }}</dd>
                <dt>City</dt><dd>{{ c.city ?? '—' }}</dd>
                <dt>Type</dt><dd>{{ c.type }}</dd>
                <dt>Status</dt><dd>{{ c.status }}</dd>
              </dl>
              @if (c.notes) { <p class="wf-notes">{{ c.notes }}</p> }
            </section>
            <section class="wf-card">
              <h3>Recent bookings</h3>
              @for (b of bookings().slice(0, 4); track b.id) {
                <div class="wf-mini-row">
                  <div>
                    <strong>{{ b.service }}</strong>
                    <span>{{ b.date | date:'mediumDate' }} · {{ b.status }}</span>
                  </div>
                  <span class="wf-money">{{ b.amount | currency:'AED':'symbol':'0' }}</span>
                </div>
              } @empty { <p class="wf-muted">No bookings yet.</p> }
            </section>
          </div>
        }

        <!-- Bookings -->
        @if (tab() === 'bookings') {
          <wf-data-table [columns]="bookingCols" [rows]="bookings()" [pageSize]="6" emptyMessage="No bookings for this customer." />
        }

        <!-- Projects -->
        @if (tab() === 'projects') {
          <div class="wf-cards">
            @for (p of projects(); track p.id) {
              <article class="wf-card wf-proj-card">
                <div class="wf-proj-card__head">
                  <h4>{{ p.name }}</h4>
                  <span class="wf-badge" [class]="'wf-badge ' + projBadge(p.status)">{{ p.status }}</span>
                </div>
                <div class="wf-progress"><div class="wf-progress__bar" [style.width.%]="p.progress"></div></div>
                <div class="wf-proj-card__meta">
                  <span>{{ p.startDate | date:'mediumDate' }} → {{ p.endDate | date:'mediumDate' }}</span>
                  <span>{{ p.progress }}%</span>
                </div>
                <p class="wf-muted">Manager: {{ p.manager }} · {{ p.tasksDone }}/{{ p.tasksTotal }} tasks</p>
              </article>
            } @empty {
              <div class="wf-card"><p class="wf-muted">No projects for this customer.</p></div>
            }
          </div>
        }

        <!-- Timeline -->
        @if (tab() === 'timeline') {
          <section class="wf-card wf-timeline-card">
            @for (ev of timeline(); track ev.id) {
              <div class="wf-tl-item">
                <span class="wf-tl-dot" [style.background]="typeColor(ev.type)"></span>
                <div class="wf-tl-content">
                  <div class="wf-tl-head">
                    <strong>{{ ev.title }}</strong>
                    <time>{{ ev.date | date:'medium' }}</time>
                  </div>
                  @if (ev.description) { <p>{{ ev.description }}</p> }
                  @if (ev.actor) { <span class="wf-muted">by {{ ev.actor }}</span> }
                </div>
              </div>
            } @empty { <p class="wf-muted">No activity yet.</p> }
          </section>
        }

        <!-- Contacts -->
        @if (tab() === 'contacts') {
          <div class="wf-cards">
            @for (ct of contacts(); track ct.id) {
              <article class="wf-card wf-contact-card">
                <div>
                  <h4>{{ ct.name }} @if (ct.isPrimary) { <span class="wf-badge wf-badge--sage">primary</span> }</h4>
                  <p class="wf-muted">{{ ct.role ?? 'Contact' }}</p>
                  <p>{{ ct.email }} @if (ct.phone) { · {{ ct.phone }} }</p>
                </div>
                <button type="button" class="wf-btn wf-btn--sm wf-btn--danger-ghost" (click)="deleteContact(ct.id)" aria-label="Delete contact">
                  <svg lucideIcon="trash" [size]="14" aria-hidden="true" />
                </button>
              </article>
            } @empty { <div class="wf-card"><p class="wf-muted">No contacts yet.</p></div> }
          </div>
        }
      </div>
    } @else {
      <div class="wf-page"><div class="wf-empty-state"><p>Customer not found.</p><a routerLink="/customers" class="wf-btn">Back to customers</a></div></div>
    }

    <!-- Add contact modal -->
    <wf-modal [open]="contactModal()" title="Add contact" (closed)="contactModal.set(false)">
      <form [formGroup]="contactForm" (ngSubmit)="submitContact()" class="wf-form-grid">
        <wf-form-field label="Name" [control]="contactForm.controls.name" [required]="true">
          <input class="wf-input" formControlName="name" />
        </wf-form-field>
        <wf-form-field label="Role" [control]="contactForm.controls.role">
          <input class="wf-input" formControlName="role" placeholder="e.g. Wedding planner" />
        </wf-form-field>
        <wf-form-field label="Email" [control]="contactForm.controls.email" [required]="true">
          <input class="wf-input" type="email" formControlName="email" />
        </wf-form-field>
        <wf-form-field label="Phone" [control]="contactForm.controls.phone">
          <input class="wf-input" formControlName="phone" />
        </wf-form-field>
        <label class="wf-check"><input type="checkbox" formControlName="isPrimary" /> Primary contact</label>
        <div modal-footer>
          <button type="button" class="wf-btn" (click)="contactModal.set(false)">Cancel</button>
          <button type="submit" class="wf-btn wf-btn--primary" [disabled]="contactForm.invalid">Add contact</button>
        </div>
      </form>
    </wf-modal>
  `,
  styles: `
    .wf-back {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: var(--wf-text-sm);
      color: var(--wf-ink-muted);
      text-decoration: none;
      margin-bottom: var(--wf-space-3);
      &:hover { color: var(--wf-ink); }
    }

    .wf-profile-head {
      display: flex;
      gap: var(--wf-space-5);
      align-items: flex-start;
      margin-bottom: var(--wf-space-5);
      flex-wrap: wrap;
    }

    .wf-profile-avatar {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background: var(--wf-charcoal);
      color: var(--wf-champagne);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--wf-font-display);
      font-size: 1.5rem;
      flex-shrink: 0;
    }

    .wf-profile-info { flex: 1; min-width: 220px; }

    .wf-profile-title {
      display: flex;
      align-items: center;
      gap: var(--wf-space-2);
      flex-wrap: wrap;
      h1 { font-size: 1.5rem; margin: 0; }
    }

    .wf-profile-meta { color: var(--wf-ink-muted); font-size: var(--wf-text-sm); margin: var(--wf-space-1) 0; }

    .wf-profile-tags { display: flex; gap: var(--wf-space-1); flex-wrap: wrap; }

    .wf-profile-actions { display: flex; gap: var(--wf-space-2); flex-wrap: wrap; }

    .wf-profile-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: var(--wf-space-3);
      margin-bottom: var(--wf-space-4);
    }

    .wf-stat {
      padding: var(--wf-space-4);
      span { display: block; font-size: var(--wf-text-xs); color: var(--wf-ink-muted); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 4px; }
      strong { font-size: 1.15rem; }
    }

    .wf-tabs {
      display: flex;
      gap: var(--wf-space-1);
      border-bottom: 1px solid var(--wf-line);
      margin-bottom: var(--wf-space-5);
      overflow-x: auto;
    }

    .wf-tab {
      padding: var(--wf-space-2) var(--wf-space-4);
      border: none;
      background: transparent;
      font-size: var(--wf-text-sm);
      font-weight: 600;
      color: var(--wf-ink-muted);
      cursor: pointer;
      border-bottom: 2px solid transparent;
      white-space: nowrap;
      margin-bottom: -1px;

      &:hover { color: var(--wf-ink); }
      &--active { color: var(--wf-sage-deep); border-bottom-color: var(--wf-sage); }
    }

    .wf-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    @media (max-width: 900px) { .wf-grid-2 { grid-template-columns: 1fr; } }

    .wf-kv {
      display: grid;
      grid-template-columns: 110px 1fr;
      gap: var(--wf-space-2) var(--wf-space-4);
      font-size: var(--wf-text-sm);
      margin: 0 0 var(--wf-space-3);
      dt { color: var(--wf-ink-muted); font-weight: 600; }
      dd { margin: 0; }
    }

    .wf-card h3 { font-size: var(--wf-text-md); margin: 0 0 var(--wf-space-3); }

    .wf-mini-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--wf-space-3) 0;
      border-bottom: 1px solid var(--wf-line);
      &:last-child { border-bottom: none; }
      div { display: flex; flex-direction: column; gap: 2px; }
      span:last-child { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); text-transform: capitalize; }
      strong { font-size: var(--wf-text-sm); }
    }

    .wf-money { font-weight: 700; color: var(--wf-sage-deep); }
    .wf-muted { color: var(--wf-ink-muted); font-size: var(--wf-text-sm); }

    .wf-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: var(--wf-space-4); }

    .wf-proj-card__head { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--wf-space-2); margin-bottom: var(--wf-space-3);
      h4 { margin: 0; font-size: var(--wf-text-md); }
    }

    .wf-progress {
      height: 6px;
      background: var(--wf-ivory-deep);
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: var(--wf-space-2);
    }
    .wf-progress__bar { height: 100%; background: var(--wf-sage); border-radius: 999px; }

    .wf-proj-card__meta {
      display: flex;
      justify-content: space-between;
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-muted);
      margin-bottom: var(--wf-space-2);
    }

    .wf-timeline-card { padding: var(--wf-space-5); }

    .wf-tl-item {
      display: flex;
      gap: var(--wf-space-3);
      padding-bottom: var(--wf-space-4);
      position: relative;

      &::before {
        content: '';
        position: absolute;
        left: 5px;
        top: 14px;
        bottom: 0;
        width: 1px;
        background: var(--wf-line);
      }
      &:last-child::before { display: none; }
    }

    .wf-tl-dot {
      width: 11px;
      height: 11px;
      border-radius: 50%;
      flex-shrink: 0;
      margin-top: 4px;
      z-index: 1;
    }

    .wf-tl-content { flex: 1; }
    .wf-tl-head { display: flex; justify-content: space-between; gap: var(--wf-space-3); align-items: baseline; }
    .wf-tl-head time { font-size: var(--wf-text-xs); color: var(--wf-ink-faint); white-space: nowrap; }
    .wf-tl-content p { margin: 2px 0; font-size: var(--wf-text-sm); color: var(--wf-ink-muted); }

    .wf-contact-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      h4 { margin: 0 0 4px; font-size: var(--wf-text-md); display: flex; align-items: center; gap: var(--wf-space-2); }
      p { margin: 0; font-size: var(--wf-text-sm); }
    }

    .wf-btn--danger-ghost {
      border-color: #eccfc9;
      color: var(--wf-danger);
      &:hover { background: var(--wf-danger-soft); }
    }

    .wf-check {
      display: flex;
      align-items: center;
      gap: var(--wf-space-2);
      font-size: var(--wf-text-sm);
      grid-column: 1 / -1;
    }

    .wf-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    @media (max-width: 640px) { .wf-form-grid { grid-template-columns: 1fr; } }
  `,
})
export class CustomerProfilePage {
  private readonly route = inject(ActivatedRoute);
  protected readonly crm = inject(CrmService);
  private readonly fb = inject(FormBuilder);

  protected readonly tabs = TABS;
  protected readonly tab = signal<Tab>('overview');
  protected readonly contactModal = signal(false);
  protected readonly timelineTypes = TIMELINE_TYPES;

  protected readonly client = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return id ? this.crm.clientById(id) : undefined;
  });

  protected readonly bookings = computed(() => {
    const name = this.client()?.name;
    return name ? this.crm.bookings().filter((b) => b.clientName === name) : [];
  });

  protected readonly projects = computed(() => {
    const id = this.client()?.id;
    return id ? this.crm.projects().filter((p) => p.clientId === id) : [];
  });

  protected readonly contacts = computed(() => {
    const id = this.client()?.id;
    return id ? this.crm.contacts().filter((c) => c.clientId === id) : [];
  });

  protected readonly timeline = computed(() => {
    // Mock: generate customer-related activity from real records.
    const c = this.client();
    if (!c) return [];
    const items = this.crm.timeline().filter((t) =>
      t.title.toLowerCase().includes(c.name.toLowerCase().split(' ')[0]),
    );
    return items.length ? items : this.crm.timeline().slice(0, 4);
  });

  protected readonly bookingCols: TableColumn[] = [
    { key: 'ref', label: 'Ref' },
    { key: 'service', label: 'Service' },
    { key: 'date', label: 'Date', type: 'date' },
    { key: 'status', label: 'Status', type: 'badge', badgeClass: (r) => this.bkBadge(r['status'] as string) },
    { key: 'amount', label: 'Amount', type: 'currency' },
  ];

  protected aiSummary(): string {
    const c = this.client();
    if (!c) return '';
    const avg = c.bookingsCount ? Math.round(c.totalSpent / c.bookingsCount) : 0;
    return `WedFlow AI profile: ${c.name} is a ${c.status} ${c.type} with ${c.bookingsCount} bookings averaging AED ${avg.toLocaleString()}. ${c.totalSpent > 100000 ? 'High-value client — prioritise retention and personalised service.' : 'Growth opportunity — consider an upsell package based on past bookings.'}`;
  }

  protected initials(name: string): string {
    return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  }

  protected statusBadge(s: string): string {
    return s === 'active' ? 'wf-badge--success' : s === 'lead' ? 'wf-badge--warning' : 'wf-badge--neutral';
  }

  protected bkBadge(s: string): string {
    return s === 'confirmed' ? 'wf-badge--success' : s === 'pending' ? 'wf-badge--warning' : s === 'completed' ? 'wf-badge--info' : 'wf-badge--danger';
  }

  protected projBadge(s: string): string {
    return s === 'completed' ? 'wf-badge--success' : s === 'in-progress' ? 'wf-badge--info' : s === 'on-hold' ? 'wf-badge--warning' : 'wf-badge--neutral';
  }

  protected typeColor(t: string): string {
    return TIMELINE_DOT[t] ?? 'var(--wf-line-strong)';
  }

  /* ----- contacts ----- */

  protected readonly contactForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    role: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    isPrimary: [false],
  });

  protected addContact(): void {
    this.contactForm.reset({ isPrimary: false });
    this.contactModal.set(true);
  }

  protected async submitContact(): Promise<void> {
    const c = this.client();
    if (!c || this.contactForm.invalid) return;
    const v = this.contactForm.getRawValue();
    await this.crm.addContact({
      clientId: c.id,
      name: v.name,
      role: v.role || undefined,
      email: v.email,
      phone: v.phone || undefined,
      isPrimary: v.isPrimary,
    });
    this.contactModal.set(false);
  }

  protected async deleteContact(id: string): Promise<void> {
    if (confirm('Remove this contact?')) await this.crm.deleteContact(id);
  }

  protected addFollowUp(): void {
    const c = this.client();
    if (!c) return;
    const title = prompt(`Follow-up for ${c.name}:`, `Check in with ${c.name}`);
    if (!title) return;
    void this.crm.addFollowUp({
      title,
      clientId: c.id,
      dueDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      status: 'pending',
      assignee: 'You',
    });
  }
}
