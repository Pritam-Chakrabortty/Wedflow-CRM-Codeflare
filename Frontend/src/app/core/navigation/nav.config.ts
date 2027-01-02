import type { LucideIconData } from '@lucide/angular';
import {
  LucideAperture,
  LucideArmchair,
  LucideBuilding2,
  LucideChartColumn,
  LucideClock,
  LucideLayoutTemplate,
  LucidePalmtree,
  LucidePiggyBank,
  LucideRotateCcw,
  LucideZap,
  LucideCalendarCheck,
  LucideCalendarDays,
  LucideCamera,
  LucideClapperboard,
  LucideContactRound,
  LucideCreditCard,
  LucideFileText,
  LucideFolderKanban,
  LucideFolderOpen,
  LucideGem,
  LucideHistory,
  LucideImages,
  LucideLamp,
  LucideLandmark,
  LucideLayoutDashboard,
  LucideListChecks,
  LucideMessagesSquare,
  LucideMilestone,
  LucidePackage,
  LucidePenLine,
  LucidePhoneCall,
  LucideReceipt,
  LucideReceiptText,
  LucideSettings,
  LucideSparkles,
  LucideTrendingUp,
  LucideTruck,
  LucideUserRoundSearch,
  LucideUsers,
  LucideUsersRound,
  LucideWallet,
} from '@lucide/angular';

/** Business categories an organization can activate. */
export type BusinessCategory =
  | 'luxury-planner'
  | 'videography'
  | 'production'
  | 'wedding-studio'
  | 'rental'
  | 'venue';

export interface BusinessCategoryMeta {
  id: BusinessCategory;
  label: string;
  shortLabel: string;
  icon: LucideIconData;
  /** Card accent colour used across onboarding and dashboards. */
  accent: string;
  accentSoft: string;
  description: string;
  highlights: string[];
}

export const BUSINESS_CATEGORIES: BusinessCategoryMeta[] = [
  {
    id: 'luxury-planner',
    label: 'Luxury Planner',
    shortLabel: 'Planner',
    icon: LucideGem.icon,
    accent: '#8a6d3b',
    accentSoft: '#f4ecdc',
    description: 'Full-service event planning, design, guest management and flawless execution.',
    highlights: ['Event design', 'RSVP & seating', 'Budget planner', 'Vendor coordination'],
  },
  {
    id: 'videography',
    label: 'Videography',
    shortLabel: 'Video',
    icon: LucideClapperboard.icon,
    accent: '#5b7d9e',
    accentSoft: '#e6edf3',
    description: 'Shoot planning, crew management, editing workflow and client delivery.',
    highlights: ['Shoot planning', 'Crew & equipment', 'Edit tracking', 'Client approvals'],
  },
  {
    id: 'production',
    label: 'Event Production',
    shortLabel: 'Production',
    icon: LucideLamp.icon,
    accent: '#b4554a',
    accentSoft: '#f7e9e7',
    description: 'Staging, lighting, sound and technical production for live events.',
    highlights: ['Equipment inventory', 'Warehouse', 'Logistics', 'Setup schedules'],
  },
  {
    id: 'wedding-studio',
    label: 'Wedding Studio',
    shortLabel: 'Studio',
    icon: LucideAperture.icon,
    accent: '#7d8f69',
    accentSoft: '#e8ecdf',
    description: 'Photography and film shoots, albums, client galleries and delivery portals.',
    highlights: ['Shoot management', 'Photo selection', 'Album design', 'Client gallery'],
  },
  {
    id: 'rental',
    label: 'Rental Business',
    shortLabel: 'Rental',
    icon: LucidePackage.icon,
    accent: '#c08a3e',
    accentSoft: '#f8efdd',
    description: 'Catalogue, inventory, reservations, dispatch and returns management.',
    highlights: ['Product catalogue', 'Availability calendar', 'Dispatch & returns', 'Damage tracking'],
  },
  {
    id: 'venue',
    label: 'Venue',
    shortLabel: 'Venue',
    icon: LucideLandmark.icon,
    accent: '#6b5d8f',
    accentSoft: '#eae6f2',
    description: 'Venue catalogue, availability, reservations, site visits and packages.',
    highlights: ['Venue catalogue', 'Availability', 'Site visits', 'Capacity & facilities'],
  },
];

