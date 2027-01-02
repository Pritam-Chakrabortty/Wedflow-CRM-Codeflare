import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { CrmService } from '../../../core/services/crm.service';
import type { Contract, ContractStatus } from '../../../core/models/crm.models';
import { DataTableComponent, type TableAction, type TableColumn } from '../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';
import { AiNoteComponent } from '../../../shared/components/ai-note/ai-note';

const STATUSES: ContractStatus[] = ['draft', 'sent', 'signed', 'expired'];
const TYPES = ['Service Agreement', 'Photography Contract', 'Production Agreement', 'Rental Agreement', 'Venue Agreement'];

@Component({
  selector: 'wf-contracts',
  imports: [ReactiveFormsModule, DatePipe, CurrencyPipe, LucideDynamicIcon, DataTableComponent, ModalComponent, FormFieldComponent, AiNoteComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Contracts</h1>
          <p class="wf-page-sub">{{ crm.contracts().length }} contracts · {{ signedCount() }} signed</p>
        </div>
        <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
          <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New contract
        </button>
      </header>

      <div class="wf-filterbar">
        <div class="wf-seg" role="group" aria-label="Filter by status">
          <button type="button" class="wf-seg__btn" [class.wf-seg__btn--active]="statusFilter() === ''" (click)="statusFilter.set('')">All</button>
          @for (s of statuses; track s) {
            <button type="button" class="wf-seg__btn" [class.wf-seg__btn--active]="statusFilter() === s" (click)="statusFilter.set(s)">{{ s }}</button>
          }
        </div>
      </div>

      <wf-ai-note [text]="aiSummary()" />

      <wf-data-table
        [columns]="columns"
        [rows]="filtered()"
        [pageSize]="8"
        searchable
        searchPlaceholder="Search contracts…"
        emptyMessage="No contracts found."
        [actions]="rowActions"
        (rowClick)="view($any($event))"
        (actionClick)="onAction($event.row, $event.action)"
      />

      <!-- View modal -->
      <wf-modal [open]="viewOpen()" [title]="viewing() ? viewing()!.ref + ' — ' + viewing()!.clientName : 'Contract'" (closed)="viewOpen.set(false)">
        @if (viewing(); as c) {
          <dl class="wf-kv">
            <dt>Reference</dt><dd>{{ c.ref }}</dd>
            <dt>Client</dt><dd>{{ c.clientName }}</dd>
            <dt>Project</dt><dd>{{ c.projectName ?? '—' }}</dd>
            <dt>Type</dt><dd>{{ c.type }}</dd>
            <dt>Value</dt><dd>{{ c.value | currency:'AED':'symbol':'0' }}</dd>
            <dt>Sent</dt><dd>{{ c.sentDate | date:'mediumDate' }}</dd>
            <dt>Signed</dt><dd>{{ c.signedDate ? (c.signedDate | date:'mediumDate') : '—' }}</dd>
          </dl>
          <div class="wf-contract-status">
            <span class="wf-muted">Status:</span>
            <span class="wf-badge" [class]="'wf-badge ' + badge(c.status)">{{ c.status }}</span>
          </div>
          @if (c.status === 'sent') {
            <wf-ai-note text="This contract has been awaiting signature. A polite reminder with the signing link typically lifts completion by ~30%." />
          }
          <div modal-footer>
            <button type="button" class="wf-btn wf-btn--danger" (click)="remove(c)">Delete</button>
            @if (c.status !== 'signed') {
              <button type="button" class="wf-btn wf-btn--primary" (click)="markSigned(c)">Mark as signed</button>
            }
            <button type="button" class="wf-btn" (click)="viewOpen.set(false)">Close</button>
          </div>
        }
      </wf-modal>

      <!-- Create modal -->
      <wf-modal [open]="modalOpen()" title="New contract" (closed)="modalOpen.set(false)">
        <form [formGroup]="form" (ngSubmit)="submit()" class="wf-form-grid">
          <wf-form-field label="Client name" [control]="form.controls.clientName" [required]="true">
            <input class="wf-input" formControlName="clientName" />
          </wf-form-field>
          <wf-form-field label="Project" [control]="form.controls.projectName">
            <input class="wf-input" formControlName="projectName" placeholder="Optional" />
          </wf-form-field>
          <wf-form-field label="Contract type" [control]="form.controls.type" [required]="true">
            <select class="wf-input wf-select" formControlName="type">
              @for (t of types; track t) { <option [value]="t">{{ t }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Value (AED)" [control]="form.controls.value" [required]="true">
            <input class="wf-input" type="number" min="0" formControlName="value" />
          </wf-form-field>
          <div modal-footer>
            <button type="button" class="wf-btn" (click)="modalOpen.set(false)">Cancel</button>
            <button type="submit" class="wf-btn wf-btn--primary" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving…' : 'Create contract' }}
            </button>
          </div>
        </form>
      </wf-modal>
    </div>
  `,
  styles: `
    .wf-filterbar { margin-bottom: var(--wf-space-4); }
    .wf-seg {
      display: inline-flex; background: var(--wf-ivory-deep);
      border: 1px solid var(--wf-line); border-radius: var(--wf-radius-md); padding: 3px;
    }
    .wf-seg__btn {
      padding: 6px 14px; border: none; border-radius: var(--wf-radius-sm);
      background: transparent; font-size: var(--wf-text-sm); font-weight: 600;
      color: var(--wf-ink-muted); cursor: pointer; text-transform: capitalize;
      &--active { background: var(--wf-surface); color: var(--wf-ink); box-shadow: var(--wf-shadow-sm); }
    }
    .wf-kv {
      display: grid; grid-template-columns: 110px 1fr; gap: var(--wf-space-2) var(--wf-space-4);
      font-size: var(--wf-text-sm); margin: 0 0 var(--wf-space-4);
      dt { color: var(--wf-ink-muted); font-weight: 600; }
      dd { margin: 0; }
    }
    .wf-contract-status { display: flex; align-items: center; gap: var(--wf-space-2); margin-bottom: var(--wf-space-4); }
    .wf-muted { color: var(--wf-ink-muted); font-size: var(--wf-text-sm); }
    .wf-btn--danger { background: var(--wf-danger); color: #fff; &:hover { background: #a23b31; } }
    .wf-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    @media (max-width: 640px) { .wf-form-grid { grid-template-columns: 1fr; } }
  `,
})
export class ContractsPage {
  protected readonly crm = inject(CrmService);
  private readonly fb = inject(FormBuilder);

  protected readonly statuses = STATUSES;
  protected readonly types = TYPES;
  protected readonly statusFilter = signal<ContractStatus | ''>('');
  protected readonly viewOpen = signal(false);
  protected readonly viewing = signal<Contract | null>(null);
  protected readonly modalOpen = signal(false);
  protected readonly saving = signal(false);

  protected readonly columns: TableColumn[] = [
    { key: 'ref', label: 'Ref', sortable: true },
    { key: 'clientName', label: 'Client', sortable: true },
    { key: 'projectName', label: 'Project' },
    { key: 'type', label: 'Type' },
    { key: 'value', label: 'Value', type: 'currency', sortable: true },
    { key: 'sentDate', label: 'Sent', type: 'date', sortable: true },
    { key: 'status', label: 'Status', type: 'badge', badgeClass: (r) => this.badge(r['status'] as string), sortable: true },
  ];

  protected readonly rowActions: TableAction[] = [
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  protected readonly filtered = computed(() => {
    const s = this.statusFilter();
    return this.crm.contracts().filter((c) => !s || c.status === s);
  });

  protected readonly signedCount = computed(() => this.crm.contracts().filter((c) => c.status === 'signed').length);

  protected aiSummary(): string {
    const pending = this.crm.contracts().filter((c) => c.status === 'sent');
    const value = pending.reduce((s, c) => s + c.value, 0);
    return pending.length
      ? `WedFlow AI: ${pending.length} contract${pending.length > 1 ? 's' : ''} awaiting signature worth AED ${value.toLocaleString()}. ${pending[0].clientName}'s contract is the oldest — send a reminder today.`
      : 'WedFlow AI: no contracts pending signature. All sent contracts are either signed or expired.';
  }

  protected badge(s: string): string {
    return s === 'signed' ? 'wf-badge--success' : s === 'sent' ? 'wf-badge--info' : s === 'expired' ? 'wf-badge--danger' : 'wf-badge--neutral';
  }

  protected view(row: Record<string, unknown>): void {
    this.viewing.set(row as unknown as Contract);
    this.viewOpen.set(true);
  }

  protected readonly form = this.fb.nonNullable.group({
    clientName: ['', Validators.required],
    projectName: [''],
    type: ['Service Agreement', Validators.required],
    value: [0, [Validators.required, Validators.min(0)]],
  });

  protected openCreate(): void {
    this.form.reset({ type: 'Service Agreement', value: 0 });
    this.modalOpen.set(true);
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.getRawValue();
    await this.crm.addContract({
      clientName: v.clientName,
      projectName: v.projectName || undefined,
      type: v.type,
      status: 'draft',
      value: v.value,
      sentDate: new Date().toISOString().slice(0, 10),
    });
    this.saving.set(false);
    this.modalOpen.set(false);
  }

  protected async markSigned(c: Contract): Promise<void> {
    await this.crm.updateContract(c.id, { status: 'signed', signedDate: new Date().toISOString().slice(0, 10) });
    this.viewing.set({ ...c, status: 'signed', signedDate: new Date().toISOString().slice(0, 10) });
  }

  protected async remove(c: Contract): Promise<void> {
    if (confirm(`Delete contract ${c.ref}?`)) {
      await this.crm.deleteContract(c.id);
      this.viewOpen.set(false);
    }
  }

  protected async onAction(row: Record<string, unknown>, action: string): Promise<void> {
    const c = row as unknown as Contract;
    if (action === 'delete' && confirm(`Delete contract ${c.ref}?`)) {
      await this.crm.deleteContract(c.id);
    }
  }
}
