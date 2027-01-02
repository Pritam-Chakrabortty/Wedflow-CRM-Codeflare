import { Component, computed, inject, input, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { WorkspaceDataService, type Row } from '../../core/services/workspace-data.service';
import { WORKSPACE_LIST, type ModuleDef, type WorkspaceDef } from '../../core/config/workspace-meta';
import type { BusinessCategory } from '../../core/navigation/nav.config';
import { DataTableComponent, type TableAction } from '../../shared/components/data-table/data-table';
import { ModalComponent } from '../../shared/components/modal/modal';
import { RecordFormComponent } from '../../shared/components/record-form/record-form';
import { AiNoteComponent } from '../../shared/components/ai-note/ai-note';

/**
 * Generic workspace module page — renders a config-driven data table
 * with search, filters, sorting, pagination, CRUD modal and export.
 * Route data provides `category` + `modulePath` via component input binding.
 */
@Component({
  selector: 'wf-module-page',
  imports: [LucideDynamicIcon, DataTableComponent, ModalComponent, RecordFormComponent, AiNoteComponent],
  template: `
    @if (module(); as m) {
      <div class="wf-page">
        <header class="wf-page-header">
          <div>
            <h1>{{ workspace()?.label }} — {{ m.label }}</h1>
            <p class="wf-page-sub">{{ rows().length }} records · {{ workspace()?.label }} workspace</p>
          </div>
          <div class="wf-header-actions">
            <button type="button" class="wf-btn" (click)="exportCsv()">
              <svg lucideIcon="download" [size]="15" aria-hidden="true" /> Export
            </button>
            <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
              <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> Add {{ m.label.toLowerCase() }}
            </button>
          </div>
        </header>

        @if (m.filters?.length) {
          <div class="wf-filterbar">
            @for (flt of m.filters ?? []; track flt.key) {
              <select class="wf-input wf-select" [value]="filterValues()[flt.key] ?? ''" (change)="setFilter(flt.key, $any($event.target).value)">
                <option value="">All {{ flt.label.toLowerCase() }}</option>
                @for (opt of flt.options; track opt.value) {
                  <option [value]="opt.value">{{ opt.label }}</option>
                }
              </select>
            }
          </div>
        }

        <wf-ai-note [text]="aiNote()" />

        <wf-data-table
          [columns]="m.columns"
          [rows]="rows()"
          [loading]="loading()"
          [pageSize]="8"
          searchable
          [searchPlaceholder]="'Search ' + m.label.toLowerCase() + '…'"
          emptyMessage="No records yet — add your first one."
          [actions]="rowActions"
          (actionClick)="onAction($event.row, $event.action)"
        />

        <wf-modal [open]="modalOpen()" [title]="editing() ? 'Edit ' + m.label.toLowerCase() : 'New ' + m.label.toLowerCase()" (closed)="modalOpen.set(false)">
          <wf-record-form
            #rf
            [fields]="m.fields"
            [initial]="editing()"
            (submitForm)="onSubmit($event)"
          />
          <div modal-footer>
            <button type="button" class="wf-btn" (click)="modalOpen.set(false)">Cancel</button>
            <button type="button" class="wf-btn wf-btn--primary" [disabled]="!rf.valid || saving()" (click)="rf.submit()">
              {{ saving() ? 'Saving…' : (editing() ? 'Save changes' : 'Create') }}
            </button>
          </div>
        </wf-modal>
      </div>
    } @else {
      <div class="wf-page"><div class="wf-empty-state"><p>Module not found.</p></div></div>
    }
  `,
  styles: `
    .wf-filterbar {
      display: flex;
      gap: var(--wf-space-3);
      margin-bottom: var(--wf-space-4);
      flex-wrap: wrap;
      .wf-select { cursor: pointer; width: auto; min-width: 160px; }
    }
    .wf-header-actions { display: flex; gap: var(--wf-space-2); }
  `,
})
export class ModulePageComponent {
  private readonly data = inject(WorkspaceDataService);

  /** Bound from route data via withComponentInputBinding. */
  readonly category = input.required<BusinessCategory>();
  readonly modulePath = input.required<string>();

  protected readonly loading = signal(true);
  protected readonly modalOpen = signal(false);
  protected readonly editing = signal<Row | null>(null);
  protected readonly saving = signal(false);
  protected readonly filterValues = signal<Record<string, string>>({});

  protected readonly workspace = computed<WorkspaceDef | undefined>(() =>
    WORKSPACE_LIST.find((w) => w.category === this.category()),
  );

  protected readonly module = computed<ModuleDef | undefined>(() => {
    const ws = this.workspace();
    return ws ? ws.modules.find((m) => m.path === this.modulePath()) : undefined;
  });

  protected readonly rows = computed<Row[]>(() => {
    const m = this.module();
    if (!m) return [];
    const filters = this.filterValues();
    return this.data.rows(m.entity).filter((r) =>
      Object.entries(filters).every(([k, v]) => !v || String(r[k]) === v),
    );
  });

  protected readonly rowActions: TableAction[] = [
    { id: 'edit', label: 'Edit', icon: 'pencil' },
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  constructor() {
    setTimeout(() => this.loading.set(false), 400);
  }

  protected setFilter(key: string, value: string): void {
    this.filterValues.update((f) => ({ ...f, [key]: value }));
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
    const m = this.module();
    if (!m) return;
    this.saving.set(true);
    const editing = this.editing();
    if (editing?.['id']) {
      await this.data.update(m.entity, String(editing['id']), values);
    } else {
      await this.data.add(m.entity, values);
    }
    this.saving.set(false);
    this.modalOpen.set(false);
    this.editing.set(null);
  }

  protected async onAction(row: Row, action: string): Promise<void> {
    const m = this.module();
    if (!m) return;
    if (action === 'edit') this.openEdit(row);
    if (action === 'delete' && confirm('Delete this record?')) {
      await this.data.remove(m.entity, String(row['id']));
    }
  }

  protected aiNote(): string {
    const m = this.module();
    if (!m) return '';
    const count = this.rows().length;
    const attention = this.rows().filter((r) => ['pending', 'requested', 'maintenance', 'damaged', 'site-visit', 'inquiry'].includes(String(r['status'] ?? r['stage'] ?? r['outcome']))).length;
    return `WedFlow AI: ${count} ${m.label.toLowerCase()} records in this view${attention ? `, ${attention} need${attention === 1 ? 's' : ''} attention` : ''}. Keep this list tidy — it feeds your ${this.workspace()?.label ?? ''} dashboard and reports.`;
  }

  protected exportCsv(): void {
    const m = this.module();
    if (!m) return;
    const cols = m.columns.map((c) => c.key);
    const header = cols.join(',');
    const lines = this.rows().map((r) =>
      cols.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','),
    );
    const blob = new Blob([header + '\n' + lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${m.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
