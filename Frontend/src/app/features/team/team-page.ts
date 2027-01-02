import { Component, computed, inject, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { WorkspaceDataService, type Row } from '../../core/services/workspace-data.service';
import { DataTableComponent, type TableAction, type TableColumn } from '../../shared/components/data-table/data-table';
import { ModalComponent } from '../../shared/components/modal/modal';
import { RecordFormComponent } from '../../shared/components/record-form/record-form';
import { AiNoteComponent } from '../../shared/components/ai-note/ai-note';
import { RouterLink } from '@angular/router';

const COLUMNS: TableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Role', type: 'badge' },
  { key: 'department', label: 'Department' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'status', label: 'Status', type: 'badge', badgeClass: (r) => (r['status'] === 'active' ? 'wf-badge--success' : 'wf-badge--warning') },
  { key: 'joined', label: 'Joined', type: 'date' },
];

const DEPARTMENTS = ['All', 'Management', 'Creative', 'Operations', 'Sales', 'Finance'];

const ROLE_MATRIX: { role: string; permissions: string[] }[] = [
  { role: 'Admin', permissions: ['Full access', 'Billing', 'Team management', 'Settings'] },
  { role: 'Manager', permissions: ['All modules', 'Approvals', 'Reports', 'Team view'] },
  { role: 'Videographer', permissions: ['Projects', 'Shoots', 'Own schedule', 'Deliveries'] },
  { role: 'Photographer', permissions: ['Shoots', 'Albums', 'QC queue', 'Client gallery'] },
  { role: 'Production Lead', permissions: ['Projects', 'Inventory', 'Logistics', 'Crew'] },
  { role: 'Rental Coordinator', permissions: ['Catalogue', 'Reservations', 'Dispatch'] },
  { role: 'Sales Executive', permissions: ['Leads', 'Bookings', 'Quotations', 'Clients'] },
  { role: 'Accountant', permissions: ['Finance', 'Invoices', 'Expenses', 'Reports'] },
];

