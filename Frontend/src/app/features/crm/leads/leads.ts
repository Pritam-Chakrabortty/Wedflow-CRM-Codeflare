import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import type { Lead, LeadPriority, LeadSource, LeadStatus } from '../../../core/models/crm.models';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';
import { AiNoteComponent } from '../../../shared/components/ai-note/ai-note';

const COLUMNS: { status: LeadStatus; label: string; dot: string }[] = [
  { status: 'new', label: 'New', dot: 'var(--wf-info)' },
  { status: 'contacted', label: 'Contacted', dot: 'var(--wf-warning)' },
  { status: 'qualified', label: 'Qualified', dot: 'var(--wf-sage)' },
  { status: 'proposal', label: 'Proposal', dot: 'var(--wf-champagne)' },
  { status: 'won', label: 'Won', dot: 'var(--wf-success)' },
  { status: 'lost', label: 'Lost', dot: 'var(--wf-danger)' },
];

const SOURCES: LeadSource[] = ['website', 'referral', 'instagram', 'walk-in', 'partner', 'repeat'];
const PRIORITIES: LeadPriority[] = ['hot', 'warm', 'cold'];
const CATEGORIES = ['luxury-planner', 'videography', 'production', 'wedding-studio', 'rental', 'venue'];
const TEAM = ['Ava Rose', 'Omar Farouk', 'Maya Chen', 'Lina Nasser', 'Karim Haddad'];

