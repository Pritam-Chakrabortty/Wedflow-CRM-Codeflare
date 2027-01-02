import { Routes } from '@angular/router';
import { PortalShellComponent } from './portal-shell';
import { PortalPageComponent } from './portal-page';
import { PORTALS, type PortalType } from '../../core/config/portal-meta';

function portalChildren(type: PortalType): Routes {
  return PORTALS[type].pages.map((p) => ({
    path: p.path,
    component: PortalPageComponent,
    data: { portal: type, pagePath: p.path },
  }));
}

/**
 * External portals — no appGuard; these are client/freelancer/vendor
 * facing surfaces, separate from the internal admin shell.
 */
export const portalRoutes: Routes = (
  ['client', 'freelancer', 'vendor'] as PortalType[]
).map((type) => ({
  path: `portal/${type}`,
  component: PortalShellComponent,
  data: { portal: type },
  children: [
    { path: '', pathMatch: 'full', redirectTo: PORTALS[type].pages[0].path },
    ...portalChildren(type),
    { path: '**', redirectTo: PORTALS[type].pages[0].path },
  ],
}));
