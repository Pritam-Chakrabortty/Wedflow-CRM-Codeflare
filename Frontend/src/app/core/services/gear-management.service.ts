import { Injectable, inject, signal } from '@angular/core';
import type { BusinessCategory } from '../navigation/nav.config';
import { OrgContextService } from './org-context.service';

export type GearStatus =
  | 'Available'
  | 'Reserved'
  | 'Assigned'
  | 'Issued'
  | 'Partially Returned'
  | 'Returned'
  | 'Damaged'
  | 'Under Maintenance';

export interface GearItem {
  id: string;
  name: string;
  category: string;
  totalQty: number;
  reservedQty: number;
  assignedQty: number;
  damagedQty: number;
  maintenanceQty: number;
}

export interface GearPackageItem {
  gearId: string;
  quantity: number;
}

export interface GearPackage {
  id: string;
  name: string;
  description: string;
  items: GearPackageItem[];
}

export interface GearAssignment {
  id: string;
  projectOrBookingName: string;
  linkType: 'Project' | 'Booking';
  packageName: string;
  items: { gearId: string; gearName: string; quantity: number }[];
  assignedEmployee: string;
  issueDate: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  status: GearStatus;
  damageNotes?: string;
}

export interface GearStoreData {
  categories: string[];
  items: GearItem[];
  packages: GearPackage[];
  assignments: GearAssignment[];
}

function gearStorageKey(companyId: string, businessId: BusinessCategory): string {
  return `wedflow:${companyId}:gear:${businessId}`;
}

