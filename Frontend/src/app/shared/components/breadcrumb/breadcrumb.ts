import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { ALL_NAV_ITEMS, BUSINESS_MODULES } from '../../../core/navigation/nav.config';

export interface Crumb {
  label: string;
  url: string;
}

/** Maps a route path to its nav label. */
const ROUTE_LABELS = new Map<string, string>();
for (const item of [...ALL_NAV_ITEMS, ...Object.values(BUSINESS_MODULES).flat()]) {
  ROUTE_LABELS.set(item.route, item.label);
}
ROUTE_LABELS.set('/', 'Dashboard');
ROUTE_LABELS.set('/dashboard', 'Dashboard');

@Component({
  selector: 'wf-breadcrumb',
  imports: [RouterLink],
  template: `
    <nav class="wf-breadcrumb" aria-label="Breadcrumb">
      @for (crumb of crumbs(); track crumb.url; let last = $last) {
        @if (!last) {
          <a [routerLink]="crumb.url">{{ crumb.label }}</a>
          <span class="wf-breadcrumb__sep" aria-hidden="true">/</span>
        } @else {
          <span class="wf-breadcrumb__current" aria-current="page">{{ crumb.label }}</span>
        }
      }
    </nav>
  `,
  styles: `
    .wf-breadcrumb {
      display: flex;
      align-items: center;
      gap: var(--wf-space-2);
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-faint);

      a {
        color: var(--wf-ink-muted);
        &:hover { color: var(--wf-sage-strong); }
      }
    }
    .wf-breadcrumb__sep { color: var(--wf-line-strong); }
    .wf-breadcrumb__current { color: var(--wf-ink); font-weight: 500; }
  `,
})
export class BreadcrumbComponent {
  private readonly router = inject(Router);

  private readonly navEnd = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly crumbs = () => {
    const url = this.navEnd().split('?')[0];
    const segments = url.split('/').filter(Boolean);
    if (segments.length === 0) return [{ label: 'Dashboard', url: '/dashboard' }];

    const crumbs: Crumb[] = [{ label: 'Dashboard', url: '/dashboard' }];
    let path = '';
    for (const seg of segments) {
      path += '/' + seg;
      const label = ROUTE_LABELS.get(path);
      if (label && label !== 'Dashboard') {
        crumbs.push({ label, url: path });
      }
    }
    return crumbs;
  };
}
