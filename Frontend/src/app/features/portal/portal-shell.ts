import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PORTALS, type PortalType } from '../../core/config/portal-meta';

/**
 * External portal shell — standalone layout (no admin sidebar).
 * Header with portal identity, section nav and a demo persona switcher.
 */
@Component({
  selector: 'wf-portal-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (def(); as p) {
      <div class="wf-portal">
        <header class="wf-portal-head">
          <a routerLink="/portal/{{ p.type }}/overview" class="wf-portal-brand">
            <span class="wf-portal-mark">W</span>
            <span>
              <strong>WedFlow</strong>
              <small>{{ p.label }}</small>
            </span>
          </a>

          <nav class="wf-portal-nav" aria-label="Portal navigation">
            @for (page of p.pages; track page.path) {
              <a
                [routerLink]="['/portal', p.type, page.path]"
                routerLinkActive="wf-portal-nav--active"
                [routerLinkActiveOptions]="{ exact: true }"
              >{{ page.label }}</a>
            }
          </nav>

          <div class="wf-portal-user">
            <div class="wf-portal-persona">
              <span class="wf-portal-avatar">{{ initials }}</span>
              <span class="wf-portal-persona-text">
                <strong>{{ p.persona }}</strong>
                <small>{{ p.personaRole }}</small>
              </span>
            </div>
            <label class="wf-portal-demo">
              <span>Demo as</span>
              <select class="wf-input wf-select" [value]="p.type" (change)="switchPortal($any($event.target).value)">
                @for (pt of portalTypes; track pt) {
                  <option [value]="pt">{{ portalLabel(pt) }}</option>
                }
              </select>
            </label>
          </div>
        </header>

        <main class="wf-portal-main">
          <router-outlet />
        </main>

        <footer class="wf-portal-foot">
          <span>WedFlow External Portal · mock data — connect your account to see real records</span>
        </footer>
      </div>
    }
  `,
  styles: `
    .wf-portal { min-height: 100vh; display: flex; flex-direction: column; background: var(--wf-bg); }
    .wf-portal-head {
      display: flex; align-items: center; gap: var(--wf-space-6);
      padding: var(--wf-space-3) var(--wf-space-6);
      background: var(--wf-card); border-bottom: 1px solid var(--wf-border);
      position: sticky; top: 0; z-index: 10; flex-wrap: wrap;
    }
    .wf-portal-brand { display: flex; align-items: center; gap: var(--wf-space-3); text-decoration: none; color: var(--wf-ink); }
    .wf-portal-mark {
      width: 38px; height: 38px; border-radius: var(--wf-radius-md);
      background: var(--wf-ink); color: var(--wf-champagne, #c9a86a);
      display: inline-flex; align-items: center; justify-content: center;
      font-family: var(--wf-font-display); font-weight: 700; font-size: var(--wf-text-lg);
    }
    .wf-portal-brand strong { display: block; font-size: var(--wf-text-md); }
    .wf-portal-brand small { font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-portal-nav { display: flex; gap: 2px; flex-wrap: wrap; flex: 1; }
    .wf-portal-nav a {
      padding: 8px 12px; border-radius: var(--wf-radius-md);
      font-size: var(--wf-text-sm); font-weight: 500; color: var(--wf-ink-muted);
      text-decoration: none; transition: all .12s;
    }
    .wf-portal-nav a:hover { background: var(--wf-bg); color: var(--wf-ink); }
    .wf-portal-nav--active { background: var(--wf-sage-tint) !important; color: var(--wf-sage-strong) !important; font-weight: 600; }
    .wf-portal-user { display: flex; align-items: center; gap: var(--wf-space-4); }
    .wf-portal-persona { display: flex; align-items: center; gap: var(--wf-space-2); }
    .wf-portal-avatar {
      width: 36px; height: 36px; border-radius: 50%;
      background: var(--wf-sage); color: #fff;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: var(--wf-text-xs); font-weight: 700;
    }
    .wf-portal-persona-text strong { display: block; font-size: var(--wf-text-sm); }
    .wf-portal-persona-text small { font-size: 10px; color: var(--wf-ink-faint); }
    .wf-portal-demo { display: flex; align-items: center; gap: 8px; font-size: var(--wf-text-xs); color: var(--wf-ink-faint); }
    .wf-portal-demo .wf-select { width: auto; padding: 6px 10px; font-size: var(--wf-text-xs); }
    .wf-portal-main { flex: 1; padding: var(--wf-space-6); max-width: 1200px; width: 100%; margin: 0 auto; }
    .wf-portal-foot { padding: var(--wf-space-4) var(--wf-space-6); text-align: center; font-size: var(--wf-text-xs); color: var(--wf-ink-faint); border-top: 1px solid var(--wf-border); }
    @media (max-width: 860px) {
      .wf-portal-head { gap: var(--wf-space-3); }
      .wf-portal-nav { order: 3; width: 100%; overflow-x: auto; }
      .wf-portal-persona-text, .wf-portal-demo span { display: none; }
    }
  `,
})
export class PortalShellComponent {
  private readonly router = inject(Router);

  /** Bound from route data via withComponentInputBinding. */
  readonly portal = input.required<PortalType>();

  protected readonly portalTypes = Object.keys(PORTALS) as PortalType[];
  protected readonly def = computed(() => PORTALS[this.portal()]);

  protected get initials(): string {
    return PORTALS[this.portal()].persona.split(' ').map((w) => w[0]).slice(0, 2).join('');
  }

  protected portalLabel(t: PortalType): string {
    return PORTALS[t].label;
  }

  protected switchPortal(t: PortalType): void {
    this.router.navigate(['/portal', t, 'overview']);
  }
}