function seedForBusiness(businessId: BusinessCategory): GearStoreData {
  switch (businessId) {
    case 'videography':
      return {
        categories: ['Cameras', 'Lenses', 'Drones', 'Audio', 'Gimbals & Lighting'],
        items: [
          { id: 'v1', name: 'Sony FX6 Cinema Camera', category: 'Cameras', totalQty: 4, reservedQty: 0, assignedQty: 1, damagedQty: 0, maintenanceQty: 0 },
          { id: 'v2', name: '24-70mm f/2.8 GM Lens', category: 'Lenses', totalQty: 5, reservedQty: 0, assignedQty: 1, damagedQty: 0, maintenanceQty: 0 },
          { id: 'v3', name: 'DJI Mavic 3 Pro Drone', category: 'Drones', totalQty: 2, reservedQty: 0, assignedQty: 0, damagedQty: 0, maintenanceQty: 0 },
          { id: 'v4', name: 'DJI RS4 Pro Gimbal', category: 'Gimbals & Lighting', totalQty: 3, reservedQty: 0, assignedQty: 1, damagedQty: 0, maintenanceQty: 0 },
          { id: 'v5', name: 'Rode Wireless PRO Kit', category: 'Audio', totalQty: 6, reservedQty: 0, assignedQty: 2, damagedQty: 0, maintenanceQty: 0 },
        ],
        packages: [
          {
            id: 'vp1',
            name: 'Wedding Cinematography Package',
            description: 'Dual camera + gimbal + wireless audio setup',
            items: [
              { gearId: 'v1', quantity: 2 },
              { gearId: 'v2', quantity: 2 },
              { gearId: 'v4', quantity: 1 },
              { gearId: 'v5', quantity: 2 },
            ],
          },
          {
            id: 'vp2',
            name: 'Drone Shooting Package',
            description: 'Aerial cinematography kit',
            items: [{ gearId: 'v3', quantity: 1 }],
          },
        ],
        assignments: [
          {
            id: 'va1',
            projectOrBookingName: 'Nora & Fahad Wedding Film',
            linkType: 'Project',
            packageName: 'Wedding Cinematography Package',
            items: [
              { gearId: 'v1', gearName: 'Sony FX6 Cinema Camera', quantity: 1 },
              { gearId: 'v2', gearName: '24-70mm f/2.8 GM Lens', quantity: 1 },
              { gearId: 'v4', gearName: 'DJI RS4 Pro Gimbal', quantity: 1 },
              { gearId: 'v5', gearName: 'Rode Wireless PRO Kit', quantity: 2 },
            ],
            assignedEmployee: 'Tariq Hassan',
            issueDate: '2026-12-20',
            expectedReturnDate: '2026-12-23',
            status: 'Issued',
          },
        ],
      };

    case 'production':
      return {
        categories: ['Sound Systems', 'Microphones', 'LED Screens', 'Stage & Lighting'],
        items: [
          { id: 'p1', name: 'L-Acoustics Line Array Speaker', category: 'Sound Systems', totalQty: 12, reservedQty: 2, assignedQty: 4, damagedQty: 0, maintenanceQty: 0 },
          { id: 'p2', name: 'Shure ULXD Wireless Mic Set', category: 'Microphones', totalQty: 10, reservedQty: 0, assignedQty: 2, damagedQty: 0, maintenanceQty: 1 },
          { id: 'p3', name: 'P3.9 Outdoor LED Wall Panel', category: 'LED Screens', totalQty: 24, reservedQty: 0, assignedQty: 8, damagedQty: 1, maintenanceQty: 0 },
          { id: 'p4', name: 'Moving Head Beam 380W', category: 'Stage & Lighting', totalQty: 16, reservedQty: 0, assignedQty: 4, damagedQty: 0, maintenanceQty: 0 },
        ],
        packages: [
          {
            id: 'pp1',
            name: 'Basic Sound System Package',
            description: '4 speakers + 2 wireless mics',
            items: [
              { gearId: 'p1', quantity: 4 },
              { gearId: 'p2', quantity: 2 },
            ],
          },
          {
            id: 'pp2',
            name: 'Stage Lighting Package',
            description: '8 moving head beams for main stage',
            items: [{ gearId: 'p4', quantity: 8 }],
          },
        ],
        assignments: [],
      };

    case 'rental':
      return {
        categories: ['Lighting Bundles', 'Sound Bundles', 'Event Furniture', 'Power & Cables'],
        items: [
          { id: 'r1', name: 'Chandelier Truss Kit', category: 'Lighting Bundles', totalQty: 6, reservedQty: 0, assignedQty: 1, damagedQty: 0, maintenanceQty: 0 },
          { id: 'r2', name: 'Portable PA Speaker Pair', category: 'Sound Bundles', totalQty: 8, reservedQty: 0, assignedQty: 2, damagedQty: 0, maintenanceQty: 0 },
          { id: 'r3', name: 'LED Uplight Pack (10x)', category: 'Lighting Bundles', totalQty: 10, reservedQty: 1, assignedQty: 2, damagedQty: 0, maintenanceQty: 0 },
        ],
        packages: [
          {
            id: 'rp1',
            name: 'Lighting Equipment Bundle',
            description: 'Truss kit + LED uplights',
            items: [
              { gearId: 'r1', quantity: 2 },
              { gearId: 'r3', quantity: 2 },
            ],
          },
          {
            id: 'rp2',
            name: 'Sound Equipment Bundle',
            description: 'Portable PA speakers',
            items: [{ gearId: 'r2', quantity: 2 }],
          },
        ],
        assignments: [],
      };

    default:
      // wedding-studio
      return {
        categories: ['Cameras', 'Lenses', 'Flashes & Lighting', 'Tripods & Gimbals'],
        items: [
          { id: 'w1', name: 'DSLR / Mirrorless Camera', category: 'Cameras', totalQty: 6, reservedQty: 0, assignedQty: 2, damagedQty: 0, maintenanceQty: 0 },
          { id: 'w2', name: '24-70mm Lens', category: 'Lenses', totalQty: 6, reservedQty: 0, assignedQty: 2, damagedQty: 0, maintenanceQty: 0 },
          { id: 'w3', name: '70-200mm Lens', category: 'Lenses', totalQty: 4, reservedQty: 0, assignedQty: 1, damagedQty: 0, maintenanceQty: 0 },
          { id: 'w4', name: 'Profoto A10 Flash', category: 'Flashes & Lighting', totalQty: 8, reservedQty: 0, assignedQty: 2, damagedQty: 1, maintenanceQty: 0 },
          { id: 'w5', name: 'Carbon Fiber Tripod', category: 'Tripods & Gimbals', totalQty: 6, reservedQty: 0, assignedQty: 2, damagedQty: 0, maintenanceQty: 0 },
          { id: 'w6', name: 'DJI Ronin Gimbal', category: 'Tripods & Gimbals', totalQty: 3, reservedQty: 0, assignedQty: 1, damagedQty: 0, maintenanceQty: 0 },
        ],
        packages: [
          {
            id: 'wp1',
            name: 'Premium Wedding Photography',
            description: 'Full-day dual photographer kit',
            items: [
              { gearId: 'w1', quantity: 2 },
              { gearId: 'w2', quantity: 2 },
              { gearId: 'w3', quantity: 1 },
              { gearId: 'w4', quantity: 2 },
              { gearId: 'w5', quantity: 2 },
              { gearId: 'w6', quantity: 1 },
            ],
          },
          {
            id: 'wp2',
            name: 'Pre-Wedding Shoot Package',
            description: 'Lightweight outdoor portrait kit',
            items: [
              { gearId: 'w1', quantity: 1 },
              { gearId: 'w2', quantity: 1 },
              { gearId: 'w4', quantity: 1 },
            ],
          },
        ],
        assignments: [
          {
            id: 'wa1',
            projectOrBookingName: 'Sara & Omar Pre-Wedding',
            linkType: 'Project',
            packageName: 'Premium Wedding Photography',
            items: [
              { gearId: 'w1', gearName: 'DSLR / Mirrorless Camera', quantity: 2 },
              { gearId: 'w2', gearName: '24-70mm Lens', quantity: 2 },
              { gearId: 'w3', gearName: '70-200mm Lens', quantity: 1 },
              { gearId: 'w4', gearName: 'Profoto A10 Flash', quantity: 2 },
              { gearId: 'w5', gearName: 'Carbon Fiber Tripod', quantity: 2 },
              { gearId: 'w6', gearName: 'DJI Ronin Gimbal', quantity: 1 },
            ],
            assignedEmployee: 'Layla Mansoor',
            issueDate: '2026-12-19',
            expectedReturnDate: '2026-12-22',
            status: 'Issued',
          },
        ],
      };
  }
}

