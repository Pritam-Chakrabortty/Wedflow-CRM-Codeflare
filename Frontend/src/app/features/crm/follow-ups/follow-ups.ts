import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import type { FollowUp, FollowUpStatus } from '../../../core/models/crm.models';
import { DataTableComponent, type TableAction, type TableColumn } from '../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';
import { AiNoteComponent } from '../../../shared/components/ai-note/ai-note';

@Component({
  selector: 'wf-follow-ups',
  imports: [ReactiveFormsModule, LucideDynamicIcon, DataTableComponent, ModalComponent, FormFieldComponent, AiNoteComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Follow-ups</h1>
          <p class="wf-page-sub">{{ pendingCount() }} pending · {{ overdueCount() }} overdue</p>
        </div>
        <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
          <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New follow-up
        </button>
      </header>

      <div class="wf-filterbar">
        <div class="wf-seg" role="group" aria-label="Filter by status">
          @for (s of statusFilters; track s.id) {
            <button type="button" class="wf-seg__btn" [class.wf-seg__btn--active]="statusFilter() === s.id" (click)="statusFilter.set(s.id)">
              {{ s.label }}
            </button>
          }
        </div>
        <wf-ai-note class="wf-ai-inline" [text]="aiSummary()" />
      </div>

      <wf-data-table
        [columns]="columns"
        [rows]="rows()"
        [pageSize]="8"
        emptyMessage="No follow-ups in this view."
        [actions]="rowActions"
        (actionClick)="onAction($event.row, $event.action)"
      />

      <wf-modal [open]="modalOpen()" title="New follow-up" (closed)="modalOpen.set(false)">
        <form [formGroup]="form" (ngSubmit)="submit()" class="wf-form-grid">
          <wf-form-field label="Title" [control]="form.controls.title" [required]="true">
            <input class="wf-input" formControlName="title" placeholder="e.g. Send revised proposal" />
          </wf-form-field>
          <wf-form-field label="Due date" [control]="form.controls.dueDate" [required]="true">
            <input class="wf-input" type="date" formControlName="dueDate" />
          </wf-form-field>
          <wf-form-field label="Customer" [control]="form.controls.clientId">
            <select class="wf-input wf-select" formControlName="clientId">
              <option value="">No linked customer</option>
              @for (c of crm.clients(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Lead" [control]="form.controls.leadId">
            <select class="wf-input wf-select" formControlName="leadId">
              <option value="">No linked lead</option>
              @for (l of crm.leads(); track l.id) { <option [value]="l.id">{{ l.name }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Assignee" [control]="form.controls.assignee" [required]="true">
            <input class="wf-input" formControlName="assignee" />
          </wf-form-field>
          <wf-form-field label="Notes" [control]="form.controls.notes">
            <textarea class="wf-input" rows="2" formControlName="notes"></textarea>
          </wf-form-field>
          <div modal-footer>
            <button type="button" class="wf-btn" (click)="modalOpen.set(false)">Cancel</button>
            <button type="submit" class="wf-btn wf-btn--primary" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving…' : 'Create follow-up' }}
            </button>
          </div>
        </form>
      </wf-modal>
    </div>
  `,
  styles: `
    .wf-filterbar {
      display: flex;
      gap: var(--wf-space-4);
      align-items: center;
      margin-bottom: var(--wf-space-4);
      flex-wrap: wrap;
    }

    .wf-seg {
      display: inline-flex;
      background: var(--wf-ivory-deep);
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-md);
      padding: 3px;
    }

    .wf-seg__btn {
      padding: 6px 14px;
      border: none;
      border-radius: var(--wf-radius-sm);
      background: transparent;
      font-size: var(--wf-text-sm);
      font-weight: 600;
      color: var(--wf-ink-muted);
      cursor: pointer;

      &--active { background: var(--wf-surface); color: var(--wf-ink); box-shadow: var(--wf-shadow-sm); }
    }

    .wf-ai-inline { flex: 1; min-width: 260px; }

    .wf-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    @media (max-width: 640px) { .wf-form-grid { grid-template-columns: 1fr; } }
  `,
})
export class FollowUpsPage {
  protected readonly crm = inject(CrmService);
  private readonly fb = inject(FormBuilder);

  protected readonly modalOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly statusFilter = signal<'all' | FollowUpStatus>('all');
  protected readonly statusFilters = [
    { id: 'all' as const, label: 'All' },
    { id: 'pending' as const, label: 'Pending' },
    { id: 'overdue' as const, label: 'Overdue' },
    { id: 'done' as const, label: 'Done' },
  ];

  protected readonly columns: TableColumn[] = [
    { key: 'title', label: 'Follow-up', sortable: true },
    { key: 'clientName', label: 'Customer', sortable: true },
    { key: 'dueDate', label: 'Due', type: 'date', sortable: true },
    { key: 'status', label: 'Status', type: 'badge', badgeClass: (r) => this.badge(r['status'] as string), sortable: true },
    { key: 'assignee', label: 'Assignee', sortable: true },
  ];

  protected readonly rowActions: TableAction[] = [
    { id: 'done', label: 'Mark done', icon: 'check', visible: (r) => r['status'] !== 'done' },
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  protected readonly rows = computed(() => {
    const s = this.statusFilter();
    return this.crm.followUps()
      .filter((f) => s === 'all' || f.status === s)
      .map((f) => ({
        ...f,
        clientName: f.clientId ? (this.crm.clientById(f.clientId)?.name ?? '—') : (f.leadId ? 'Lead' : '—'),
      }));
  });

  protected readonly pendingCount = computed(() => this.crm.followUps().filter((f) => f.status === 'pending').length);
  protected readonly overdueCount = computed(() => this.crm.followUps().filter((f) => f.status === 'overdue').length);

  protected aiSummary(): string {
    const overdue = this.overdueCount();
    const pending = this.pendingCount();
    if (overdue > 0) {
      return `WedFlow AI: ${overdue} follow-up${overdue === 1 ? ' is' : 's are'} overdue — prioritise the Lumina launch quote first; it's the highest-value pending item. Batch the remaining ${pending} for tomorrow morning.`;
    }
    return `WedFlow AI: pipeline is healthy — ${pending} pending follow-ups, none overdue. Consider scheduling proposal follow-ups 48h after quotes are sent for best response rates.`;
  }

  protected badge(s: string): string {
    return s === 'done' ? 'wf-badge--success' : s === 'overdue' ? 'wf-badge--danger' : 'wf-badge--warning';
  }

  protected readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    dueDate: [new Date().toISOString().slice(0, 10), Validators.required],
    clientId: [''],
    leadId: [''],
    assignee: ['You', Validators.required],
    notes: [''],
  });

  protected openCreate(): void {
    this.form.reset({ dueDate: new Date().toISOString().slice(0, 10), assignee: 'You' });
    this.modalOpen.set(true);
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.getRawValue();
    await this.crm.addFollowUp({
      title: v.title,
      dueDate: v.dueDate,
      clientId: v.clientId || undefined,
      leadId: v.leadId || undefined,
      assignee: v.assignee,
      notes: v.notes || undefined,
      status: 'pending',
    });
    this.saving.set(false);
    this.modalOpen.set(false);
  }

  protected async onAction(row: Record<string, unknown>, action: string): Promise<void> {
    const f = row as unknown as FollowUp & { clientName?: string };
    if (action === 'done') await this.crm.setFollowUpStatus(f.id, 'done');
    if (action === 'delete' && confirm(`Delete follow-up "${f.title}"?`)) await this.crm.deleteFollowUp(f.id);
  }
}
