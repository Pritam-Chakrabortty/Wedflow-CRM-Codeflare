import { Injectable, computed, signal } from '@angular/core';
import {
  BUSINESS_MODULES,
  type BusinessCategory,
} from '../navigation/nav.config';
import type { TeamInvite, TeamRole } from '../models/auth.models';

export interface OnboardingStep {
  id: string;
  label: string;
  path: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  { id: 'org', label: 'Organisation', path: 'org-setup' },
  { id: 'categories', label: 'Businesses', path: 'categories' },
  { id: 'units', label: 'Units', path: 'units' },
  { id: 'modules', label: 'Modules', path: 'modules' },
  { id: 'team', label: 'Team', path: 'team' },
  { id: 'complete', label: 'Done', path: 'complete' },
];

/**
 * Wizard state for organisation onboarding.
 * In-memory for now — will be persisted via API later.
 */
@Injectable({ providedIn: 'root' })
export class OnboardingService {
  readonly organizationName = signal('');
  readonly selectedCategories = signal<BusinessCategory[]>([]);
  /** Business unit names keyed by category. */
  readonly units = signal<Partial<Record<BusinessCategory, string[]>>>({});
  /** Enabled module ids keyed by category (defaults to all). */
  readonly enabledModules = signal<Partial<Record<BusinessCategory, string[]>>>({});
  readonly teamInvites = signal<TeamInvite[]>([]);

  readonly stepIndex = signal(0);
  readonly completed = signal(false);

  readonly progress = computed(() => {
    const total = ONBOARDING_STEPS.length - 1; // 'complete' is terminal
    return Math.round((Math.min(this.stepIndex(), total) / total) * 100);
  });

  /* ---------- Categories ---------- */

  isCategorySelected(category: BusinessCategory): boolean {
    return this.selectedCategories().includes(category);
  }

  toggleCategory(category: BusinessCategory): void {
    this.selectedCategories.update((cats) =>
      cats.includes(category) ? cats.filter((c) => c !== category) : [...cats, category],
    );
    // Reset per-category state when deselected
    if (!this.isCategorySelected(category)) {
      this.units.update((u) => ({ ...u, [category]: [] }));
      this.enabledModules.update((m) => ({ ...m, [category]: undefined }));
    }
  }

  /* ---------- Business units ---------- */

  unitNames(category: BusinessCategory): string[] {
    return this.units()[category] ?? [];
  }

  addUnit(category: BusinessCategory, name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    const existing = this.unitNames(category);
    if (existing.some((u) => u.toLowerCase() === trimmed.toLowerCase())) return;
    this.units.update((u) => ({ ...u, [category]: [...existing, trimmed] }));
  }

  removeUnit(category: BusinessCategory, name: string): void {
    this.units.update((u) => ({
      ...u,
      [category]: (u[category] ?? []).filter((n) => n !== name),
    }));
  }

  /* ---------- Modules ---------- */

  modulesFor(category: BusinessCategory) {
    return BUSINESS_MODULES[category] ?? [];
  }

  isModuleEnabled(category: BusinessCategory, moduleId: string): boolean {
    const enabled = this.enabledModules()[category];
    if (!enabled) return true; // default: all enabled
    return enabled.includes(moduleId);
  }

  toggleModule(category: BusinessCategory, moduleId: string): void {
    const all = this.modulesFor(category).map((m) => m.id);
    const current = this.enabledModules()[category] ?? all;
    const next = current.includes(moduleId)
      ? current.filter((id) => id !== moduleId)
      : [...current, moduleId];
    this.enabledModules.update((m) => ({ ...m, [category]: next }));
  }

  enabledModuleCount(category: BusinessCategory): number {
    return this.modulesFor(category).filter((m) => this.isModuleEnabled(category, m.id)).length;
  }

  /* ---------- Team ---------- */

  addInvite(email: string, name: string | undefined, role: TeamRole): boolean {
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return false;
    if (this.teamInvites().some((i) => i.email === trimmed)) return false;
    this.teamInvites.update((list) => [
      ...list,
      {
        id: 'inv_' + Math.random().toString(36).slice(2, 8),
        email: trimmed,
        name: name?.trim() || undefined,
        role,
        status: 'pending',
        sentAt: new Date(),
      },
    ]);
    return true;
  }

  removeInvite(id: string): void {
    this.teamInvites.update((list) => list.filter((i) => i.id !== id));
  }

  /* ---------- Step gating ---------- */

  canProceed(stepId: string): boolean {
    switch (stepId) {
      case 'org':
        return this.organizationName().trim().length >= 2;
      case 'categories':
        return this.selectedCategories().length > 0;
      case 'units':
        return this.selectedCategories().every(
          (c) => this.unitNames(c).length > 0,
        );
      case 'modules':
        return this.selectedCategories().every(
          (c) => this.enabledModuleCount(c) > 0,
        );
      case 'team':
        return true; // invitations are optional
      default:
        return true;
    }
  }

  goToStep(index: number): void {
    this.stepIndex.set(Math.max(0, Math.min(index, ONBOARDING_STEPS.length - 1)));
  }

  reset(): void {
    this.organizationName.set('');
    this.selectedCategories.set([]);
    this.units.set({});
    this.enabledModules.set({});
    this.teamInvites.set([]);
    this.stepIndex.set(0);
    this.completed.set(false);
  }
}
