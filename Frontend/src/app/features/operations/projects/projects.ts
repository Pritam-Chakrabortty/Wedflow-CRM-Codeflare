import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CrmService } from '../../../core/services/crm.service';
import { BUSINESS_CATEGORIES } from '../../../core/navigation/nav.config';
import type { Project, ProjectStatus } from '../../../core/models/crm.models';
import { DataTableComponent, type TableAction, type TableColumn } from '../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../shared/components/modal/modal';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field';
import { AiNoteComponent } from '../../../shared/components/ai-note/ai-note';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';

const STATUSES: ProjectStatus[] = ['planning', 'in-progress', 'on-hold', 'completed'];
const MANAGERS = ['Ava Rose', 'Omar Farouk', 'Maya Chen', 'Lina Nasser', 'Karim Haddad'];

@Component({
  selector: 'wf-projects',
  imports: [ReactiveFormsModule, LucideDynamicIcon, DataTableComponent, ModalComponent, FormFieldComponent, AiNoteComponent],
  template: `
    <div class="wf-page">
      <header class="wf-page-header">
        <div>
          <h1>Projects &amp; Events</h1>
          <p class="wf-page-sub">{{ crm.projects().length }} projects · {{ activeCount() }} active</p>
        </div>
        <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
          <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New project
        </button>
      </header>

      <div class="wf-filterbar">
        <select class="wf-input wf-select" [value]="statusFilter()" (change)="statusFilter.set($any($event.target).value)">
          <option value="">All statuses</option>
          @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
        </select>
        <select class="wf-input wf-select" [value]="catFilter()" (change)="catFilter.set($any($event.target).value)">
          <option value="">All categories</option>
          @for (c of categories; track c.id) { <option [value]="c.id">{{ c.label }}</option> }
        </select>
      </div>

      <wf-ai-note [text]="aiRiskSummary()" />

      <wf-data-table
        [columns]="columns"
        [rows]="filtered()"
        [loading]="loading()"
        [pageSize]="8"
        searchable
        searchPlaceholder="Search projects, clients, managers…"
        emptyMessage="No projects found."
        [actions]="rowActions"
        (rowClick)="open($any($event))"
        (actionClick)="onAction($event.row, $event.action)"
      />

      <!-- Create modal -->
      <wf-modal [open]="modalOpen()" title="New project" (closed)="modalOpen.set(false)">
        <form [formGroup]="form" (ngSubmit)="submit()" class="wf-form-grid">
          <wf-form-field label="Project name" [control]="form.controls.name" [required]="true">
            <input class="wf-input" formControlName="name" />
          </wf-form-field>
          <wf-form-field label="Client" [control]="form.controls.clientId">
            <select class="wf-input wf-select" formControlName="clientId">
              <option value="">No linked client</option>
              @for (c of crm.clients(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Category" [control]="form.controls.category" [required]="true">
            <select class="wf-input wf-select" formControlName="category">
              @for (c of categories; track c.id) { <option [value]="c.id">{{ c.label }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Manager" [control]="form.controls.manager" [required]="true">
            <select class="wf-input wf-select" formControlName="manager">
              @for (m of managers; track m) { <option [value]="m">{{ m }}</option> }
            </select>
          </wf-form-field>
          <wf-form-field label="Start date" [control]="form.controls.startDate" [required]="true">
            <input class="wf-input" type="date" formControlName="startDate" />
          </wf-form-field>
          <wf-form-field label="End date" [control]="form.controls.endDate" [required]="true">
            <input class="wf-input" type="date" formControlName="endDate" />
          </wf-form-field>
          <wf-form-field label="Budget (AED)" [control]="form.controls.budget" [required]="true">
            <input class="wf-input" type="number" min="0" formControlName="budget" />
          </wf-form-field>
          <wf-form-field label="Status" [control]="form.controls.status" [required]="true">
            <select class="wf-input wf-select" formControlName="status">
              @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
            </select>
          </wf-form-field>
          <div modal-footer>
            <button type="button" class="wf-btn" (click)="modalOpen.set(false)">Cancel</button>
            <button type="submit" class="wf-btn wf-btn--primary" [disabled]="form.invalid || saving()">
              {{ saving() ? 'Saving…' : 'Create project' }}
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
      .wf-select { cursor: pointer; width: auto; min-width: 170px; }
    }
    .wf-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--wf-space-4); }
    @media (max-width: 640px) { .wf-form-grid { grid-template-columns: 1fr; } }
  `,
})
export class ProjectsPage {
  protected readonly crm = inject(CrmService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly statuses = STATUSES;
  protected readonly categories = BUSINESS_CATEGORIES;
  protected readonly managers = MANAGERS;

  protected readonly loading = signal(false);
  protected readonly modalOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly statusFilter = signal('');
  protected readonly catFilter = signal('');

  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Project', sortable: true },
    { key: 'clientName', label: 'Client', sortable: true },
    { key: 'categoryLabel', label: 'Category' },
    { key: 'manager', label: 'Manager', sortable: true },
    { key: 'startDate', label: 'Start', type: 'date', sortable: true },
    { key: 'endDate', label: 'End', type: 'date', sortable: true },
    { key: 'budget', label: 'Budget', type: 'currency', sortable: true },
    { key: 'progress', label: 'Progress', sortable: true },
    { key: 'status', label: 'Status', type: 'badge', badgeClass: (r) => this.statusBadge(r['status'] as string), sortable: true },
  ];