@Component({
  selector: 'wf-leads',
  imports: [ReactiveFormsModule, DatePipe, CurrencyPipe, LucideDynamicIcon, ModalComponent, FormFieldComponent, AiNoteComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Leads &amp; Enquiries</h1>
          <p class="wf-page-sub">{{ totalCount() }} leads across the pipeline · drag cards between stages</p>
        </div>
        <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
          <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New lead
        </button>
      </header>

      <div class="wf-filterbar">
        <input class="wf-input" placeholder="Search leads…" [value]="query()" (input)="query.set($any($event.target).value)" aria-label="Search leads" />
        <select class="wf-input wf-select" [value]="sourceFilter()" (change)="sourceFilter.set($any($event.target).value)">
          <option value="">All sources</option>
          @for (s of sources; track s) { <option [value]="s">{{ s }}</option> }
        </select>
        <select class="wf-input wf-select" [value]="priorityFilter()" (change)="priorityFilter.set($any($event.target).value)">
          <option value="">All priorities</option>
          @for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }
        </select>
      </div>

      <div class="wf-ai-row">
        <wf-ai-note [text]="aiPipelineSummary()" [loading]="aiLoading()" />
      </div>

      <div class="wf-kanban">
        @for (col of columns; track col.status) {
          <section class="wf-kanban__col" (dragover)="onDragOver($event)" (drop)="onDrop($event, col.status)">
            <header class="wf-kanban__head">
              <span class="wf-kanban__dot" [style.background]="col.dot"></span>
              <h3>{{ col.label }}</h3>
              <span class="wf-kanban__count">{{ countFor(col.status) }}</span>
            </header>
            <div class="wf-kanban__body">
              @for (lead of leadsByStatus()[col.status]; track lead.id) {
                <article
                  class="wf-lead-card"
                  draggable="true"
                  (dragstart)="onDragStart($event, lead)"
                  (click)="openDetail(lead)"
                >
                  <div class="wf-lead-card__top">
                    <span class="wf-badge" [class]="'wf-badge ' + priorityBadge(lead.priority)">
                      {{ lead.priority }}
                    </span>
                    <span class="wf-lead-card__source">{{ lead.source }}</span>
                  </div>
                  <h4>{{ lead.name }}</h4>
                  @if (lead.company) { <p class="wf-lead-card__co">{{ lead.company }}</p> }
                  <p class="wf-lead-card__meta">{{ lead.eventType }} · {{ lead.budget | currency:'AED':'symbol':'0' }}</p>
                  @if (lead.eventDate) {
                    <p class="wf-lead-card__date">Event: {{ lead.eventDate | date:'mediumDate' }}</p>
                  }
                  <div class="wf-lead-card__foot">
                    <span>{{ lead.assignedTo ?? 'Unassigned' }}</span>
                    <button
                      type="button"
                      class="wf-btn wf-btn--ghost wf-btn--sm"
                      title="Generate follow-up message (simulated AI)"
                      (click)="generateFollowUp(lead, $event)"
                    >
                      <svg lucideIcon="sparkles" [size]="13" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              } @empty {
                <div class="wf-kanban__empty">Drop leads here</div>
              }
            </div>
          </section>
        }
      </div>

      <!-- Detail modal -->
      <wf-modal [open]="detailOpen()" [title]="selected()?.name ?? 'Lead'" (closed)="closeDetail()">
        @if (selected(); as lead) {
          <dl class="wf-kv">
            <dt>Email</dt><dd>{{ lead.email }}</dd>
            <dt>Phone</dt><dd>{{ lead.phone ?? '—' }}</dd>
            <dt>Source</dt><dd>{{ lead.source }}</dd>
            <dt>Event type</dt><dd>{{ lead.eventType }}</dd>
            <dt>Budget</dt><dd>{{ lead.budget | currency:'AED':'symbol':'0' }}</dd>
            <dt>Event date</dt><dd>{{ lead.eventDate ? (lead.eventDate | date:'mediumDate') : '—' }}</dd>
            <dt>Assigned to</dt><dd>{{ lead.assignedTo ?? 'Unassigned' }}</dd>
            <dt>Created</dt><dd>{{ lead.createdAt | date:'mediumDate' }}</dd>
            <dt>Last contact</dt><dd>{{ lead.lastContactAt ? (lead.lastContactAt | date:'mediumDate') : 'Never' }}</dd>
          </dl>
          @if (lead.notes) { <p class="wf-notes">{{ lead.notes }}</p> }
          <wf-ai-note [text]="aiNoteFor(lead)" [loading]="aiLoading()" />
          <div class="wf-lead-detail-actions">
            <select class="wf-input wf-select" [value]="lead.status" (change)="crm.updateLead(lead.id, { status: $any($event.target).value })">
              @for (c of columns; track c.status) { <option [value]="c.status">{{ c.label }}</option> }
            </select>
            <select class="wf-input wf-select" [value]="lead.priority" (change)="crm.updateLead(lead.id, { priority: $any($event.target).value })">
              @for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }
            </select>
          </div>
          <div modal-footer>
            <button type="button" class="wf-btn wf-btn--danger" (click)="deleteLead(lead)">Delete</button>
            <button type="button" class="wf-btn" (click)="closeDetail()">Close</button>
          </div>
        }
      </wf-modal>

      <!-- Create modal -->
      <wf-modal [open]="createOpen()" title="New lead" (closed)="createOpen.set(false)">
        <form [formGroup]="leadForm" (ngSubmit)="submitLead()" class="wf-form-grid">
          <wf-form-field label="Full name" [control]="leadForm.controls.name" [required]="true">
            <input class="wf-input" formControlName="name" placeholder="e.g. Nora Al-Farsi" />
          </wf-form-field>
          <wf-form-field label="Company" [control]="leadForm.controls.company">
            <input class="wf-input" formControlName="company" placeholder="Optional" />
          </wf-form-field>
          <wf-form-field label="Email" [control]="leadForm.controls.email" [required]="true">
            <input class="wf-input" type="email" formControlName="email" placeholder="name@email.com" />
          </wf-form-field>
          <wf-form-field label="Phone" [control]="leadForm.controls.phone">
            <input class="wf-input" formControlName="phone" placeholder="Optional" />
          </wf-form-field>
          <wf-form-field label="Source" [control]="leadForm.controls.source" [required]="true">
            <select class="wf-input wf-select" formControlName="source">
              @for (s of sources; track s) { <option [value]="s">{{ s }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Event type" [control]="leadForm.controls.eventType" [required]="true">
            <input class="wf-input" formControlName="eventType" placeholder="e.g. Wedding, Gala…" />
          </wf-form-field>
          <wf-form-field label="Budget (AED)" [control]="leadForm.controls.budget" [required]="true">
            <input class="wf-input" type="number" min="0" formControlName="budget" />
          </wf-form-field>
          <wf-form-field label="Event date" [control]="leadForm.controls.eventDate">
            <input class="wf-input" type="date" formControlName="eventDate" />
          </wf-form-field>
          <wf-form-field label="Business category" [control]="leadForm.controls.category">
            <select class="wf-input wf-select" formControlName="category">
              <option value="">Not specified</option>
              @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Assign to" [control]="leadForm.controls.assignedTo">
            <select class="wf-input wf-select" formControlName="assignedTo">
              <option value="">Unassigned</option>
              @for (m of team; track m) { <option [value]="m">{{ m }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Notes" [control]="leadForm.controls.notes">
            <textarea class="wf-input" rows="2" formControlName="notes"></textarea>
          </wf-form-field>
          <div modal-footer>
            <button type="button" class="wf-btn" (click)="createOpen.set(false)">Cancel</button>
            <button type="submit" class="wf-btn wf-btn--primary" [disabled]="leadForm.invalid || saving()">{{ saving() ? 'Saving…' : 'Create lead' }}</button>
          </div>
        </form>
      </wf-modal>
    </div>
  `,
  styles: `
    .wf-filterbar {
      display: flex;
      gap: var(--wf-space-3);
      margin-bottom: var(--wf-space-4);
      flex-wrap: wrap;
      .wf-input { max-width: 220px; }
      .wf-select { cursor: pointer; }
    }

    .wf-ai-row { margin-bottom: var(--wf-space-4); max-width: 720px; }

    .wf-kanban {
      display: grid;
      grid-template-columns: repeat(6, minmax(220px, 1fr));
      gap: var(--wf-space-3);
      overflow-x: auto;
      padding-bottom: var(--wf-space-4);
      align-items: start;
    }

    .wf-kanban__col {
      background: var(--wf-ivory-deep);
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-lg);
      min-height: 200px;
    }

    .wf-kanban__head {
      display: flex;
      align-items: center;
      gap: var(--wf-space-2);
      padding: var(--wf-space-3);
      border-bottom: 1px solid var(--wf-line);

      h3 { font-size: var(--wf-text-sm); margin: 0; flex: 1; }
    }

    .wf-kanban__dot { width: 8px; height: 8px; border-radius: 50%; }

    .wf-kanban__count {
      font-size: var(--wf-text-xs);
      font-weight: 700;
      color: var(--wf-ink-muted);
      background: var(--wf-surface);
      border-radius: 999px;
      padding: 2px 8px;
    }

    .wf-kanban__body {
      padding: var(--wf-space-2);
      display: flex;
      flex-direction: column;
      gap: var(--wf-space-2);
      min-height: 160px;
    }

    .wf-kanban__empty {
      border: 1px dashed var(--wf-line-strong);
      border-radius: var(--wf-radius-md);
      padding: var(--wf-space-4);
      text-align: center;
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-faint);
    }

    .wf-lead-card {
      background: var(--wf-surface);
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-md);
      padding: var(--wf-space-3);
      cursor: grab;
      transition: box-shadow 0.15s ease, transform 0.15s ease;

      &:hover { box-shadow: var(--wf-shadow-md); transform: translateY(-1px); }
      &:active { cursor: grabbing; }
    }

    .wf-lead-card__top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--wf-space-2);
    }

    .wf-lead-card__source {
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-faint);
      text-transform: capitalize;
    }

    .wf-lead-card h4 { font-size: var(--wf-text-sm); margin: 0 0 2px; }

    .wf-lead-card__co { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); margin: 0 0 6px; }

    .wf-lead-card__meta { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); margin: 0 0 4px; }
    .wf-lead-card__date { font-size: var(--wf-text-xs); color: var(--wf-info); margin: 0; }

    .wf-lead-card__foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: var(--wf-space-2);
      padding-top: var(--wf-space-2);
      border-top: 1px solid var(--wf-line);
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-muted);
    }

    .wf-kv {
      display: grid;
      grid-template-columns: 130px 1fr;
      gap: var(--wf-space-2) var(--wf-space-4);
      font-size: var(--wf-text-sm);
      margin: 0 0 var(--wf-space-4);

      dt { color: var(--wf-ink-muted); font-weight: 600; }
      dd { margin: 0; }
    }

    .wf-notes {
      font-size: var(--wf-text-sm);
      color: var(--wf-ink-muted);
      background: var(--wf-ivory-deep);
      border-radius: var(--wf-radius-sm);
      padding: var(--wf-space-3);
      margin: 0 0 var(--wf-space-4);
    }

    .wf-lead-detail-actions {
      display: flex;
      gap: var(--wf-space-3);
      margin-top: var(--wf-space-4);
      .wf-select { flex: 1; cursor: pointer; }
    }

    .wf-form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--wf-space-4);

      wf-form-field:last-child { grid-column: 1 / -1; }
    }

    .wf-btn--danger {
      background: var(--wf-danger);
      color: #fff;
      &:hover { background: #a23b31; }
    }

    @media (max-width: 1200px) {
      .wf-kanban { grid-template-columns: repeat(3, minmax(220px, 1fr)); }
    }
    @media (max-width: 720px) {
      .wf-kanban { grid-template-columns: 1fr; }
      .wf-form-grid { grid-template-columns: 1fr; }
    }
  `,
})
export class LeadsPage {
  protected readonly crm = inject(CrmService);
  private readonly fb = inject(FormBuilder);

  protected readonly columns = COLUMNS;
  protected readonly sources = SOURCES;
  protected readonly priorities = PRIORITIES;
  protected readonly categories = CATEGORIES;
  protected readonly team = TEAM;

  protected readonly query = signal('');
  protected readonly sourceFilter = signal('');
  protected readonly priorityFilter = signal('');

  protected readonly detailOpen = signal(false);
  protected readonly selected = signal<Lead | null>(null);
  protected readonly createOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly aiLoading = signal(false);
  protected readonly aiInsight = signal('');

  protected readonly filteredLeads = computed(() => {
    const q = this.query().trim().toLowerCase();
    const src = this.sourceFilter();
    const pri = this.priorityFilter();
    return this.crm.leads().filter((l) => {
      if (q && ![l.name, l.company, l.email, l.eventType].some((v) => v?.toLowerCase().includes(q))) return false;
      if (src && l.source !== src) return false;
      if (pri && l.priority !== pri) return false;
      return true;
    });
  });

  protected readonly leadsByStatus = computed<Record<LeadStatus, Lead[]>>(() => {
    const map: Record<LeadStatus, Lead[]> = {
      new: [], contacted: [], qualified: [], proposal: [], won: [], lost: [],
    };
    for (const l of this.filteredLeads()) map[l.status].push(l);
    return map;
  });

  protected readonly totalCount = computed(() => this.crm.leads().length);

  protected countFor(status: LeadStatus): number {
    return this.leadsByStatus()[status].length;
  }

  protected aiPipelineSummary(): string {
    if (this.aiInsight()) return this.aiInsight();
    const leads = this.crm.leads();
    const hot = leads.filter((l) => l.priority === 'hot' && !['won', 'lost'].includes(l.status)).length;
    const pipeline = leads.filter((l) => ['proposal', 'qualified'].includes(l.status)).reduce((s, l) => s + l.budget, 0);
    return `WedFlow AI sees ${hot} hot lead${hot === 1 ? '' : 's'} needing attention and ~AED ${pipeline.toLocaleString()} in active pipeline value. Focus follow-ups on proposal-stage leads to lift conversion.`;
  }

  private dragId: string | null = null;

  protected onDragStart(event: DragEvent, lead: Lead): void {
    this.dragId = lead.id;
    event.dataTransfer?.setData('text/plain', lead.id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  }

  protected onDrop(event: DragEvent, status: LeadStatus): void {
    event.preventDefault();
    const id = this.dragId ?? event.dataTransfer?.getData('text/plain');
    this.dragId = null;
    if (id) void this.crm.moveLead(id, status);
  }

  protected priorityBadge(p: LeadPriority): string {
    return p === 'hot' ? 'wf-badge--danger' : p === 'warm' ? 'wf-badge--warning' : 'wf-badge--info';
  }

  protected openDetail(lead: Lead): void {
    this.selected.set(lead);
    this.detailOpen.set(true);
  }

  protected closeDetail(): void {
    this.detailOpen.set(false);
    this.selected.set(null);
  }

  protected deleteLead(lead: Lead): void {
    void this.crm.deleteLead(lead.id);
    this.closeDetail();
  }

  protected aiNoteFor(lead: Lead): string {
    const days = lead.lastContactAt
      ? Math.floor((Date.now() - new Date(lead.lastContactAt).getTime()) / 86400000)
      : 99;
    if (days > 5) return `No contact in ${days} days — send a personal check-in today and reference their ${lead.eventType.toLowerCase()} plans.`;
    if (lead.budget > 50000) return `High-value lead (AED ${lead.budget.toLocaleString()}). Recommend a tailored proposal with premium package options.`;
    if (lead.status === 'new') return `New enquiry — respond within 1 hour for best conversion. Suggest a discovery call this week.`;
    return `Engagement is steady. Next best step: share availability for their ${lead.eventDate ? 'event date' : 'preferred dates'} and a preliminary quote.`;
  }

  protected generateFollowUp(lead: Lead, event: Event): void {
    event.stopPropagation();
    this.aiLoading.set(true);
    this.aiInsight.set('');
    setTimeout(() => {
      this.aiInsight.set(
        `Suggested message for ${lead.name}: "Hi ${lead.name.split(' ')[0]}, thank you for your interest in our ${lead.eventType.toLowerCase()} services. I'd love to schedule a quick call to discuss your vision${lead.eventDate ? ' for ' + lead.eventDate : ''} and share a tailored proposal. Does ${['Tue', 'Wed', 'Thu'][Math.floor(Math.random() * 3)]} afternoon work for you?"`,
      );
      this.aiLoading.set(false);
      this.openDetail(lead);
    }, 900);
  }

  /* ----- create form ----- */

  protected readonly leadForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    company: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    source: ['website' as LeadSource, Validators.required],
    eventType: ['', Validators.required],
    budget: [0, [Validators.required, Validators.min(0)]],
    eventDate: [''],
    category: [''],
    assignedTo: [''],
    notes: [''],
  });

  protected openCreate(): void {
    this.leadForm.reset({ source: 'website', budget: 0 });
    this.createOpen.set(true);
  }

  protected async submitLead(): Promise<void> {
    if (this.leadForm.invalid) return;
    this.saving.set(true);
    const v = this.leadForm.getRawValue();
    await this.crm.addLead({
      name: v.name,
      company: v.company || undefined,
      email: v.email,
      phone: v.phone || undefined,
      source: v.source as LeadSource,
      eventType: v.eventType,
      budget: v.budget,
      eventDate: v.eventDate || undefined,
      status: 'new',
      priority: 'warm',
      assignedTo: v.assignedTo || undefined,
      notes: v.notes || undefined,
      lastContactAt: undefined,
    });
    this.saving.set(false);
    this.createOpen.set(false);
  }
}
