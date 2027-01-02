import type { BusinessCategory } from '../navigation/nav.config';
import {
  BUSINESS_FEATURES_MAP,
  COMMON_FEATURES,
  type CompanyConfiguration,
} from '../models/company-config.models';

export interface OrganizationConfig {
  id: string;
  name: string;
  plan: 'Starter' | 'Growth' | 'Enterprise';
  /** Business categories activated by default for this org. */
  categories: BusinessCategory[];
  /** Business units keyed by category. */
  units: Partial<Record<BusinessCategory, string[]>>;
  memberCount: number;
  /** Default feature overrides for this mock company. */
  defaultConfig: CompanyConfiguration;
}

function allFeaturesEnabled(category: BusinessCategory): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const f of BUSINESS_FEATURES_MAP[category]) {
    map[f.id] = true;
  }
  return map;
}

function allCommonEnabled(): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const f of COMMON_FEATURES) {
    map[f.id] = true;
  }
  return map;
}

/** Mock organisations available in the switcher. */
export const MOCK_ORGANIZATIONS: OrganizationConfig[] = [
  {
    id: 'company_a',
    name: 'Company A · Lumiere Studio',
    plan: 'Growth',
    categories: ['wedding-studio'],
    units: {
      'wedding-studio': ['Photography', 'Albums'],
    },
    memberCount: 12,
    defaultConfig: {
      companyId: 'company_a',
      companyName: 'Company A · Lumiere Studio',
      selectedBusinesses: ['wedding-studio'],
      businessFeatures: {
        'wedding-studio': {
          dashboard: true,
          'shoot-management': true,
          'photography-packages': true,
          'crew-assignment': true,
          'photo-selection': true,
          'editing-workflow': true,
          'album-design': true,
          'quality-control': false,
          'client-gallery': false,
          'media-storage': false,
          'archive-management': false,
          analytics: true,
          'gear-management': true,
        },
      },
      commonFeatures: allCommonEnabled(),
      activeBusiness: 'wedding-studio',
      uiPreferences: { theme: 'light', sidebarCollapsed: false },
    },
  },
  {
    id: 'company_b',
    name: 'Company B · Amara Events & Venues',
    plan: 'Growth',
    categories: ['luxury-planner', 'venue', 'rental'],
    units: {
      'luxury-planner': ['Weddings', 'Destination'],
      venue: ['Main Hall', 'Garden'],
      rental: ['Furniture', 'Décor'],
    },
    memberCount: 18,
    defaultConfig: {
      companyId: 'company_b',
      companyName: 'Company B · Amara Events & Venues',
      selectedBusinesses: ['luxury-planner', 'venue', 'rental'],
      businessFeatures: {
        'luxury-planner': allFeaturesEnabled('luxury-planner'),
        venue: allFeaturesEnabled('venue'),
        rental: allFeaturesEnabled('rental'),
      },
      commonFeatures: allCommonEnabled(),
      activeBusiness: 'luxury-planner',
      uiPreferences: { theme: 'light', sidebarCollapsed: false },
    },
  },
  {
    id: 'company_c',
    name: 'Company C · ABC Event Group (All 6)',
    plan: 'Enterprise',
    categories: [
      'luxury-planner',
      'videography',
      'production',
      'wedding-studio',
      'rental',
      'venue',
    ],
    units: {
      'luxury-planner': ['Weddings', 'VIP'],
      videography: ['Cinema', 'Drone'],
      production: ['Staging', 'Lighting', 'Sound'],
      'wedding-studio': ['Photography', 'Albums'],
      rental: ['Equipment', 'Décor'],
      venue: ['Grand Ballroom', 'Rooftop'],
    },
    memberCount: 45,
    defaultConfig: {
      companyId: 'company_c',
      companyName: 'Company C · ABC Event Group (All 6)',
      selectedBusinesses: [
        'luxury-planner',
        'videography',
        'production',
        'wedding-studio',
        'rental',
        'venue',
      ],
      businessFeatures: {
        'luxury-planner': allFeaturesEnabled('luxury-planner'),
        videography: allFeaturesEnabled('videography'),
        production: allFeaturesEnabled('production'),
        'wedding-studio': allFeaturesEnabled('wedding-studio'),
        rental: allFeaturesEnabled('rental'),
        venue: allFeaturesEnabled('venue'),
      },
      commonFeatures: allCommonEnabled(),
      activeBusiness: null,
      uiPreferences: { theme: 'light', sidebarCollapsed: false },
    },
  },
];