  protected readonly rowActions: TableAction[] = [
    { id: 'edit', label: 'Edit', icon: 'pencil' },
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  protected readonly filtered = computed(() => {
    const s = this.statusFilter();
    const c = this.catFilter();
    return this.crm.projects()
      .filter((p) => (!s || p.status === s) && (!c || p.category === c))
      .map((p) => ({
        ...p,
        categoryLabel: BUSINESS_CATEGORIES.find((x) => x.id === p.category)?.label ?? p.category,
        progressLabel: p.progress + '%',
      }));
  });

  protected readonly activeCount = computed(() => this.crm.projects().filter((p) => p.status !== 'completed').length);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    clientId: [''],
    category: ['luxury-planner', Validators.required],
    manager: ['Ava Rose', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    budget: [0, [Validators.required, Validators.min(0)]],
    status: ['planning' as ProjectStatus, Validators.required],
  });

  constructor() {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 500);
  }

  protected statusBadge(s: string): string {
    switch (s) {
      case 'completed': return 'wf-badge--success';
      case 'in-progress': return 'wf-badge--info';
      case 'on-hold': return 'wf-badge--warning';
      default: return 'wf-badge--neutral';
    }
  }

  protected aiRiskSummary(): string {
    const projects = this.crm.projects();
    const atRisk = projects.filter((p) => p.status === 'on-hold' || (p.progress < 20 && p.status === 'in-progress'));
    const overBudget = projects.filter((p) => p.spent > p.budget * 0.85);
    if (!atRisk.length && !overBudget.length) return 'WedFlow AI: all projects are on track. No delivery risks detected in the current portfolio.';
    const parts: string[] = [];
    if (atRisk.length) parts.push(`${atRisk.length} project${atRisk.length > 1 ? 's' : ''} at risk of delay (${atRisk.map((p) => p.name).join(', ')})`);
    if (overBudget.length) parts.push(`${overBudget.length} near/over budget (${overBudget.map((p) => p.name).join(', ')})`);
    return `WedFlow AI risk summary: ${parts.join('; ')}. Recommend a resource review and client checkpoint this week.`;
  }

  protected open(row: Record<string, unknown>): void {
    void this.router.navigate(['/projects', (row as unknown as Project).id]);
  }

  protected openCreate(): void {
    this.form.reset({ category: 'luxury-planner', manager: 'Ava Rose', budget: 0, status: 'planning' });
    this.modalOpen.set(true);
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.getRawValue();
    const client = v.clientId ? this.crm.clientById(v.clientId) : undefined;
    await this.crm.addProject({
      name: v.name,
      clientId: v.clientId || undefined,
      clientName: client?.name ?? 'Direct client',
      category: v.category as Project['category'],
      status: v.status as ProjectStatus,
      startDate: v.startDate,
      endDate: v.endDate,
      budget: v.budget,
      spent: 0,
      progress: 0,
      manager: v.manager,
      tasksTotal: 10,
      tasksDone: 0,
    });
    this.saving.set(false);
    this.modalOpen.set(false);
  }

  protected async onAction(row: Record<string, unknown>, action: string): Promise<void> {
    const p = row as unknown as Project;
    if (action === 'edit') {
      const name = prompt('Project name:', p.name);
      if (name) await this.crm.updateProject(p.id, { name });
    }
    if (action === 'delete' && confirm(`Delete project "${p.name}"?`)) {
      await this.crm.deleteProject(p.id);
    }
  }
}
