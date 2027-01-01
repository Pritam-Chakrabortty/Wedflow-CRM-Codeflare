import { Injectable, computed, effect, signal } from '@angular/core';

export type BusinessKey =
  | 'luxury-planner'
  | 'videography'
  | 'event-production'
  | 'wedding-studio'
  | 'rental-business'
  | 'venue';

export type CommonFeatureKey =
  | 'crm'
  | 'bookings'
  | 'projects'
  | 'finance'
  | 'team'
  | 'calendar'
  | 'communication'
  | 'documents';

export type BusinessFeatureKey =
  | 'dashboard'
  | 'shoot-management'
  | 'packages'
  | 'crew-assignment'
  | 'photo-selection'
  | 'editing-workflow'
  | 'album-design'
  | 'quality-control'
  | 'client-gallery'
  | 'media-storage'
  | 'archive-management'
  | 'analytics'
  | 'gear-management';

export interface OrgOption {
  id: string;
  name: string;
  plan: string;
  meta: string;
}

export interface BusinessFeatureConfig {
  key: BusinessFeatureKey;
  name: string;
  route: string;
  enabled: boolean;
  locked?: boolean;
  badge?: string;
}

export interface BusinessCategoryConfig {
  key: BusinessKey;
  name: string;
  shortName: string;
  description: string;
  enabled: boolean;
  features: BusinessFeatureConfig[];
}

export interface CommonFeatureConfig {
  key: CommonFeatureKey;
  name: string;
  description: string;
  enabled: boolean;
}

interface PersistedOrgConfig {
  businesses: Record<BusinessKey, { enabled: boolean; features: Record<string, boolean> }>;
  commonFeatures: Record<CommonFeatureKey, boolean>;
  activeBusiness: 'all' | BusinessKey;
}

const STORAGE_PREFIX = 'wedflow_workspace_cfg_v1_';
const ACTIVE_ORG_STORAGE_KEY = 'wedflow_active_org_v1';

const GEAR_SUPPORTED_BUSINESSES: ReadonlySet<BusinessKey> = new Set([
  'videography',
  'event-production',
  'wedding-studio',
  'rental-business',
]);

@Injectable({
  providedIn: 'root',
})
export class WorkspaceConfigService {
  readonly organizations: OrgOption[] = [
    { id: 'org-a', name: 'Company A · Lumiere Studio', plan: 'Growth plan', meta: '4 businesses · 12 members' },
    { id: 'org-b', name: 'Company B · Amara Events & Venues', plan: 'Scale plan', meta: '3 businesses · 18 members' },
    { id: 'org-c', name: 'Company C · ABC Event Group (All 6)', plan: 'Enterprise plan', meta: '6 businesses · 45 members' },
  ];

  readonly activeOrgId = signal<string>(this.loadInitialOrgId());
  readonly businesses = signal<BusinessCategoryConfig[]>([]);
  readonly commonFeatures = signal<CommonFeatureConfig[]>([]);
  readonly activeBusiness = signal<'all' | BusinessKey>('wedding-studio');

  readonly selectedOrg = computed(
    () => this.organizations.find((o) => o.id === this.activeOrgId()) ?? this.organizations[0],
  );

  readonly enabledBusinesses = computed(() => this.businesses().filter((b) => b.enabled));
  readonly enabledBusinessCount = computed(() => this.enabledBusinesses().length);
  readonly hasAnyBusinessEnabled = computed(() => this.enabledBusinessCount() > 0);

  readonly activeBusinessConfig = computed(() => {
    const active = this.activeBusiness();
    const enabled = this.enabledBusinesses();
    if (active === 'all') return null;
    return enabled.find((b) => b.key === active) ?? enabled[0] ?? null;
  });

  readonly activeBusinessLabel = computed(() => {
    if (!this.hasAnyBusinessEnabled()) return 'No Business Active';
    const active = this.activeBusiness();
    if (active === 'all') return 'All Businesses';
    return this.activeBusinessConfig()?.name ?? 'All Businesses';
  });

  constructor() {
    this.loadOrgConfig(this.activeOrgId());

    effect(() => {
      const orgId = this.activeOrgId();
      const bizList = this.businesses();
      const commonList = this.commonFeatures();
      const activeBiz = this.activeBusiness();
      if (!bizList.length || !commonList.length) return;
      this.persistOrgConfig(orgId, bizList, commonList, activeBiz);
    });
  }

