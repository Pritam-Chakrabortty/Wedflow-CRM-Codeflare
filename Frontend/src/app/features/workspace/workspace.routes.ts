import { Routes } from '@angular/router';
import { WORKSPACE_LIST } from '../../core/config/workspace-meta';
import { businessGuard, featureGuard } from '../../core/guards/auth.guards';
import { GEAR_SUPPORTED_BUSINESSES } from '../../core/models/company-config.models';
import { PlaceholderPage } from '../../shared/components/placeholder-page/placeholder-page';

/**
 * Generates routes for all six business workspaces:
 * - /{prefix}                    → workspace dashboard (businessGuard)
 * - /{prefix}/gear-management    → Gear Management (businessGuard + featureGuard)
 * - /{prefix}/feature/:featureId → dynamic business feature (businessGuard + featureGuard)
 * - /{prefix}/{module}           → table page or kanban board
 */
export const workspaceRoutes: Routes = WORKSPACE_LIST.flatMap((ws) => [
  {
    path: ws.routePrefix,
    canActivate: [businessGuard],
    loadComponent: () =>
      import('./workspace-dashboard').then((m) => m.WorkspaceDashboardComponent),
    data: { category: ws.category, business: ws.category },
  },
  ...(GEAR_SUPPORTED_BUSINESSES.includes(ws.category)
    ? [
        {
          path: `${ws.routePrefix}/gear-management`,
          canActivate: [businessGuard, featureGuard],
          loadComponent: () =>
            import('../gear/gear-management').then((m) => m.GearManagementPage),
          data: { category: ws.category, business: ws.category, feature: 'gear-management' },
        },
      ]
    : []),
  {
    path: `${ws.routePrefix}/feature/:featureId`,
    canActivate: [businessGuard, featureGuard],
    component: PlaceholderPage,
    data: { category: ws.category, business: ws.category, section: ws.label },
  },
  ...ws.modules.map((m) => ({
    path: `${ws.routePrefix}/${m.path}`,
    canActivate: [businessGuard],
    loadComponent: () =>
      m.kind === 'board'
        ? import('./board-page').then((mod) => mod.BoardPageComponent)
        : import('./module-page').then((mod) => mod.ModulePageComponent),
    data: { category: ws.category, business: ws.category, modulePath: m.path },
  })),
]);
