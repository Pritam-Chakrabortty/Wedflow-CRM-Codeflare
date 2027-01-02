import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CrmService } from '../../../core/services/crm.service';
import type { Contact } from '../../../core/models/crm.models';
import { DataTableComponent, type TableAction, type TableColumn } from '../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'wf-contacts',
  imports: [ReactiveFormsModule, LucideDynamicIcon, DataTableComponent, ModalComponent, FormFieldComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Contacts</h1>
          <p class="wf-page-sub">{{ crm.contacts().length }} contacts across all customers</p>
        </div>
        <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
          <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New contact
        </button>
      </header>

      <wf-data-table
        [columns]="columns"
        [rows]="rows()"
        [pageSize]="10"
        searchable
        searchPlaceholder="Search contacts…"
        emptyMessage="No contacts found."
        [actions]="rowActions"
        (actionClick)="onAction($event.row, $event.action)"
      />

      <wf-modal [open]="modalOpen()" title="New contact" (closed)="modalOpen.set(false)">
        <form [formGroup]="form" (ngSubmit)="submit()" class="wf-form-grid">
          <wf-form-field label="Customer" [control]="form.controls.clientId">
            <select class="wf-input wf-select" formControlName="clientId">
              <option value="">No linked customer</option>
              @for (c of crm.clients(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Name" [control]="form.controls.name" [required]="true">
            <input class="wf-input" formControlName="name" />
          </wf-form-field>
          <wf-form-field label="Role" [control]="form.controls.role">
            <input class="wf-input" formControlName="role" placeholder="e.g. Marketing Director" />
          </wf-form-field>
          <wf-form-field label="Email" [control]="form.controls.email" [required]="true">
            <input class="wf-input" type="email" formControlName="email" />
          </wf-form-field>
          <wf-form-field label="Phone" [control]="form.controls.phone">
            <input class="wf-input" formControlName="phone" />
          </wf-form-field>
          <label class="wf-check"><input type="checkbox" formControlName="isPrimary" /> Primary contact</label>
          <div modal-footer>
            <button type="button" class="wf-btn" (click)="modalOpen.set(false)">Cancel</button>
            <button type="submit" class="wf-btn wf-btn--primary" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving…' : 'Add contact' }}
            </button>
          </div>
        </form>
      </wf-modal>
    </div>
  `,
  styles: `
    .wf-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    .wf-check { display: flex; align-items: center; gap: var(--wf-space-2); font-size: var(--wf-text-sm); grid-column: 1 / -1; }
    @media (max-width: 640px) { .wf-form-grid { grid-template-columns: 1fr; } }
  `,
})
export class ContactsPage {
  protected readonly crm = inject(CrmService);
  private readonly fb = inject(FormBuilder);

  protected readonly modalOpen = signal(false);
  protected readonly saving = signal(false);

  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'clientName', label: 'Customer', sortable: true },
    { key: 'role', label: 'Role' },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'isPrimary', label: 'Primary', type: 'badge', badgeClass: (r) => r['isPrimary'] ? 'wf-badge--sage' : 'wf-badge--neutral' },
  ];

  protected readonly rowActions: TableAction[] = [
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  protected readonly rows = computed(() =>
    this.crm.contacts().map((c) => ({
      ...c,
      clientName: c.clientId ? (this.crm.clientById(c.clientId)?.name ?? '—') : '—',
    })),
  );

  protected readonly form = this.fb.nonNullable.group({
    clientId: [''],
    name: ['', Validators.required],
    role: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    isPrimary: [false],
  });

  protected openCreate(): void {
    this.form.reset({ isPrimary: false });
    this.modalOpen.set(true);
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.getRawValue();
    await this.crm.addContact({
      clientId: v.clientId || undefined,
      name: v.name,
      role: v.role || undefined,
      email: v.email,
      phone: v.phone || undefined,
      isPrimary: v.isPrimary,
    });
    this.saving.set(false);
    this.modalOpen.set(false);
  }

  protected async onAction(row: Record<string, unknown>, action: string): Promise<void> {
    if (action === 'delete') {
      const c = row as unknown as Contact;
      if (confirm(`Delete contact ${c.name}?`)) await this.crm.deleteContact(c.id);
    }
  }
}