  selectOrg(orgId: string): void {
    if (!this.organizations.some((o) => o.id === orgId)) return;
    this.activeOrgId.set(orgId);
    try {
      localStorage.setItem(ACTIVE_ORG_STORAGE_KEY, orgId);
    } catch {
      // Ignore storage quota errors
    }
    this.loadOrgConfig(orgId);
  }

  setActiveBusiness(selection: 'all' | BusinessKey): void {
    if (selection === 'all') {
      this.activeBusiness.set('all');
      return;
    }
    const target = this.businesses().find((b) => b.key === selection && b.enabled);
    if (target) {
      this.activeBusiness.set(selection);
    }
  }

  isCommonEnabled(key: CommonFeatureKey): boolean {
    return this.commonFeatures().find((f) => f.key === key)?.enabled ?? true;
  }

  isBusinessEnabled(key: BusinessKey): boolean {
    return this.businesses().find((b) => b.key === key)?.enabled ?? false;
  }

  isBusinessFeatureEnabled(featureKey: BusinessFeatureKey, businessKey?: BusinessKey): boolean {
    if (featureKey === 'dashboard') return this.hasAnyBusinessEnabled();

    const enabledList = this.enabledBusinesses();
    if (!enabledList.length) return false;

    if (businessKey) {
      const biz = enabledList.find((b) => b.key === businessKey);
      return biz?.features.find((f) => f.key === featureKey)?.enabled ?? false;
    }

    const active = this.activeBusiness();
    if (active === 'all') {
      return enabledList.some((b) => b.features.some((f) => f.key === featureKey && f.enabled));
    }

    const activeBiz = enabledList.find((b) => b.key === active) ?? enabledList[0];
    return activeBiz?.features.find((f) => f.key === featureKey)?.enabled ?? false;
  }

  activeBusinessFeatures(): BusinessFeatureConfig[] {
    const enabledList = this.enabledBusinesses();
    if (!enabledList.length) return [];

    const active = this.activeBusiness();
    if (active === 'all') {
      const merged = new Map<BusinessFeatureKey, BusinessFeatureConfig>();
      for (const biz of enabledList) {
        for (const feat of biz.features) {
          const existing = merged.get(feat.key);
          if (!existing) {
            merged.set(feat.key, { ...feat });
          } else if (feat.enabled) {
            existing.enabled = true;
          }
        }
      }
      return Array.from(merged.values()).filter((f) => f.enabled);
    }

    const activeBiz = enabledList.find((b) => b.key === active) ?? enabledList[0];
    return activeBiz ? activeBiz.features.filter((f) => f.enabled) : [];
  }

  toggleBusiness(key: BusinessKey): void {
    this.businesses.update((list) =>
      list.map((b) => (b.key === key ? { ...b, enabled: !b.enabled } : b)),
    );
    this.ensureValidActiveBusiness();
  }

  toggleBusinessFeature(bizKey: BusinessKey, featureKey: BusinessFeatureKey): void {
    if (featureKey === 'dashboard') return; // Dashboard cannot be disabled
    this.businesses.update((list) =>
      list.map((b) =>
        b.key === bizKey
          ? {
              ...b,
              features: b.features.map((f) =>
                f.key === featureKey && !f.locked ? { ...f, enabled: !f.enabled } : f,
              ),
            }
          : b,
      ),
    );
  }

  toggleCommonFeature(key: CommonFeatureKey): void {
    this.commonFeatures.update((list) =>
      list.map((f) => (f.key === key ? { ...f, enabled: !f.enabled } : f)),
    );
  }

  resetDefaults(): void {
    const orgId = this.activeOrgId();
    const defaults = this.buildDefaultBusinesses(orgId);
    this.businesses.set(defaults);
    this.commonFeatures.set(this.buildDefaultCommonFeatures());
    const firstEnabled = defaults.find((b) => b.enabled)?.key ?? 'all';
    this.activeBusiness.set(orgId === 'org-c' ? 'all' : firstEnabled);
  }

  private ensureValidActiveBusiness(): void {
    const enabled = this.enabledBusinesses();
    if (!enabled.length) {
      this.activeBusiness.set('all');
      return;
    }
    const current = this.activeBusiness();
    if (current === 'all') return;
    if (!enabled.some((b) => b.key === current)) {
      this.activeBusiness.set(enabled[0].key);
    }
  }

