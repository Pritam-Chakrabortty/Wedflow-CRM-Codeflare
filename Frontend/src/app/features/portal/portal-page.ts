import { Component, computed, inject, input, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { WorkspaceDataService, type Row } from '../../core/services/workspace-data.service';
import { PORTALS, type PortalPageDef, type PortalType } from '../../core/config/portal-meta';
import { DataTableComponent, type TableAction } from '../../shared/components/data-table/data-table';

/**
 * Generic external-portal page — read-only views scoped to the portal
 * persona's own records. Supports table, timeline-updates, gallery grid
 * and profile card layouts, plus approve/reject actions where configured.
 */
@Component({
  selector: 'wf-portal-page',
  imports: [LucideDynamicIcon, DataTableComponent],
  template: `
    @if (page(); as pg) {
      <div class="wf-portal-page">
        <header class="wf-portal-page-head">
          <div>
            <h1>{{ pg.title }}</h1>
            <p>{{ pg.subtitle }}</p>
          </div>
          @if (pg.approvals) {
            <span class="wf-portal-hint"><svg lucideIcon="shield-check" [size]="13" aria-hidden="true" /> Actions update your records only</span>
          }
        </header>

        @switch (pg.kind ?? 'table') {
          @case ('updates') {
            <div class="wf-updates">
              @for (u of rows(); track u['id']) {
                <article class="wf-update">
                  <span class="wf-update-icon"><svg [lucideIcon]="u['type'] === 'action' ? 'bell' : 'info'" [size]="16" aria-hidden="true" /></span>
                  <div>
                    <header><strong>{{ u['title'] }}</strong><time>{{ u['date'] }}</time></header>
                    <p>{{ u['body'] }}</p>
                  </div>
                </article>
              } @empty {
                <div class="wf-portal-empty">No updates yet — check back soon.</div>
              }
            </div>
          }

          @case ('gallery') {
            <div class="wf-gallery">
              @for (g of rows(); track g['id']) {
                <article class="wf-gal-card">
                  <div class="wf-gal-cover" [style.background]="String(g['cover'])">
                    <span class="wf-gal-count">{{ g['photos'] }} photos</span>
                  </div>
                  <div class="wf-gal-body">
                    <strong>{{ g['title'] }}</strong>
                    <small>{{ g['project'] }} · {{ g['deliveredAt'] }}</small>
                    <div class="wf-gal-foot">
                      <span class="wf-badge" [class]="'wf-badge ' + galBadge(g)">{{ g['status'] }}</span>
                      <button type="button" class="wf-btn wf-btn--primary wf-gal-open" (click)="openGallery(g)">
                        <svg lucideIcon="eye" [size]="13" aria-hidden="true" /> Open
                      </button>
                    </div>
                  </div>
                </article>
              } @empty {
                <div class="wf-portal-empty">No galleries yet.</div>
              }
            </div>
          }

          @case ('profile') {
            @for (p of rows(); track p['id']) {
              <div class="wf-profile">
                <div class="wf-profile-hero" [style.background]="'linear-gradient(135deg,' + portalAccent() + '22, ' + portalAccent() + '44)'">
                  <span class="wf-profile-avatar">{{ initials(p['name']) }}</span>
                </div>
                <div class="wf-profile-body">
                  <h2>{{ p['name'] }}</h2>
                  <p class="wf-profile-role">{{ p['role'] }}</p>
                  <div class="wf-profile-grid">
                    <div><span>Email</span><strong>{{ p['email'] }}</strong></div>
                    <div><span>Phone</span><strong>{{ p['phone'] }}</strong></div>
                    <div><span>Rating</span><strong>{{ p['rating'] }} ★</strong></div>
                    <div><span>Projects</span><strong>{{ p['projects'] }}</strong></div>
                  </div>
                  <div class="wf-profile-skills">
                    <span class="wf-profile-skills-label">Skills</span>
                    <p>{{ p['skills'] }}</p>
                  </div>
                  <div class="wf-profile-actions">
                    <button type="button" class="wf-btn wf-btn--primary" (click)="editProfile()"><svg lucideIcon="pencil" [size]="14" aria-hidden="true" /> Edit profile</button>
                    <button type="button" class="wf-btn" (click)="toggleAvailability()"><svg lucideIcon="calendar" [size]="14" aria-hidden="true" /> Manage availability</button>
                  </div>
                </div>
              </div>
            }
          }

          @default {
            <wf-data-table
              [columns]="pg.columns ?? []"
              [rows]="rows()"
              [loading]="loading()"
              [pageSize]="10"
              searchable
              [searchPlaceholder]="'Search ' + pg.label.toLowerCase() + '…'"
              emptyMessage="Nothing here yet."
              [actions]="pg.approvals || pg.path === 'deliveries' || pg.path === 'requests' ? rowActions(pg) : []"
              (actionClick)="onAction($event.row, $event.action, pg)"
            />
          }
        }
      </div>
    }
  `,
  styles: `
    .wf-portal-page-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: var(--wf-space-5); gap: var(--wf-space-4); flex-wrap: wrap; }
    .wf-portal-page-head h1 { font-family: var(--wf-font-display); font-size: var(--wf-text-2xl); margin: 0; }
    .wf-portal-page-head p { margin: 4px 0 0; color: var(--wf-ink-muted); font-size: var(--wf-text-sm); }
    .wf-portal-hint { display: inline-flex; align-items: center; gap: 6px; font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-portal-empty { padding: var(--wf-space-8); text-align: center; color: var(--wf-ink-faint); background: var(--wf-card); border: 1px dashed var(--wf-border); border-radius: var(--wf-radius-lg); }
    .wf-updates { display: grid; gap: var(--wf-space-3); }
    .wf-update { display: flex; gap: var(--wf-space-3); background: var(--wf-card); border: 1px solid var(--wf-border); border-radius: var(--wf-radius-lg); padding: var(--wf-space-4) var(--wf-space-5); }
    .wf-update-icon { flex-shrink: 0; width: 36px; height: 36px; border-radius: var(--wf-radius-md); background: var(--wf-sage-tint); color: var(--wf-sage-strong); display: inline-flex; align-items: center; justify-content: center; }
    .wf-update header { display: flex; justify-content: space-between; gap: var(--wf-space-3); }
    .wf-update header strong { font-size: var(--wf-text-sm); }
    .wf-update header time { font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-update p { margin: 4px 0 0; font-size: var(--wf-text-sm); color: var(--wf-ink-muted); }
    .wf-gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: var(--wf-space-4); }
    .wf-gal-card { background: var(--wf-card); border: 1px solid var(--wf-border); border-radius: var(--wf-radius-lg); overflow: hidden; }
    .wf-gal-cover { height: 140px; display: flex; align-items: flex-end; padding: var(--wf-space-3); }
    .wf-gal-count { background: rgba(0,0,0,.45); color: #fff; font-size: var(--wf-text-xs); font-weight: 600; padding: 3px 10px; border-radius: var(--wf-radius-full); }
    .wf-gal-body { padding: var(--wf-space-4); display: grid; gap: 4px; }
    .wf-gal-body small { color: var(--wf-ink-faint); }
    .wf-gal-foot { display: flex; justify-content: space-between; align-items: center; margin-top: var(--wf-space-2); }
    .wf-gal-open { padding: 6px 12px; font-size: var(--wf-text-xs); }
    .wf-profile { background: var(--wf-card); border: 1px solid var(--wf-border); border-radius: var(--wf-radius-lg); overflow: hidden; max-width: 720px; }
    .wf-profile-hero { height: 120px; }
    .wf-profile-avatar { margin-left: var(--wf-space-6); margin-top: -34px; width: 72px; height: 72px; border-radius: 50%; background: var(--wf-ink); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: var(--wf-text-xl); font-weight: 700; border: 4px solid var(--wf-card); position: relative; }
    .wf-profile-body { padding: var(--wf-space-5); }
    .wf-profile-body h2 { margin: 0; font-family: var(--wf-font-display); }
    .wf-profile-role { margin: 2px 0 var(--wf-space-4); color: var(--wf-ink-muted); font-size: var(--wf-text-sm); }
    .wf-profile-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: var(--wf-space-3); margin-bottom: var(--wf-space-4); }
    .wf-profile-grid span { display: block; font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-profile-grid strong { font-size: var(--wf-text-sm); }
    .wf-profile-skills { margin-bottom: var(--wf-space-4); }
    .wf-profile-skills-label { font-size: var(--wf-text-xs); font-weight: 700; text-transform: uppercase; color: var(--wf-ink-faint); }
    .wf-profile-skills p { margin: 4px 0 0; font-size: var(--wf-text-sm); }
    .wf-profile-actions { display: flex; gap: var(--wf-space-2); }
  `,
})
export class PortalPageComponent {
  private readonly data = inject(WorkspaceDataService);

  /** Bound from route data. */
  readonly portal = input.required<PortalType>();
  readonly pagePath = input.required<string>();

  protected readonly loading = signal(true);

  protected readonly page = computed<PortalPageDef | undefined>(() =>
    PORTALS[this.portal()].pages.find((p) => p.path === this.pagePath()),
  );

  protected readonly portalAccent = computed(() => PORTALS[this.portal()].accent);
  protected readonly String = String;

  protected readonly rows = computed<Row[]>(() => {
    const pg = this.page();
    return pg?.entity ? this.data.rows(pg.entity) : [];
  });

  constructor() {
    setTimeout(() => this.loading.set(false), 350);
  }

  protected rowActions(pg: PortalPageDef): TableAction[] {
    if (pg.path === 'deliveries') {
      return [{ id: 'download', label: 'Download', icon: 'download' }];
    }
    return [
      { id: 'approve', label: 'Approve', icon: 'check' },
      { id: 'decline', label: 'Decline', icon: 'x', danger: true },
    ];
  }

  protected galBadge(g: Row): string {
    return String(g['status']) === 'delivered' ? 'wf-badge--success' : 'wf-badge--warning';
  }

  protected initials(name: unknown): string {
    return String(name).split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  }

  protected openGallery(_g: Row): void {
    alert('Gallery viewer is simulated — connect media storage to open the real gallery.');
  }

  protected editProfile(): void {
    alert('Profile editing is simulated in this demo portal.');
  }

  protected toggleAvailability(): void {
    alert('Availability calendar is simulated in this demo portal.');
  }

  protected async onAction(row: Row, action: string, pg: PortalPageDef): Promise<void> {
    if (!pg.entity) return;
    if (action === 'download') {
      alert(`Downloading "${row['name']}" — simulated.`);
      return;
    }
    if (action === 'approve' || action === 'decline') {
      const isRequest = pg.entity === 'freelancer-requests';
      const status = action === 'approve'
        ? (isRequest ? 'accepted' : 'approved')
        : (isRequest ? 'declined' : 'rejected');
      await this.data.update(pg.entity, String(row['id']), { ...row, status });
      return;
    }
  }
}
