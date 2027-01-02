import type { BusinessCategory } from '../navigation/nav.config';

export interface User {
  id: string;
  name: string;
  email: string;
  /** Set once organization setup is completed. */
  organizationId?: string;
  /** True while the onboarding wizard is unfinished. */
  onboardingComplete: boolean;
}

export interface Organization {
  id: string;
  name: string;
  ownerId: string;
  categories: BusinessCategory[];
  createdAt: Date;
}

export interface BusinessUnit {
  id: string;
  organizationId: string;
  category: BusinessCategory;
  name: string;
}

export interface TeamInvite {
  id: string;
  email: string;
  name?: string;
  role: TeamRole;
  status: 'pending' | 'accepted' | 'expired';
  sentAt: Date;
}

export type TeamRole =
  | 'owner'
  | 'admin'
  | 'manager'
  | 'coordinator'
  | 'creative'
  | 'finance'
  | 'viewer';

export const TEAM_ROLES: { id: TeamRole; label: string; description: string }[] = [
  { id: 'admin', label: 'Admin', description: 'Full access to all modules and settings' },
  { id: 'manager', label: 'Manager', description: 'Manage projects, bookings and team tasks' },
  { id: 'coordinator', label: 'Coordinator', description: 'Coordinate events, vendors and schedules' },
  { id: 'creative', label: 'Creative', description: 'Shoots, edits, galleries and media' },
  { id: 'finance', label: 'Finance', description: 'Invoices, payments, expenses and reports' },
  { id: 'viewer', label: 'Viewer', description: 'Read-only access to dashboards and reports' },
];
