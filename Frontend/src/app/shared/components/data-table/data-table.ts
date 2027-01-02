import { booleanAttribute, Component, computed, effect, input, output, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';

export interface TableColumn {
  key: string;
  label: string;
  type?: 'text' | 'badge' | 'date' | 'currency' | 'number';
  /** For badge columns: map raw value → badge modifier class. */
  badgeClass?: (row: Record<string, unknown>) => string;
  sortable?: boolean;
  width?: string;
}

export interface TableAction {
  id: string;
  label: string;
  icon?: string;
  danger?: boolean;
  visible?: (row: Record<string, unknown>) => boolean;
}

type Row = Record<string, unknown>;

/**
 * Reusable data table: client-side search, sorting, pagination,
 * badge/date/currency cell types, row actions, loading & empty states.
 */
@Component({
  selector: 'wf-data-table',
  imports: [LucideDynamicIcon, DatePipe],
  template: `
    @if (searchable()) {
      <div class="wf-dt__search">
        <svg lucideIcon="search" [size]="15" aria-hidden="true" />
        <input
          type="search"
          class="wf-input"
          [placeholder]="searchPlaceholder()"
          [value]="query()"
          (input)="query.set($any($event.target).value)"
          aria-label="Search table"
        />
      </div>
    }

    <div class="wf-dt" [class.wf-dt--loading]="loading()">
      <table>
        <thead>
          <tr>
            @for (col of columns(); track col.key) {
              <th [style.width]="col.width" [class.wf-dt__sortable]="col.sortable !== false">
                @if (col.sortable !== false) {
                  <button type="button" class="wf-dt__sort" (click)="toggleSort(col.key)">
                    {{ col.label }}
                    <span class="wf-dt__sort-icon" aria-hidden="true">
                      @if (sortKey() === col.key) {
                        {{ sortDir() === 'asc' ? '↑' : '↓' }}
                      } @else {
                        ↕
                      }
                    </span>
                  </button>
                } @else {
                  {{ col.label }}
                }
              </th>
            }
            @if (actions().length > 0) {
              <th class="wf-dt__actions-col"><span class="sr-only">Actions</span></th>
            }
          </tr>
        </thead>
        <tbody>
          @if (loading()) {
            @for (i of skeletonRows(); track i) {
              <tr>
                @for (col of columns(); track col.key) {
                  <td><div class="wf-dt__skeleton"></div></td>
                }
                @if (actions().length > 0) { <td></td> }
              </tr>
            }
          } @else {
            @for (row of pagedRows(); track trackBy()(row, $index)) {
              <tr (click)="rowClick.emit(row)" class="wf-dt__row" tabindex="0" (keydown.enter)="rowClick.emit(row)">
                @for (col of columns(); track col.key) {
                  <td>
                    @switch (col.type) {
                      @case ('badge') {
                        <span class="wf-badge" [class]="'wf-badge ' + badgeClass(col, row)">
                          {{ cellText(col, row) }}
                        </span>
                      }
                      @case ('date') {
                        {{ cellText(col, row) | date: 'mediumDate' }}
                      }
                      @case ('currency') {
                        {{ currency(cellText(col, row)) }}
                      }
                      @case ('number') {
                        {{ cellText(col, row) }}
                      }
                      @default {
                        {{ cellText(col, row) }}
                      }
                    }
                  </td>
                }
                @if (actions().length > 0) {
                  <td class="wf-dt__actions-col">
                    <div class="wf-dt__actions">
                      @for (action of actions(); track action.id) {
                        @if (!action.visible || action.visible(row)) {
                          <button
                            type="button"
                            class="wf-dt__action"
                            [class.wf-dt__action--danger]="action.danger"
                            [title]="action.label"
                            [attr.aria-label]="action.label"
                            (click)="actionClick.emit({ row, action: action.id }); $event.stopPropagation()"
                          >
                            @if (action.icon) {
                              <svg lucideIcon="{{ action.icon }}" [size]="15" aria-hidden="true" />
                            } @else {
                              {{ action.label }}
                            }
                          </button>
                        }
                      }
                    </div>
                  </td>
                }
              </tr>
            } @empty {
              <tr>
                <td [attr.colspan]="columns().length + (actions().length > 0 ? 1 : 0)">
                  <div class="wf-empty-state" style="padding: var(--wf-space-8)">
                    <p>{{ emptyMessage() }}</p>
                  </div>
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
    </div>

    @if (!loading() && totalPages() > 1) {
      <div class="wf-dt__footer">
        <span class="wf-dt__count">
          {{ (page() - 1) * pageSize() + 1 }}–{{ Math.min(page() * pageSize(), filteredRows().length) }}
          of {{ filteredRows().length }}
        </span>
        <div class="wf-dt__pager">
          <button type="button" class="wf-btn" [disabled]="page() <= 1" (click)="page.set(page() - 1)">Prev</button>
          @for (p of pageNumbers(); track p) {
            <button
              type="button"
              class="wf-dt__page"
              [class.wf-dt__page--active]="p === page()"
              (click)="page.set(p)"
            >
              {{ p }}
            </button>
          }
          <button type="button" class="wf-btn" [disabled]="page() >= totalPages()" (click)="page.set(page() + 1)">Next</button>
        </div>
      </div>
    }
  `,
  styles: `
    .wf-dt__search {
      position: relative;
      max-width: 320px;
      margin-bottom: var(--wf-space-4);

      svg {
        position: absolute;
        left: 12px;
        top: 50%;
        transform: translateY(-50%);
        color: var(--wf-ink-faint);
      }
      .wf-input { padding-left: 36px; }
    }

    .wf-dt {
      background: var(--wf-surface);
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-lg);
      overflow: hidden;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--wf-text-sm);
    }

    th {
      text-align: left;
      padding: var(--wf-space-3) var(--wf-space-4);
      font-size: var(--wf-text-xs);
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--wf-ink-muted);
      background: var(--wf-surface-raised);
      border-bottom: 1px solid var(--wf-line);
      white-space: nowrap;
    }

    td {
      padding: var(--wf-space-3) var(--wf-space-4);
      border-bottom: 1px solid var(--wf-line);
      color: var(--wf-ink);
      vertical-align: middle;
    }

    tbody tr:last-child td { border-bottom: none; }

    .wf-dt__row {
      cursor: pointer;
      transition: background 0.1s ease;

      &:hover { background: var(--wf-ivory); }
      &:focus-visible { outline: 2px solid var(--wf-sage); outline-offset: -2px; }
    }

    .wf-dt__sortable { padding: 0; }

    .wf-dt__sort {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      width: 100%;
      padding: var(--wf-space-3) var(--wf-space-4);
      border: none;
      background: transparent;
      font: inherit;
      color: inherit;
      cursor: pointer;
      text-align: left;

      &:hover { color: var(--wf-ink); }
    }

    .wf-dt__sort-icon { font-size: 0.625rem; color: var(--wf-ink-faint); }

    .wf-dt__actions-col { width: 1%; white-space: nowrap; text-align: right; }

    .wf-dt__actions {
      display: inline-flex;
      gap: 4px;
      justify-content: flex-end;
    }

    .wf-dt__action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 30px;
      height: 30px;
      padding: 0 8px;
      border: 1px solid var(--wf-line);
      border-radius: var(--wf-radius-sm);
      background: var(--wf-surface);
      color: var(--wf-ink-muted);
      font-size: var(--wf-text-xs);
      cursor: pointer;
      transition: all 0.12s ease;

      &:hover {
        background: var(--wf-ivory-deep);
        color: var(--wf-ink);
        border-color: var(--wf-line-strong);
      }

      &--danger:hover {
        background: var(--wf-danger-soft);
        color: var(--wf-danger);
        border-color: #eccfc9;
      }
    }

    .wf-dt__skeleton {
      height: 14px;
      border-radius: 6px;
      background: linear-gradient(90deg, var(--wf-ivory-deep) 25%, var(--wf-line) 50%, var(--wf-ivory-deep) 75%);
      background-size: 200% 100%;
      animation: wf-dt-shimmer 1.3s infinite;
      min-width: 80px;
    }

    @keyframes wf-dt-shimmer { to { background-position: -200% 0; } }

    .wf-dt__footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--wf-space-3) var(--wf-space-4);
      border-top: 1px solid var(--wf-line);
      background: var(--wf-surface-raised);
    }

    .wf-dt__count { font-size: var(--wf-text-xs); color: var(--wf-ink-muted); }

    .wf-dt__pager { display: flex; align-items: center; gap: var(--wf-space-1); }

    .wf-dt__page {
      min-width: 30px;
      height: 30px;
      padding: 0 8px;
      border: 1px solid transparent;
      border-radius: var(--wf-radius-sm);
      background: transparent;
      color: var(--wf-ink-muted);
      font-size: var(--wf-text-xs);
      font-weight: 600;
      cursor: pointer;

      &:hover { background: var(--wf-ivory-deep); color: var(--wf-ink); }

      &--active {
        background: var(--wf-charcoal);
        color: #fff;
      }
    }

    .wf-btn[disabled] { opacity: 0.5; cursor: not-allowed; }

    @media (max-width: 760px) {
      .wf-dt { overflow-x: auto; }
      table { min-width: 640px; }
    }
  `,
})
export class DataTableComponent {
  readonly columns = input.required<TableColumn[]>();
  readonly rows = input.required<readonly unknown[]>();
  readonly loading = input(false);
  readonly pageSize = input(10);
  readonly emptyMessage = input('No records found.');
  readonly searchable = input(false, { transform: booleanAttribute });
  readonly searchPlaceholder = input('Search…');
  readonly actions = input<TableAction[]>([]);
  readonly trackBy = input<(row: Row, index: number) => unknown>((row) => row['id']);

  readonly rowClick = output<Row>();
  readonly actionClick = output<{ row: Row; action: string }>();

  protected readonly Math = Math;
  protected readonly query = signal('');
  protected readonly sortKey = signal<string | null>(null);
  protected readonly sortDir = signal<'asc' | 'desc'>('asc');
  protected readonly page = signal(1);

  constructor() {
    // Reset to page 1 whenever the underlying rows change.
    effect(() => {
      this.rows();
      this.query();
      this.page.set(1);
    });
  }

  protected readonly skeletonRows = computed(() => Array(this.pageSize()).fill(0).map((_, i) => i));

  protected readonly filteredRows = computed<Row[]>(() => {
    const q = this.query().trim().toLowerCase();
    let rows = [...(this.rows() as Row[])];
    if (q) {
      rows = rows.filter((r) =>
        this.columns().some((c) => String(r[c.key] ?? '').toLowerCase().includes(q)),
      );
    }
    const key = this.sortKey();
    if (key) {
      const dir = this.sortDir() === 'asc' ? 1 : -1;
      rows = [...rows].sort((a, b) => {
        const av = a[key];
        const bv = b[key];
        if (av == null && bv == null) return 0;
        if (av == null) return 1;
        if (bv == null) return -1;
        if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
        return String(av).localeCompare(String(bv)) * dir;
      });
    }
    return rows;
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredRows().length / this.pageSize())),
  );

  protected readonly pageNumbers = computed<number[]>(() => {
    const total = this.totalPages();
    const current = this.page();
    const pages: number[] = [];
    const start = Math.max(1, Math.min(current - 2, total - 4));
    for (let i = start; i <= Math.min(total, start + 4); i++) pages.push(i);
    return pages;
  });

  protected readonly pagedRows = computed<Row[]>(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredRows().slice(start, start + this.pageSize());
  });

  protected toggleSort(key: string): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
  }

  protected cellText(col: TableColumn, row: Row): string {
    const v = row[col.key];
    return v == null ? '—' : String(v);
  }

  protected badgeClass(col: TableColumn, row: Row): string {
    return col.badgeClass?.(row) ?? 'wf-badge--neutral';
  }

  protected currency(value: string): string {
    const n = Number(value);
    return isNaN(n) ? value : 'AED ' + n.toLocaleString();
  }
}