export interface NavItem {
  /** Stable id used for routing and dynamic-module activation. */
  id: string;
  label: string;
  /** Lucide icon component/data registered via provideLucideIcons. */
  icon: LucideIconData;
  route: string;
  /** 'common' = shared module; otherwise only shown for listed categories. */
  scopes: 'common' | BusinessCategory[];
  /** Optional badge text (static for scaffold). */
  badge?: string;
}

export interface NavSection {
  id: string;
  label: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LucideLayoutDashboard.icon, route: '/dashboard', scopes: 'common' },
      { id: 'ai-assistant', label: 'WedFlow AI', icon: LucideSparkles.icon, route: '/ai', scopes: 'common' },
      { id: 'calendar', label: 'Calendar', icon: LucideCalendarDays.icon, route: '/calendar', scopes: 'common' },
    ],
  },
  {
    id: 'crm',
    label: 'CRM & Customers',
    items: [
      { id: 'customers', label: 'Customers', icon: LucideUsers.icon, route: '/customers', scopes: 'common' },
      { id: 'leads', label: 'Leads & Enquiries', icon: LucideUserRoundSearch.icon, route: '/leads', scopes: 'common' },
      { id: 'contacts', label: 'Contacts', icon: LucideContactRound.icon, route: '/contacts', scopes: 'common' },
      { id: 'follow-ups', label: 'Follow-ups', icon: LucidePhoneCall.icon, route: '/follow-ups', scopes: 'common' },
      { id: 'customer-history', label: 'Customer History', icon: LucideHistory.icon, route: '/customer-history', scopes: 'common' },
      { id: 'projects', label: 'Projects & Events', icon: LucideFolderKanban.icon, route: '/projects', scopes: 'common' },
      { id: 'bookings', label: 'Bookings', icon: LucideCalendarCheck.icon, route: '/bookings', scopes: 'common' },
    ],
  },
  {
    id: 'operations',
    label: 'Business Operations',
    items: [
      { id: 'services', label: 'Services & Packages', icon: LucidePackage.icon, route: '/services', scopes: 'common' },
      { id: 'quotations', label: 'Quotations', icon: LucidePenLine.icon, route: '/quotations', scopes: 'common' },
      { id: 'contracts', label: 'Contracts', icon: LucideFileText.icon, route: '/contracts', scopes: 'common' },
      { id: 'timeline', label: 'Event Timeline', icon: LucideMilestone.icon, route: '/timeline', scopes: 'common' },
      { id: 'tasks', label: 'Task Management', icon: LucideListChecks.icon, route: '/tasks', scopes: 'common' },
    ],
  },
  {
    id: 'team',
    label: 'Team & Resources',
    items: [
      { id: 'team', label: 'Team Management', icon: LucideUsersRound.icon, route: '/team', scopes: 'common' },
      { id: 'attendance', label: 'Attendance', icon: LucideClock.icon, route: '/attendance', scopes: 'common' },
      { id: 'leave', label: 'Leave Management', icon: LucidePalmtree.icon, route: '/leave', scopes: 'common' },
      { id: 'performance', label: 'Performance', icon: LucideChartColumn.icon, route: '/performance', scopes: 'common' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    items: [
      { id: 'finance', label: 'Finance Overview', icon: LucideWallet.icon, route: '/finance', scopes: 'common' },
      { id: 'payments', label: 'Payments', icon: LucideCreditCard.icon, route: '/payments', scopes: 'common' },
      { id: 'invoices', label: 'Invoices', icon: LucideReceiptText.icon, route: '/invoices', scopes: 'common' },
      { id: 'expenses', label: 'Expenses', icon: LucideReceipt.icon, route: '/expenses', scopes: 'common' },
      { id: 'budgets', label: 'Budgets', icon: LucidePiggyBank.icon, route: '/budgets', scopes: 'common' },
      { id: 'vendor-payments', label: 'Vendor Payments', icon: LucideTruck.icon, route: '/vendor-payments', scopes: 'common' },
      { id: 'refunds', label: 'Refunds', icon: LucideRotateCcw.icon, route: '/refunds', scopes: 'common' },
      { id: 'tax-reports', label: 'Tax Reports', icon: LucideLandmark.icon, route: '/tax-reports', scopes: 'common' },
      { id: 'profitability', label: 'Profitability', icon: LucideTrendingUp.icon, route: '/profitability', scopes: 'common' },
    ],
  },
  {
    id: 'communication',
    label: 'Communication',
    items: [
      { id: 'communication', label: 'Inbox', icon: LucideMessagesSquare.icon, route: '/communication', scopes: 'common' },
      { id: 'templates', label: 'Templates', icon: LucideLayoutTemplate.icon, route: '/communication/templates', scopes: 'common' },
      { id: 'automation', label: 'Automation', icon: LucideZap.icon, route: '/communication/automation', scopes: 'common' },
    ],
  },
  {
    id: 'documents',
    label: 'Documents & Media',
    items: [
      { id: 'documents', label: 'Documents', icon: LucideFolderOpen.icon, route: '/documents', scopes: 'common' },
      { id: 'media', label: 'Media Storage', icon: LucideImages.icon, route: '/media', scopes: 'common' },
    ],
  },
  {
    id: 'insights',
    label: 'Reports & Analytics',
    items: [
      { id: 'reports', label: 'Reports & Analytics', icon: LucideTrendingUp.icon, route: '/reports', scopes: 'common' },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    items: [
      { id: 'settings', label: 'Settings', icon: LucideSettings.icon, route: '/settings', scopes: 'common' },
    ],
  },
];

/** Flat list of all navigable items (used to generate routes). */
export const ALL_NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((s) => s.items);

/** Business-specific modules that will be added per category in later phases. */
export const BUSINESS_MODULES: Record<BusinessCategory, NavItem[]> = {
  'luxury-planner': [
    { id: 'planner-events', label: 'Event Planning', icon: LucideGem.icon, route: '/planner/events', scopes: ['luxury-planner'] },
    { id: 'planner-guests', label: 'Guest Management', icon: LucideUsers.icon, route: '/planner/guests', scopes: ['luxury-planner'] },
    { id: 'planner-rsvp', label: 'RSVP Management', icon: LucideCalendarCheck.icon, route: '/planner/rsvp', scopes: ['luxury-planner'] },
    { id: 'planner-budget', label: 'Budget Planner', icon: LucideWallet.icon, route: '/planner/budget', scopes: ['luxury-planner'] },
  ],
  videography: [
    { id: 'video-projects', label: 'Video Projects', icon: LucideClapperboard.icon, route: '/video/projects', scopes: ['videography'] },
    { id: 'video-shoots', label: 'Shoot Planning', icon: LucideCalendarDays.icon, route: '/video/shoots', scopes: ['videography'] },
    { id: 'video-delivery', label: 'Delivery', icon: LucideImages.icon, route: '/video/delivery', scopes: ['videography'] },
  ],
  production: [
    { id: 'prod-projects', label: 'Production Projects', icon: LucideTruck.icon, route: '/production/projects', scopes: ['production'] },
    { id: 'prod-inventory', label: 'Equipment Inventory', icon: LucidePackage.icon, route: '/production/inventory', scopes: ['production'] },
    { id: 'prod-logistics', label: 'Logistics', icon: LucideArmchair.icon, route: '/production/logistics', scopes: ['production'] },
  ],
  'wedding-studio': [
    { id: 'studio-shoots', label: 'Shoot Management', icon: LucideCamera.icon, route: '/studio/shoots', scopes: ['wedding-studio'] },
    { id: 'studio-packages', label: 'Photography Packages', icon: LucidePackage.icon, route: '/studio/packages', scopes: ['wedding-studio'] },
    { id: 'studio-gallery', label: 'Client Gallery', icon: LucideImages.icon, route: '/studio/gallery', scopes: ['wedding-studio'] },
  ],
  rental: [
    { id: 'rental-catalogue', label: 'Product Catalogue', icon: LucidePackage.icon, route: '/rental/catalogue', scopes: ['rental'] },
    { id: 'rental-reservations', label: 'Rental Reservations', icon: LucideCalendarCheck.icon, route: '/rental/reservations', scopes: ['rental'] },
    { id: 'rental-dispatch', label: 'Dispatch & Returns', icon: LucideTruck.icon, route: '/rental/dispatch', scopes: ['rental'] },
  ],
  venue: [
    { id: 'venue-catalogue', label: 'Venue Catalogue', icon: LucideBuilding2.icon, route: '/venue/catalogue', scopes: ['venue'] },
    { id: 'venue-reservations', label: 'Reservations', icon: LucideCalendarCheck.icon, route: '/venue/reservations', scopes: ['venue'] },
    { id: 'venue-visits', label: 'Site Visits', icon: LucideUsers.icon, route: '/venue/visits', scopes: ['venue'] },
  ],
};
