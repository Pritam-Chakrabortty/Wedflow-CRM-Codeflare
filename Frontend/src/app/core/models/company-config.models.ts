import type { BusinessCategory } from '../navigation/nav.config';

export interface FeatureMeta {
  id: string;
  label: string;
  description?: string;
  /** Dashboard is always enabled and cannot be toggled off. */
  locked?: boolean;
  /** Route segment relative to the business workspace or root. */
  route?: string;
}

export interface CommonFeatureMeta {
  id: string;
  label: string;
  description: string;
  navSectionId?: string;
  routePrefixes: string[];
}

export interface CompanyConfiguration {
  companyId: string;
  companyName: string;
  selectedBusinesses: BusinessCategory[];
  businessFeatures: {
    [businessId in BusinessCategory]?: {
      [featureId: string]: boolean;
    };
  };
  commonFeatures: {
    [featureId: string]: boolean;
  };
  activeBusiness: BusinessCategory | null;
  uiPreferences: {
    theme?: 'light' | 'dark';
    sidebarCollapsed?: boolean;
    [key: string]: unknown;
  };
}

export const COMMON_FEATURES: CommonFeatureMeta[] = [
  {
    id: 'crm',
    label: 'CRM & Customers',
    description: 'Customers, leads, contacts, follow-ups and history.',
    routePrefixes: ['/crm'],
  },
  {
    id: 'bookings',
    label: 'Bookings',
    description: 'New, confirmed, pending and cancelled bookings.',
    routePrefixes: ['/ops/bookings', '/operations/bookings'],
  },
  {
    id: 'projects',
    label: 'Projects',
    description: 'Active, upcoming and completed projects, tasks and timelines.',
    routePrefixes: ['/ops/projects', '/operations/projects', '/operations/timeline'],
  },
  {
    id: 'finance',
    label: 'Finance',
    description: 'Revenue, payments, expenses, invoices and P&L reports.',
    routePrefixes: ['/finance', '/ops/invoices', '/ops/payments'],
  },
  {
    id: 'team',
    label: 'Team Management',
    description: 'Staff directory, availability, attendance and performance.',
    routePrefixes: ['/team'],
  },
  {
    id: 'calendar',
    label: 'Calendar',
    description: 'Daily, weekly, monthly, event and team calendars.',
    routePrefixes: ['/calendar'],
  },
  {
    id: 'communication',
    label: 'Communication',
    description: 'Email, WhatsApp, SMS interfaces and message templates.',
    routePrefixes: ['/communication'],
  },
  {
    id: 'documents',
    label: 'Documents & Media',
    description: 'Document library, project files, photo and video libraries.',
    routePrefixes: ['/documents'],
  },
];

export const BUSINESS_FEATURES_MAP: Record<BusinessCategory, FeatureMeta[]> = {
  'luxury-planner': [
    { id: 'dashboard', label: 'Dashboard', locked: true },
    { id: 'event-planning', label: 'Event Planning' },
    { id: 'event-design', label: 'Event Design' },
    { id: 'guest-management', label: 'Guest Management' },
    { id: 'seating-planner', label: 'Seating Planner' },
    { id: 'vendor-management', label: 'Vendor Management' },
    { id: 'budget-planner', label: 'Budget Planner' },
    { id: 'venue-management', label: 'Venue Management' },
    { id: 'event-schedule', label: 'Event Schedule' },
    { id: 'event-checklist', label: 'Event Checklist' },
    { id: 'analytics', label: 'Analytics' },
  ],
  videography: [
    { id: 'dashboard', label: 'Dashboard', locked: true },
    { id: 'video-projects', label: 'Video Projects' },
    { id: 'shoot-planning', label: 'Shoot Planning' },
    { id: 'crew-management', label: 'Crew Management' },
    { id: 'footage-management', label: 'Footage Management' },
    { id: 'editing-studio', label: 'Editing Studio' },
    { id: 'video-review', label: 'Video Review' },
    { id: 'client-approval', label: 'Client Approval' },
    { id: 'final-delivery', label: 'Final Delivery' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'gear-management', label: 'Gear Management' },
  ],
  production: [
    { id: 'dashboard', label: 'Dashboard', locked: true },
    { id: 'production-projects', label: 'Production Projects' },
    { id: 'warehouse', label: 'Warehouse' },
    { id: 'rental-orders', label: 'Rental Orders' },
    { id: 'logistics', label: 'Logistics' },
    { id: 'technical-crew', label: 'Technical Crew' },
    { id: 'stage-management', label: 'Stage Management' },
    { id: 'reports', label: 'Reports' },
    { id: 'gear-management', label: 'Gear Management' },
  ],
  'wedding-studio': [
    { id: 'dashboard', label: 'Dashboard', locked: true },
    { id: 'shoot-management', label: 'Shoot Management' },
    { id: 'photography-packages', label: 'Photography Packages' },
    { id: 'crew-assignment', label: 'Crew Assignment' },
    { id: 'photo-selection', label: 'Photo Selection' },
    { id: 'editing-workflow', label: 'Editing Workflow' },
    { id: 'album-design', label: 'Album Design' },
    { id: 'quality-control', label: 'Quality Control' },
    { id: 'client-gallery', label: 'Client Gallery' },
    { id: 'media-storage', label: 'Media Storage' },
    { id: 'archive-management', label: 'Archive Management' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'gear-management', label: 'Gear Management' },
  ],
  rental: [
    { id: 'dashboard', label: 'Dashboard', locked: true },
    { id: 'product-catalogue', label: 'Product Catalogue' },
    { id: 'inventory', label: 'Inventory' },
    { id: 'availability-calendar', label: 'Availability Calendar' },
    { id: 'reservations', label: 'Reservations' },
    { id: 'dispatch', label: 'Dispatch' },
    { id: 'returns', label: 'Returns' },
    { id: 'damage-reports', label: 'Damage Reports' },
    { id: 'maintenance', label: 'Maintenance' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'gear-management', label: 'Gear Management' },
  ],
  venue: [
    { id: 'dashboard', label: 'Dashboard', locked: true },
    { id: 'venue-catalogue', label: 'Venue Catalogue' },
    { id: 'venue-availability', label: 'Venue Availability' },
    { id: 'reservations', label: 'Reservations' },
    { id: 'site-visits', label: 'Site Visits' },
    { id: 'venue-packages', label: 'Venue Packages' },
    { id: 'floor-plans', label: 'Floor Plans' },
    { id: 'guest-capacity', label: 'Guest Capacity' },
    { id: 'facilities', label: 'Facilities' },
    { id: 'vendor-management', label: 'Vendor Management' },
    { id: 'analytics', label: 'Analytics' },
  ],
};

export const GEAR_SUPPORTED_BUSINESSES: BusinessCategory[] = [
  'videography',
  'production',
  'wedding-studio',
  'rental',
];
