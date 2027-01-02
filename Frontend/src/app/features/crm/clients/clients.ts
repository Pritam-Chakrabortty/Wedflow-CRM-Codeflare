import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CrmService } from '../../../core/services/crm.service';
import type { Client, ClientStatus, ClientType } from '../../../core/models/crm.models';
import { DataTableComponent, type TableAction, type TableColumn } from '../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'wf-clients',
  imports: [ReactiveFormsModule, LucideDynamicIcon, DataTableComponent, ModalComponent, FormFieldComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Customers</h1>
          <p class="wf-page-sub">{{ crm.clients().length }} clients · {{ activeCount() }} active</p>
        </div>
        <div class="wf-header-actions">
          <button type="button" class="wf-btn" (click)="exportCsv()">
            <svg lucideIcon="download" [size]="15" aria-hidden="true" /> Export
          </button>
          <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
            <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New customer
          </button>
        </div>
      </header>

      <div class="wf-filterbar">
        <select class="wf-input wf-select" [value]="statusFilter()" (change)="statusFilter.set($any($event.target).value)">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="lead">Lead</option>
          <option value="inactive">Inactive</option>
        </select>
        <select class="wf-input wf-select" [value]="typeFilter()" (change)="typeFilter.set($any($event.target).value)">
          <option value="">All types</option>
          <option value="individual">Individual</option>
          <option value="company">Company</option>
        </select>
      </div>

      <wf-data-table
        [columns]="columns"
        [rows]="filtered()"
        [loading]="loading()"
        [pageSize]="8"
        searchable
        searchPlaceholder="Search name, email, city, tags…"
        emptyMessage="No customers found."
        [actions]="rowActions"
        (rowClick)="openProfile($any($event))"
        (actionClick)="onAction($event.row, $event.action)"
      />

      <!-- Create / edit modal -->
      <wf-modal [open]="modalOpen()" [title]="editing() ? 'Edit customer' : 'New customer'" (closed)="modalOpen.set(false)">
        <form [formGroup]="clientForm" (ngSubmit)="submit()" class="wf-form-grid">
          <wf-form-field label="Name" [control]="clientForm.controls.name" [required]="true">
            <input class="wf-input" formControlName="name" placeholder="Customer or company name" />
          </wf-form-field>
          <wf-form-field label="Type" [control]="clientForm.controls.type" [required]="true">
            <select class="wf-input wf-select" formControlName="type">
              <option value="individual">Individual</option>
              <option value="company">Company</option>
            </select>
          </wf-form-field>
          <wf-form-field label="Email" [control]="clientForm.controls.email" [required]="true">
            <input class="wf-input" type="email" formControlName="email" />
          </wf-form-field>
          <wf-form-field label="Phone" [control]="clientForm.controls.phone">
            <input class="wf-input" formControlName="phone" />
          </wf-form-field>
          <wf-form-field label="City" [control]="clientForm.controls.city">
            <input class="wf-input" formControlName="city" />
          </wf-form-field>
          <wf-form-field label="Tags" [control]="clientForm.controls.tags" hint="Comma separated">
            <input class="wf-input" formControlName="tags" placeholder="VIP, Wedding, Corporate" />
          </wf-form-field>
          <wf-form-field label="Status" [control]="clientForm.controls.status" [required]="true">
            <select class="wf-input wf-select" formControlName="status">
              <option value="active">Active</option>
              <option value="lead">Lead</option>
              <option value="inactive">Inactive</option>
            </select>
          </wf-form-field>
          <div modal-footer>
            <button type="button" class="wf-btn" (click)="modalOpen.set(false)">Cancel</button>
            <button type="submit" class="wf-btn wf-btn--primary" [disabled]="clientForm.invalid || saving()">
              {{ saving() ? 'Saving…' : (editing() ? 'Save changes' : 'Create customer') }}
            </button>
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
      .wf-select { cursor: pointer; width: auto; min-width: 150px; }
    }
    .wf-header-actions { display: flex; gap: var(--wf-space-2); }
    .wf-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    @media (max-width: 640px) { .wf-form-grid { grid-template-columns: 1fr; } }
  `,
})
export class ClientsPage {
  protected readonly crm = inject(CrmService);
  private readonly fb = inject(FormBuilder);

  protected readonly loading = signal(false);
  protected readonly modalOpen = signal(false);
  protected readonly editing = signal<Client | null>(null);
  protected readonly saving = signal(false);
  protected readonly statusFilter = signal('');
  protected readonly typeFilter = signal('');

  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Customer', sortable: true },
    { key: 'type', label: 'Type', type: 'badge', badgeClass: (r) => r['type'] === 'company' ? 'wf-badge--info' : 'wf-badge--neutral', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'city', label: 'City' },
    { key: 'tags', label: 'Tags' },
    { key: 'bookingsCount', label: 'Bookings', type: 'number', sortable: true },
    { key: 'totalSpent', label: 'Total spent', type: 'currency', sortable: true },
    { key: 'status', label: 'Status', type: 'badge', badgeClass: (r) => this.statusBadge(r['status'] as string), sortable: true },
  ];

  protected readonly rowActions: TableAction[] = [
    { id: 'edit', label: 'Edit', icon: 'pencil' },
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  protected readonly filtered = computed(() => {
    const rows = this.crm.clients();
    const s = this.statusFilter();
    const t = this.typeFilter();
    // DataTable does its own search over all columns; filters narrow the set.
    return rows.filter((c) => (!s || c.status === s) && (!t || c.type === t));
  });

  protected readonly activeCount = computed(() => this.crm.clients().filter((c) => c.status === 'active').length);

  protected readonly clientForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    type: ['individual' as ClientType, Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    city: [''],
    tags: [''],
    status: ['active' as ClientStatus, Validators.required],
  });

  constructor() {
    // Simulate initial load shimmer.
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 500);
  }

  protected statusBadge(status: string): string {
    switch (status) {
      case 'active': return 'wf-badge--success';
      case 'lead': return 'wf-badge--warning';
      default: return 'wf-badge--neutral';
    }
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.clientForm.reset({ type: 'individual', status: 'active' });
    this.modalOpen.set(true);
  }

  protected openEdit(client: Client): void {
    this.editing.set(client);
    this.clientForm.patchValue({ ...client, tags: client.tags.join(', ') });
    this.modalOpen.set(true);
  }

  protected openProfile(client: Client): void {
    // Row click navigates via routerLink-less approach — use window location via router injected below.
    void this.router.navigate(['/customers', client.id]);
  }

  private readonly router = inject(Router);

  protected onAction(row: Record<string, unknown>, action: string): void {
    const client = row as unknown as Client;
    if (action === 'edit') this.openEdit(client);
    if (action === 'delete') {
      if (confirm(`Delete ${client.name}? This cannot be undone.`)) {
        void this.crm.deleteClient(client.id);
      }
    }
  }

  protected async submit(): Promise<void> {
    if (this.clientForm.invalid) return;
    this.saving.set(true);
    const v = this.clientForm.getRawValue();
    const data = {
      name: v.name,
      type: v.type as ClientType,
      email: v.email,
      phone: v.phone || undefined,
      city: v.city || undefined,
      tags: v.tags.split(',').map((t) => t.trim()).filter(Boolean),
      status: v.status as ClientStatus,
      notes: undefined,
    };
    const editing = this.editing();
    if (editing) {
      await this.crm.updateClient(editing.id, data);
    } else {
      await this.crm.addClient(data);
    }
    this.saving.set(false);
    this.modalOpen.set(false);
  }

  protected exportCsv(): void {
    const header = 'Name,Type,Email,Phone,City,Tags,Bookings,TotalSpent,Status';
    const lines = this.filtered().map((c) =>
      [c.name, c.type, c.email, c.phone ?? '', c.city ?? '', c.tags.join('|'), c.bookingsCount, c.totalSpent, c.status]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','),
    );
    const blob = new Blob([header + '\n' + lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customers.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