@Injectable({ providedIn: 'root' })
export class GearManagementService {
  private readonly orgContext = inject(OrgContextService);
  private readonly cache = signal<Record<string, GearStoreData>>({});

  getStore(businessId: BusinessCategory): GearStoreData {
    const companyId = this.orgContext.currentOrg().id;
    const key = gearStorageKey(companyId, businessId);
    const cached = this.cache()[key];
    if (cached) return cached;

    let loaded: GearStoreData | null = null;
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
      if (raw) loaded = JSON.parse(raw) as GearStoreData;
    } catch {
      loaded = null;
    }

    const data = loaded ?? seedForBusiness(businessId);
    this.saveStore(businessId, data);
    return data;
  }

  private saveStore(businessId: BusinessCategory, data: GearStoreData): void {
    const companyId = this.orgContext.currentOrg().id;
    const key = gearStorageKey(companyId, businessId);
    this.cache.update((c) => ({ ...c, [key]: data }));
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(data));
      }
    } catch {
      // ignore
    }
  }

  availableQty(item: GearItem): number {
    return Math.max(
      0,
      item.totalQty - item.reservedQty - item.assignedQty - item.damagedQty - item.maintenanceQty,
    );
  }

  addGearItem(businessId: BusinessCategory, item: Omit<GearItem, 'id' | 'reservedQty' | 'assignedQty' | 'damagedQty' | 'maintenanceQty'>): void {
    const store = this.getStore(businessId);
    const next: GearStoreData = {
      ...store,
      categories: store.categories.includes(item.category)
        ? store.categories
        : [...store.categories, item.category],
      items: [
        ...store.items,
        {
          ...item,
          id: `g_${Date.now()}`,
          reservedQty: 0,
          assignedQty: 0,
          damagedQty: 0,
          maintenanceQty: 0,
        },
      ],
    };
    this.saveStore(businessId, next);
  }

  addPackage(businessId: BusinessCategory, pkg: Omit<GearPackage, 'id'>): void {
    const store = this.getStore(businessId);
    this.saveStore(businessId, {
      ...store,
      packages: [...store.packages, { ...pkg, id: `pkg_${Date.now()}` }],
    });
  }

  assignPackage(
    businessId: BusinessCategory,
    payload: {
      projectOrBookingName: string;
      linkType: 'Project' | 'Booking';
      packageName: string;
      assignedEmployee: string;
      issueDate: string;
      expectedReturnDate: string;
      items: { gearId: string; gearName: string; quantity: number }[];
    },
  ): { ok: boolean; error?: string } {
    const store = this.getStore(businessId);
    // Availability check
    for (const req of payload.items) {
      if (req.quantity <= 0) continue;
      const item = store.items.find((i) => i.id === req.gearId);
      if (!item) return { ok: false, error: `Equipment "${req.gearName}" not found.` };
      const avail = this.availableQty(item);
      if (req.quantity > avail) {
        return {
          ok: false,
          error: `Insufficient "${item.name}": requested ${req.quantity}, available ${avail}.`,
        };
      }
    }

    const updatedItems = store.items.map((item) => {
      const req = payload.items.find((r) => r.gearId === item.id);
      if (!req || req.quantity <= 0) return item;
      return { ...item, assignedQty: item.assignedQty + req.quantity };
    });

    const assignment: GearAssignment = {
      id: `asg_${Date.now()}`,
      projectOrBookingName: payload.projectOrBookingName,
      linkType: payload.linkType,
      packageName: payload.packageName,
      items: payload.items.filter((i) => i.quantity > 0),
      assignedEmployee: payload.assignedEmployee,
      issueDate: payload.issueDate,
      expectedReturnDate: payload.expectedReturnDate,
      status: 'Issued',
    };

    this.saveStore(businessId, {
      ...store,
      items: updatedItems,
      assignments: [assignment, ...store.assignments],
    });
    return { ok: true };
  }

  updateAssignmentStatus(
    businessId: BusinessCategory,
    assignmentId: string,
    status: GearStatus,
  ): void {
    const store = this.getStore(businessId);
    const target = store.assignments.find((a) => a.id === assignmentId);
    if (!target) return;

    const wasReturned = target.status === 'Returned';
    const isNowReturned = status === 'Returned';

    let updatedItems = store.items;
    if (!wasReturned && isNowReturned) {
      updatedItems = store.items.map((item) => {
        const req = target.items.find((r) => r.gearId === item.id);
        if (!req) return item;
        return {
          ...item,
          assignedQty: Math.max(0, item.assignedQty - req.quantity),
        };
      });
    }

    const updatedAssignments = store.assignments.map((a) =>
      a.id === assignmentId
        ? {
            ...a,
            status,
            actualReturnDate: isNowReturned ? new Date().toISOString().slice(0, 10) : a.actualReturnDate,
          }
        : a,
    );

    this.saveStore(businessId, {
      ...store,
      items: updatedItems,
      assignments: updatedAssignments,
    });
  }
}