  private loadInitialOrgId(): string {
    try {
      const saved = localStorage.getItem(ACTIVE_ORG_STORAGE_KEY);
      if (saved && this.organizations.some((o) => o.id === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage read errors
    }
    return this.organizations[0].id;
  }

  private loadOrgConfig(orgId: string): void {
    const defaultBusinesses = this.buildDefaultBusinesses(orgId);
    const defaultCommon = this.buildDefaultCommonFeatures();

    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${orgId}`);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedOrgConfig>;
        const mergedBusinesses = defaultBusinesses.map((biz) => {
          const savedBiz = parsed.businesses?.[biz.key];
          if (!savedBiz) return biz;
          return {
            ...biz,
            enabled: typeof savedBiz.enabled === 'boolean' ? savedBiz.enabled : biz.enabled,
            features: biz.features.map((f) => ({
              ...f,
              enabled:
                f.locked
                  ? true
                  : typeof savedBiz.features?.[f.key] === 'boolean'
                    ? savedBiz.features[f.key]
                    : f.enabled,
            })),
          };
        });

        const mergedCommon = defaultCommon.map((cf) => ({
          ...cf,
          enabled:
            typeof parsed.commonFeatures?.[cf.key] === 'boolean'
              ? parsed.commonFeatures[cf.key]
              : cf.enabled,
        }));

        this.businesses.set(mergedBusinesses);
        this.commonFeatures.set(mergedCommon);

        const candidate = parsed.activeBusiness ?? (orgId === 'org-c' ? 'all' : 'wedding-studio');
        this.activeBusiness.set(candidate);
        this.ensureValidActiveBusiness();
        return;
      }
    } catch {
      // Fallback to defaults if corrupted
    }

    this.businesses.set(defaultBusinesses);
    this.commonFeatures.set(defaultCommon);
    const firstEnabled = defaultBusinesses.find((b) => b.enabled)?.key ?? 'all';
    this.activeBusiness.set(orgId === 'org-c' ? 'all' : firstEnabled);
  }

  private persistOrgConfig(
    orgId: string,
    businesses: BusinessCategoryConfig[],
    commonFeatures: CommonFeatureConfig[],
    activeBusiness: 'all' | BusinessKey,
  ): void {
    const bizMap = {} as PersistedOrgConfig['businesses'];
    for (const b of businesses) {
      const featMap: Record<string, boolean> = {};
      for (const f of b.features) {
        featMap[f.key] = f.locked ? true : f.enabled;
      }
      bizMap[b.key] = { enabled: b.enabled, features: featMap };
    }

    const commonMap = {} as PersistedOrgConfig['commonFeatures'];
    for (const c of commonFeatures) {
      commonMap[c.key] = c.enabled;
    }

    const payload: PersistedOrgConfig = {
      businesses: bizMap,
      commonFeatures: commonMap,
      activeBusiness,
    };

    try {
      localStorage.setItem(`${STORAGE_PREFIX}${orgId}`, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }

  private buildFeaturesForBusiness(key: BusinessKey): BusinessFeatureConfig[] {
    const base: BusinessFeatureConfig[] = [
      { key: 'dashboard', name: 'Dashboard', route: '/dashboard', enabled: true, locked: true },
      { key: 'shoot-management', name: 'Shoot Management', route: '/workspace/shoot-management', enabled: true },
      {
        key: 'packages',
        name: key === 'wedding-studio' ? 'Photography Packages' : 'Packages',
        route: '/workspace/packages',
        enabled: true,
      },
      { key: 'crew-assignment', name: 'Crew Assignment', route: '/workspace/crew-assignment', enabled: true },
      { key: 'photo-selection', name: 'Photo Selection', route: '/workspace/photo-selection', enabled: true },
      { key: 'editing-workflow', name: 'Editing Workflow', route: '/workspace/editing-workflow', enabled: true },
      { key: 'album-design', name: 'Album Design', route: '/workspace/album-design', enabled: true },
      { key: 'quality-control', name: 'Quality Control', route: '/workspace/quality-control', enabled: true },
      { key: 'client-gallery', name: 'Client Gallery', route: '/workspace/client-gallery', enabled: true },
      { key: 'media-storage', name: 'Media Storage', route: '/workspace/media-storage', enabled: true },
      { key: 'archive-management', name: 'Archive Management', route: '/workspace/archive-management', enabled: true },
      { key: 'analytics', name: 'Analytics', route: '/workspace/analytics', enabled: true },
    ];

    if (GEAR_SUPPORTED_BUSINESSES.has(key)) {
      base.push({
        key: 'gear-management',
        name: 'Gear Management',
        route: '/workspace/gear-management',
        enabled: true,
        badge: 'Equipment & Packages',
      });
    }

    return base;
  }

  private buildDefaultBusinesses(orgId: string): BusinessCategoryConfig[] {
    const enabledForOrg = (key: BusinessKey): boolean => {
      if (orgId === 'org-c') return true;
      if (orgId === 'org-b') {
        return key === 'luxury-planner' || key === 'event-production' || key === 'venue';
      }
      return (
        key === 'luxury-planner' ||
        key === 'event-production' ||
        key === 'wedding-studio' ||
        key === 'venue'
      );
    };

    return [
      {
        key: 'luxury-planner',
        name: 'Luxury Planners',
        shortName: 'Luxury Planners',
        description: 'Full-service event planning, design, guest management and flawless execution.',
        enabled: enabledForOrg('luxury-planner'),
        features: this.buildFeaturesForBusiness('luxury-planner'),
      },
      {
        key: 'videography',
        name: 'Videography Teams',
        shortName: 'Videography Teams',
        description: 'Shoot planning, crew management, editing workflow and client delivery.',
        enabled: enabledForOrg('videography'),
        features: this.buildFeaturesForBusiness('videography'),
      },
      {
        key: 'event-production',
        name: 'Event Production Shops',
        shortName: 'Event Production',
        description: 'Staging, lighting, sound and technical production for live events.',
        enabled: enabledForOrg('event-production'),
        features: this.buildFeaturesForBusiness('event-production'),
      },
      {
        key: 'wedding-studio',
        name: 'Wedding Studios',
        shortName: 'Wedding Studios',
        description: 'Photography and film shoots, albums, client galleries and delivery portals.',
        enabled: enabledForOrg('wedding-studio'),
        features: this.buildFeaturesForBusiness('wedding-studio'),
      },
      {
        key: 'rental-business',
        name: 'Rental Businesses',
        shortName: 'Rental Businesses',
        description: 'Catalogue, inventory, reservations, dispatch and returns management.',
        enabled: enabledForOrg('rental-business'),
        features: this.buildFeaturesForBusiness('rental-business'),
      },
      {
        key: 'venue',
        name: 'Venue Teams',
        shortName: 'Venue Teams',
        description: 'Venue catalogue, availability, reservations, site visits and packages.',
        enabled: enabledForOrg('venue'),
        features: this.buildFeaturesForBusiness('venue'),
      },
    ];
  }

  private buildDefaultCommonFeatures(): CommonFeatureConfig[] {
    return [
      {
        key: 'crm',
        name: 'CRM & Customers',
        description: 'Customers, leads, contacts, follow-ups and history.',
        enabled: true,
      },
      {
        key: 'bookings',
        name: 'Bookings',
        description: 'New, confirmed, pending and cancelled bookings.',
        enabled: true,
      },
      {
        key: 'projects',
        name: 'Projects',
        description: 'Active, upcoming and completed projects, tasks and timelines.',
        enabled: true,
      },
      {
        key: 'finance',
        name: 'Finance',
        description: 'Revenue, payments, expenses, invoices and P&L reports.',
        enabled: true,
      },
      {
        key: 'team',
        name: 'Team Management',
        description: 'Staff directory, availability, attendance and performance.',
        enabled: true,
      },
      {
        key: 'calendar',
        name: 'Calendar',
        description: 'Daily, weekly, monthly, event and team calendars.',
        enabled: true,
      },
      {
        key: 'communication',
        name: 'Communication',
        description: 'Email, WhatsApp, SMS interfaces and message templates.',
        enabled: true,
      },
      {
        key: 'documents',
        name: 'Documents & Media',
        description: 'Document library, project files, photo and video libraries.',
        enabled: true,
      },
    ];
  }
}