/** Staff directory: KPIs, department filter, staff table, roles & permissions modal. */
@Component({
  selector: 'wf-team-page',
  imports: [RouterLink, LucideDynamicIcon, DataTableComponent, ModalComponent, RecordFormComponent, AiNoteComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Team</h1>
          <p class="wf-page-sub">Staff directory, departments and access control</p>
        </div>
        <div class="wf-header-actions">
          <button type="button" class="wf-btn" (click)="rolesOpen.set(true)">
            <svg lucideIcon="shield-check" [size]="15" aria-hidden="true" /> Roles &amp; permissions
          </button>
          <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
            <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> Add member
          </button>
        </div>
      </header>

      <div class="wf-team-kpis">
        <div class="wf-chip"><strong>{{ staff().length }}</strong> total members</div>
        <div class="wf-chip"><strong>{{ activeCount() }}</strong> active</div>
        <div class="wf-chip"><strong>{{ departments().length }}</strong> departments</div>
        <div class="wf-chip"><strong>{{ onLeave() }}</strong> on leave</div>
      </div>

      <div class="wf-team-links">
        <a class="wf-chip wf-chip--link" routerLink="/attendance"><svg lucideIcon="clock" [size]="13" aria-hidden="true" /> Attendance</a>
        <a class="wf-chip wf-chip--link" routerLink="/leave"><svg lucideIcon="palmtree" [size]="13" aria-hidden="true" /> Leave</a>
        <a class="wf-chip wf-chip--link" routerLink="/tasks"><svg lucideIcon="list-checks" [size]="13" aria-hidden="true" /> Tasks</a>
        <a class="wf-chip wf-chip--link" routerLink="/performance"><svg lucideIcon="trending-up" [size]="13" aria-hidden="true" /> Performance</a>
      </div>

      <div class="wf-dept-bar">
        @for (d of deptFilters; track d) {
          <button type="button" class="wf-dept" [class.wf-dept--active]="dept() === d" (click)="dept.set(d)">{{ d }}</button>
        }
      </div>

      <wf-data-table
        [columns]="columns"
        [rows]="filtered()"
        [loading]="loading()"
        [pageSize]="10"
        searchable
        searchPlaceholder="Search staff…"
        emptyMessage="No staff in this department."
        [actions]="rowActions"
        (actionClick)="onAction($event.row, $event.action)"
      />

      <wf-ai-note text="WedFlow AI: Creative team carries the heaviest Q4 workload (6 active shoots). Consider cross-training Karim on basic grip duties before the NYE rush." />

      <wf-modal [open]="modalOpen()" [title]="editing() ? 'Edit member' : 'Add team member'" (closed)="modalOpen.set(false)">
        <wf-record-form #rf [fields]="fields" [initial]="editing()" (submitForm)="onSubmit($event)" />
        <div modal-footer>
          <button type="button" class="wf-btn" (click)="modalOpen.set(false)">Cancel</button>
          <button type="button" class="wf-btn wf-btn--primary" [disabled]="!rf.valid || saving()" (click)="rf.submit()">
            {{ saving() ? 'Saving…' : (editing() ? 'Save changes' : 'Add member') }}
          </button>
        </div>
      </wf-modal>

      <wf-modal [open]="rolesOpen()" title="Roles & permissions" (closed)="rolesOpen.set(false)">
        <div class="wf-roles">
          @for (r of roleMatrix; track r.role) {
            <div class="wf-role-card">
              <h3>{{ r.role }}</h3>
              <ul>
                @for (p of r.permissions; track p) { <li>{{ p }}</li> }
              </ul>
            </div>
          }
        </div>
        <div modal-footer>
          <button type="button" class="wf-btn" (click)="rolesOpen.set(false)">Close</button>
        </div>
      </wf-modal>
    </div>
  `,
  styles: `
    .wf-team-kpis { display: flex; gap: var(--wf-space-3); flex-wrap: wrap; margin-bottom: var(--wf-space-3); }
    .wf-chip { background: var(--wf-card); border: 1px solid var(--wf-border); border-radius: var(--wf-radius-full); padding: 6px 14px; font-size: var(--wf-text-sm); color: var(--wf-ink-muted); }
    .wf-chip strong { color: var(--wf-ink); }
    .wf-chip--link { display: inline-flex; align-items: center; gap: 6px; text-decoration: none; color: var(--wf-ink); cursor: pointer; }
    .wf-team-links { display: flex; gap: var(--wf-space-3); flex-wrap: wrap; margin-bottom: var(--wf-space-4); }
    .wf-dept-bar { display: flex; gap: var(--wf-space-2); flex-wrap: wrap; margin-bottom: var(--wf-space-4); }
    .wf-dept { border: 1px solid var(--wf-border); background: var(--wf-card); color: var(--wf-ink-muted); border-radius: var(--wf-radius-full); padding: 6px 14px; font-size: var(--wf-text-sm); cursor: pointer; }
    .wf-dept--active { background: var(--wf-ink); color: var(--wf-card); border-color: var(--wf-ink); }
    .wf-roles { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: var(--wf-space-3); }
    .wf-role-card { border: 1px solid var(--wf-border); border-radius: var(--wf-radius-md); padding: var(--wf-space-4); }
    .wf-role-card h3 { font-size: var(--wf-text-sm); margin: 0 0 var(--wf-space-2); }
    .wf-role-card ul { margin: 0; padding-left: 18px; font-size: var(--wf-text-xs); color: var(--wf-ink-muted); display: grid; gap: 3px; }
  `,
})
export class TeamPageComponent {
  private readonly data = inject(WorkspaceDataService);

  protected readonly columns = COLUMNS;
  protected readonly roleMatrix = ROLE_MATRIX;
  protected readonly loading = signal(true);
  protected readonly dept = signal('All');
  protected readonly modalOpen = signal(false);
  protected readonly rolesOpen = signal(false);
  protected readonly editing = signal<Row | null>(null);
  protected readonly saving = signal(false);

  protected readonly deptFilters = DEPARTMENTS;

  protected readonly staff = computed(() => this.data.rows('staff'));
  protected readonly filtered = computed(() => {
    const d = this.dept();
    return d === 'All' ? this.staff() : this.staff().filter((s) => s['department'] === d);
  });
  protected readonly activeCount = computed(() => this.staff().filter((s) => s['status'] === 'active').length);
  protected readonly onLeave = computed(() => this.staff().filter((s) => s['status'] === 'on-leave').length);
  protected readonly departments = computed(() => [...new Set(this.staff().map((s) => String(s['department'])))]);

  protected readonly fields = [
    { key: 'name', label: 'Full name', type: 'text' as const, required: true },
    { key: 'email', label: 'Email', type: 'text' as const, required: true },
    { key: 'role', label: 'Role', type: 'select' as const, required: true, options: ['Admin', 'Manager', 'Videographer', 'Photographer', 'Production Lead', 'Rental Coordinator', 'Sales Executive', 'Accountant', 'Designer'].map((v) => ({ value: v, label: v })) },
    { key: 'department', label: 'Department', type: 'select' as const, required: true, options: ['Management', 'Creative', 'Operations', 'Sales', 'Finance'].map((v) => ({ value: v, label: v })) },
    { key: 'phone', label: 'Phone', type: 'text' as const },
    { key: 'status', label: 'Status', type: 'select' as const, options: [{ value: 'active', label: 'Active' }, { value: 'on-leave', label: 'On leave' }, { value: 'inactive', label: 'Inactive' }] },
    { key: 'joined', label: 'Join date', type: 'date' as const },
  ];

  protected readonly rowActions: TableAction[] = [
    { id: 'edit', label: 'Edit', icon: 'pencil' },
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  constructor() {
    setTimeout(() => this.loading.set(false), 400);
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.modalOpen.set(true);
  }

  protected openEdit(row: Row): void {
    this.editing.set(row);
    this.modalOpen.set(true);
  }

  protected async onSubmit(values: Row): Promise<void> {
    this.saving.set(true);
    const editing = this.editing();
    if (editing?.['id']) {
      await this.data.update('staff', String(editing['id']), values);
    } else {
      await this.data.add('staff', values);
    }
    this.saving.set(false);
    this.modalOpen.set(false);
    this.editing.set(null);
  }

  protected async onAction(row: Row, action: string): Promise<void> {
    if (action === 'edit') this.openEdit(row);
    if (action === 'delete' && confirm('Remove this team member?')) {
      await this.data.remove('staff', String(row['id']));
    }
  }
}
