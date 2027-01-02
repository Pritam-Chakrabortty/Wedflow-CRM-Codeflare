import { Component, computed, inject, input, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { WorkspaceDataService, type Row } from '../../core/services/workspace-data.service';
import { WORKSPACE_LIST, type ModuleDef, type StageDef, type WorkspaceDef } from '../../core/config/workspace-meta';
import type { BusinessCategory } from '../../core/navigation/nav.config';
import { ModalComponent } from '../../shared/components/modal/modal';
import { RecordFormComponent } from '../../shared/components/record-form/record-form';
import { AiNoteComponent } from '../../shared/components/ai-note/ai-note';

/**
 * Config-driven Kanban board for workspace modules (kind: 'board').
 * Drag cards between stages; click for detail; add/edit via record form.
 */
@Component({
  selector: 'wf-board-page',
  imports: [LucideDynamicIcon, ModalComponent, RecordFormComponent, AiNoteComponent],
  template: `
    @if (module(); as m) {
      <div class="wf-page">
        <header class="wf-page-header">
          <div>
            <h1>{{ workspace()?.label }} — {{ m.label }}</h1>
            <p class="wf-page-sub">{{ totalCount() }} items · drag cards between stages</p>
          </div>
          <button type="button" class="wf-btn wf-btn--primary" (click)="openCreate()">
            <svg lucideIcon="plus" [size]="16" aria-hidden="true" /> New {{ m.label.toLowerCase() }}
          </button>
        </header>

        <wf-ai-note [text]="aiNote()" />

        <div class="wf-kanban">
          @for (stage of m.stages ?? []; track stage.id) {
            <section class="wf-kanban__col" (dragover)="onDragOver($event)" (drop)="onDrop($event, stage.id)">
              <header class="wf-kanban__head">
                <span class="wf-kanban__dot" [style.background]="stage.color"></span>
                <h3>{{ stage.label }}</h3>
                <span class="wf-kanban__count">{{ countFor(stage.id) }}</span>
              </header>
              <div class="wf-kanban__body">
                @for (row of rowsByStage()[stage.id] ?? []; track row['id']) {
                  <article class="wf-board-card" draggable="true" (dragstart)="onDragStart($event, row)" (click)="openDetail(row)">
                    <h4>{{ cardTitle(row) }}</h4>
                    @if (cardSubtitle(row)) { <p class="wf-board-card__sub">{{ cardSubtitle(row) }}</p> }
                    <div class="wf-board-card__meta">
                      @if (cardMeta(row)) { <span>{{ cardMeta(row) }}</span> }
                      @for (key of metaKeys(); track key) {
                        @if (row[key] !== undefined && key !== 'id') {
                          <span class="wf-board-card__chip">{{ row[key] }}</span>
                        }
                      }
                    </div>
                  </article>
                } @empty {
                  <div class="wf-kanban__empty">Drop here</div>
                }
              </div>
            </section>
          }
        </div>

        <!-- Detail modal -->
        <wf-modal [open]="detailOpen()" [title]="detailTitle()" (closed)="detailOpen.set(false)">
          @if (selected(); as row) {
            <dl class="wf-kv">
              @for (col of detailColumns(); track col.key) {
                <dt>{{ col.label }}</dt>
                <dd>{{ displayValue(col.key, row[col.key]) }}</dd>
              }
            </dl>
            <div class="wf-board-detail-actions">
              <select class="wf-input wf-select" [value]="String(row['stage'] ?? '')" (change)="setStage(row, $any($event.target).value)">
                @for (s of m.stages ?? []; track s.id) { <option [value]="s.id">{{ s.label }}</option> }
              </select>
            </div>
            <div modal-footer>
              <button type="button" class="wf-btn wf-btn--danger" (click)="remove(row)">Delete</button>
              <button type="button" class="wf-btn" (click)="editFromDetail(row)">Edit</button>
              <button type="button" class="wf-btn" (click)="detailOpen.set(false)">Close</button>
            </div>
          }
        </wf-modal>

        <!-- Create / edit modal -->
        <wf-modal [open]="modalOpen()" [title]="editing() ? 'Edit record' : 'New ' + m.label.toLowerCase()" (closed)="modalOpen.set(false)">
          <wf-record-form #rf [fields]="m.fields" [initial]="editing()" (submitForm)="onSubmit($event)" />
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
    .wf-kanban {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: var(--wf-space-3);
      overflow-x: auto;
      padding-bottom: var(--wf-space-4);
      align-items: start;
    }

    .wf-kanban__col {
      background: var(--wf-ivory-deep);
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-lg);
      min-height: 180px;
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
      min-height: 140px;
    }

    .wf-kanban__empty {
      border: 1px dashed var(--wf-line-strong);
      border-radius: var(--wf-radius-md);
      padding: var(--wf-space-4);
      text-align: center;
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-faint);
    }

    .wf-board-card {
      background: var(--wf-surface);
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-md);
      padding: var(--wf-space-3);
      cursor: grab;
      transition: box-shadow 0.15s ease, transform 0.15s ease;

      &:hover { box-shadow: var(--wf-shadow-md); transform: translateY(-1px); }
      &:active { cursor: grabbing; }

      h4 { font-size: var(--wf-text-sm); margin: 0 0 2px; }
    }

    .wf-board-card__sub { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); margin: 0 0 6px; }

    .wf-board-card__meta {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-muted);
    }

    .wf-board-card__chip {
      background: var(--wf-ivory-deep);
      border-radius: 4px;
      padding: 1px 6px;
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

    .wf-board-detail-actions { margin-top: var(--wf-space-4); .wf-select { width: 100%; cursor: pointer; } }
    .wf-btn--danger { background: var(--wf-danger); color: #fff; &:hover { background: #a23b31; } }

    @media (max-width: 1200px) {
      .wf-kanban { grid-template-columns: repeat(3, minmax(220px, 1fr)); }
    }
    @media (max-width: 720px) {
      .wf-kanban { grid-template-columns: 1fr; }
    }
  `,
})
export class BoardPageComponent {
  private readonly data = inject(WorkspaceDataService);

  readonly category = input.required<BusinessCategory>();
  readonly modulePath = input.required<string>();

  protected readonly detailOpen = signal(false);
  protected readonly selected = signal<Row | null>(null);
  protected readonly modalOpen = signal(false);
  protected readonly editing = signal<Row | null>(null);
  protected readonly saving = signal(false);

  private dragId: string | null = null;
  protected readonly String = String;

  protected readonly workspace = computed<WorkspaceDef | undefined>(() =>
    WORKSPACE_LIST.find((w) => w.category === this.category()),
  );

  protected readonly module = computed<ModuleDef | undefined>(() => {
    const ws = this.workspace();
    return ws ? ws.modules.find((m) => m.path === this.modulePath()) : undefined;
  });

  protected readonly allRows = computed<Row[]>(() => {
    const m = this.module();
    return m ? this.data.rows(m.entity) : [];
  });

  protected readonly rowsByStage = computed<Record<string, Row[]>>(() => {
    const m = this.module();
    const map: Record<string, Row[]> = {};
    for (const s of m?.stages ?? []) map[s.id] = [];
    for (const r of this.allRows()) {
      const stage = String(r['stage'] ?? '');
      if (map[stage]) map[stage].push(r);
    }
    return map;
  });

  protected readonly totalCount = computed(() => this.allRows().length);

  /* ----- card rendering ----- */

  protected cardTitle(row: Row): string {
    const key = this.module()?.boardCard?.title ?? 'name';
    return String(row[key] ?? '—');
  }
  protected cardSubtitle(row: Row): string {
    const key = this.module()?.boardCard?.subtitle;
    return key ? String(row[key] ?? '') : '';
  }
  protected cardMeta(row: Row): string {
    const key = this.module()?.boardCard?.meta;
    return key ? String(row[key] ?? '') : '';
  }
  protected metaKeys(): string[] {
    // Show up to 2 extra scalar fields as chips (skip common/meta keys).
    const skip = new Set(['id', 'stage', this.module()?.boardCard?.title, this.module()?.boardCard?.subtitle, this.module()?.boardCard?.meta]);
    const first = this.allRows()[0];
    if (!first) return [];
    return Object.keys(first).filter((k) => !skip.has(k)).slice(0, 2);
  }

  /* ----- detail ----- */

  protected readonly detailTitle = computed(() => {
    const row = this.selected();
    return row ? String(row[this.module()?.boardCard?.title ?? 'name'] ?? 'Record') : 'Record';
  });

  protected detailColumns() {
    const m = this.module();
    if (!m) return [];
    // Exclude noisy fields from detail view; keep table columns minus stage.
    return m.columns.filter((c) => c.key !== 'stage');
  }

  protected displayValue(key: string, value: unknown): string {
    if (value == null || value === '') return '—';
    if (typeof value === 'number' && ['budget', 'value', 'price', 'dailyRate', 'amount', 'rate', 'estimated', 'actual', 'spent'].some((k) => key.toLowerCase().includes(k))) {
      return 'AED ' + Number(value).toLocaleString();
    }
    return String(value);
  }

  protected openDetail(row: Row): void {
    this.selected.set(row);
    this.detailOpen.set(true);
  }

  protected editFromDetail(row: Row): void {
    this.detailOpen.set(false);
    this.openEdit(row);
  }

  protected async setStage(row: Row, stage: string): Promise<void> {
    const m = this.module();
    if (!m || !row['id']) return;
    await this.data.move(m.entity, String(row['id']), stage);
    this.selected.set({ ...row, stage });
  }

  protected async remove(row: Row): Promise<void> {
    const m = this.module();
    if (!m || !row['id']) return;
    if (confirm('Delete this record?')) {
      await this.data.remove(m.entity, String(row['id']));
      this.detailOpen.set(false);
    }
  }

  /* ----- create / edit ----- */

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

  /* ----- drag & drop ----- */

  protected onDragStart(event: DragEvent, row: Row): void {
    this.dragId = String(row['id'] ?? '');
    event.dataTransfer?.setData('text/plain', this.dragId);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  }

  protected onDrop(event: DragEvent, stage: string): void {
    event.preventDefault();
    const id = this.dragId ?? event.dataTransfer?.getData('text/plain');
    this.dragId = null;
    const m = this.module();
    if (id && m) void this.data.move(m.entity, id, stage);
  }

  protected countFor(stage: string): number {
    return this.rowsByStage()[stage]?.length ?? 0;
  }

  protected aiNote(): string {
    const m = this.module();
    if (!m?.stages) return '';
    const busiest = m.stages.map((s: StageDef) => ({ s, n: this.countFor(s.id) })).sort((a, b) => b.n - a.n)[0];
    return `WedFlow AI: "${busiest.s.label}" is your busiest stage with ${busiest.n} item${busiest.n === 1 ? '' : 's'}. Items sitting in early stages longer than 7 days tend to stall — consider a pipeline review.`;
  }
}
