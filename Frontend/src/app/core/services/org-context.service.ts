import { Injectable, computed, signal } from '@angular/core';
import type { BusinessCategory } from '../navigation/nav.config';
import { BUSINESS_CATEGORIES } from '../navigation/nav.config';
import { MOCK_ORGANIZATIONS, type OrganizationConfig } from '../config/mock-organizations';
import {
  BUSINESS_FEATURES_MAP,
  COMMON_FEATURES,
  type CompanyConfiguration,
} from '../models/company-config.models';

const ACTIVE_COMPANY_KEY = 'wedflow:activeCompanyId';

function configStorageKey(companyId: string): string {
  return `wedflow:${companyId}:config`;
}

function safeReadStorage(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or SSR errors
  }
}

function buildDefaultBusinessFeatures(category: BusinessCategory): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const f of BUSINESS_FEATURES_MAP[category]) {
    map[f.id] = true;
  }
  return map;
}

/**
 * Holds the active company configuration, selected businesses,
 * independent feature flags, and UI preferences persisted in LocalStorage.
 */
@Injectable({ providedIn: 'root' })
export class OrgContextService {
  readonly organizationsList = MOCK_ORGANIZATIONS;

  readonly currentOrg = signal<OrganizationConfig>(this.loadInitialOrg());
  readonly config = signal<CompanyConfiguration>(this.loadConfigForOrg(this.currentOrg()));

  /** Derived active business (null = Main Company Dashboard). */
  readonly activeCategory = computed<BusinessCategory | null>(() => {
    const active = this.config().activeBusiness;
    const enabled = this.config().selectedBusinesses;
    if (active && enabled.includes(active)) return active;
    return null;
  });

  readonly activeUnit = signal<string | null>(null);

  readonly enabledCategories = computed<BusinessCategory[]>(
    () => this.config().selectedBusinesses,
  );

  readonly enabledCategoryMetas = computed(() =>
    BUSINESS_CATEGORIES.filter((c) => this.enabledCategories().includes(c.id)),
  );

  readonly unitsForActiveCategory = computed<string[]>(() => {
    const cat = this.activeCategory();
    if (!cat) return [];
    return this.currentOrg().units[cat] ?? [];
  });

  readonly activeCategoryMeta = computed(() => {
    const id = this.activeCategory();
    return id ? BUSINESS_CATEGORIES.find((c) => c.id === id) : undefined;
  });

  private loadInitialOrg(): OrganizationConfig {
    const savedId = safeReadStorage(ACTIVE_COMPANY_KEY);
    return this.organizationsList.find((o) => o.id === savedId) ?? this.organizationsList[0];
  }

  private loadConfigForOrg(org: OrganizationConfig): CompanyConfiguration {
    const raw = safeReadStorage(configStorageKey(org.id));
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as CompanyConfiguration;
        if (parsed && parsed.companyId === org.id) {
          return parsed;
        }
      } catch {
        // Fallback to default
      }
    }
    const fresh = structuredClone(org.defaultConfig);
    safeWriteStorage(configStorageKey(org.id), JSON.stringify(fresh));
    return fresh;
  }

  private saveConfig(next: CompanyConfiguration): void {
    this.config.set(next);
    safeWriteStorage(configStorageKey(next.companyId), JSON.stringify(next));
  }

  switchOrg(orgId: string): void {
    const org = this.organizationsList.find((o) => o.id === orgId);
    if (!org) return;
    this.currentOrg.set(org);
    safeWriteStorage(ACTIVE_COMPANY_KEY, org.id);
    this.config.set(this.loadConfigForOrg(org));
    this.activeUnit.set(null);
  }

  selectCategory(category: BusinessCategory | null): void {
    const current = this.config();
    if (category !== null && !current.selectedBusinesses.includes(category)) {
      return;
    }
    this.saveConfig({ ...current, activeBusiness: category });
    this.activeUnit.set(null);
  }

  selectUnit(unit: string | null): void {
    this.activeUnit.set(unit);
  }

  isBusinessEnabled(businessId: BusinessCategory): boolean {
    return this.config().selectedBusinesses.includes(businessId);
  }

  isFeatureEnabled(businessId: BusinessCategory, featureId: string): boolean {
    if (!this.isBusinessEnabled(businessId)) return false;
    if (featureId === 'dashboard') return true;
    const features = this.config().businessFeatures[businessId];
    if (!features) return true;
    return features[featureId] ?? true;
  }

  isCommonFeatureEnabled(featureId: string): boolean {
    return this.config().commonFeatures[featureId] ?? true;
  }

  /** Enable or disable a business category, preserving all existing feature/mock data. */
  toggleBusiness(businessId: BusinessCategory, enabled: boolean): void {
    const current = this.config();
    const exists = current.selectedBusinesses.includes(businessId);
    if (enabled === exists) return;

    const selectedBusinesses = enabled
      ? [...current.selectedBusinesses, businessId]
      : current.selectedBusinesses.filter((id) => id !== businessId);

    // Ensure feature map exists when enabling for the first time
    const businessFeatures = { ...current.businessFeatures };
    if (enabled && !businessFeatures[businessId]) {
      businessFeatures[businessId] = buildDefaultBusinessFeatures(businessId);
    }

    // If active business was disabled, switch to next enabled or null
    let activeBusiness = current.activeBusiness;
    if (!enabled && activeBusiness === businessId) {
      activeBusiness = selectedBusinesses.length > 0 ? selectedBusinesses[0] : null;
    }

    this.saveConfig({
      ...current,
      selectedBusinesses,
      businessFeatures,
      activeBusiness,
    });
  }

  /** Enable or disable an individual feature within a business. Dashboard is locked. */
  toggleBusinessFeature(
    businessId: BusinessCategory,
    featureId: string,
    enabled: boolean,
  ): void {
    if (featureId === 'dashboard') return;
    const current = this.config();
    const existing =
      current.businessFeatures[businessId] ?? buildDefaultBusinessFeatures(businessId);

    this.saveConfig({
      ...current,
      businessFeatures: {
        ...current.businessFeatures,
        [businessId]: {
          ...existing,
          [featureId]: enabled,
        },
      },
    });
  }

  /** Enable or disable a common platform feature. */
  toggleCommonFeature(featureId: string, enabled: boolean): void {
    const current = this.config();
    this.saveConfig({
      ...current,
      commonFeatures: {
        ...current.commonFeatures,
        [featureId]: enabled,
      },
    });
  }

  /** Reset current company configuration to its default mock state. */
  resetCurrentCompanyConfig(): void {
    const org = this.currentOrg();
    const fresh = structuredClone(org.defaultConfig);
    this.saveConfig(fresh);
  }

  getCommonFeaturesList() {
    return COMMON_FEATURES;
  }
}
