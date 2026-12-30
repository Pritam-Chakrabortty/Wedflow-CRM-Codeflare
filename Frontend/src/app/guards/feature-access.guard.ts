import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import {
  BusinessFeatureKey,
  CommonFeatureKey,
  WorkspaceConfigService,
} from '../services/workspace-config.service';

export interface FeatureRouteData {
  commonFeature?: CommonFeatureKey;
  businessFeature?: BusinessFeatureKey;
  featureLabel?: string;
}

export const featureAccessGuard: CanActivateFn = (route) => {
  const cfg = inject(WorkspaceConfigService);
  const router = inject(Router);
  const data = route.data as FeatureRouteData | undefined;

  if (!cfg.hasAnyBusinessEnabled()) {
    return router.createUrlTree(['/feature-disabled'], {
      queryParams: {
        reason: 'no-business',
        feature: data?.featureLabel ?? 'Workspace',
      },
    });
  }

  if (data?.commonFeature && !cfg.isCommonEnabled(data.commonFeature)) {
    return router.createUrlTree(['/feature-disabled'], {
      queryParams: {
        reason: 'common-disabled',
        feature: data.featureLabel ?? data.commonFeature,
      },
    });
  }

  if (data?.businessFeature && !cfg.isBusinessFeatureEnabled(data.businessFeature)) {
    return router.createUrlTree(['/feature-disabled'], {
      queryParams: {
        reason: 'business-feature-disabled',
        feature: data.featureLabel ?? data.businessFeature,
      },
    });
  }

  return true;
};
