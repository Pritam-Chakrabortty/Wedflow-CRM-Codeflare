import type { BusinessCategory } from '../navigation/nav.config';

/* ============================ CRM ============================ */

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
export type LeadPriority = 'hot' | 'warm' | 'cold';
export type LeadSource = 'website' | 'referral' | 'instagram' | 'walk-in' | 'partner' | 'repeat';

export interface Lead {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  source: LeadSource;
  eventType: string;
  budget: number;
  eventDate?: string;
  status: LeadStatus;
  priority: LeadPriority;
  notes?: string;
  assignedTo?: string;
  createdAt: string;
  lastContactAt?: string;
}

export type ClientType = 'individual' | 'company';
export type ClientStatus = 'active' | 'lead' | 'inactive';

export interface Client {
  id: string;
  name: string;
  type: ClientType;
  email: string;
  phone?: string;
  city?: string;
  tags: string[];
  status: ClientStatus;
  totalSpent: number;
  bookingsCount: number;
  createdAt: string;
  notes?: string;
}

export interface Contact {
  id: string;
  clientId?: string;
  name: string;
  role?: string;
  email: string;
  phone?: string;
  isPrimary: boolean;
}

export type FollowUpStatus = 'pending' | 'done' | 'overdue';

export interface FollowUp {
  id: string;
  title: string;
  clientId?: string;
  leadId?: string;
  dueDate: string;
  status: FollowUpStatus;
  assignee: string;
  notes?: string;
}

/* ============================ Operations ============================ */

export type ProjectStatus = 'planning' | 'in-progress' | 'on-hold' | 'completed';
export type BookingStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled';

export interface Project {
  id: string;
  name: string;
  clientId?: string;
  clientName: string;
  category: BusinessCategory;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  progress: number; // 0-100
  manager: string;
  tasksTotal: number;
  tasksDone: number;
}

export interface Booking {
  id: string;
  ref: string;
  clientName: string;
  clientEmail?: string;
  service: string;
  category: BusinessCategory;
  date: string; // ISO
  time: string;
  status: BookingStatus;
  amount: number;
  location?: string;
  guests?: number;
  notes?: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  category: BusinessCategory;
  description: string;
  price: number;
  unit: 'flat' | 'per-hour' | 'per-guest';
  durationHours?: number;
  popular?: boolean;
  active: boolean;
}

export interface QuotationItem {
  description: string;
  qty: number;
  unitPrice: number;
}

export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'declined';

export interface Quotation {
  id: string;
  ref: string;
  clientName: string;
  clientEmail?: string;
  eventType: string;
  items: QuotationItem[];
  status: QuotationStatus;
  validUntil: string;
  createdAt: string;
  notes?: string;
  discountPct?: number;
}

export type ContractStatus = 'draft' | 'sent' | 'signed' | 'expired';

export interface Contract {
  id: string;
  ref: string;
  clientName: string;
  projectName?: string;
  type: string;
  status: ContractStatus;
  value: number;
  sentDate: string;
  signedDate?: string;
}

export type TimelineType = 'booking' | 'payment' | 'project' | 'communication' | 'milestone' | 'lead';

export interface TimelineEvent {
  id: string;
  date: string; // ISO
  title: string;
  description?: string;
  type: TimelineType;
  actor?: string;
}
