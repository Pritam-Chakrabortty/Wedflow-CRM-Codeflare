import { Component, ElementRef, HostListener, computed, inject, signal, viewChild } from '@angular/core';
import {
  BusinessCategoryConfig,
  BusinessFeatureKey,
  BusinessKey,
  CommonFeatureKey,
  WorkspaceConfigService,
} from '../../services/workspace-config.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  readonly cfg = inject(WorkspaceConfigService);
  private readonly featuresPanel = viewChild<ElementRef<HTMLElement>>('featuresPanel');

  readonly businesses = this.cfg.businesses;
  readonly platformFeatures = this.cfg.commonFeatures;
  readonly enabledCount = this.cfg.enabledBusinessCount;
  readonly selectedOrg = this.cfg.selectedOrg;

  managingBusinessKey = signal<BusinessKey | null>(null);
  pendingDisableBiz = signal<BusinessCategoryConfig | null>(null);
  savedBanner = signal<string | null>(null);
  private savedTimer?: ReturnType<typeof setTimeout>;

  managingBusiness = computed(() => {
    const key = this.managingBusinessKey();
    return key ? this.businesses().find((b) => b.key === key) ?? null : null;
  });

  nextActiveFallback = computed(() => {
    const target = this.pendingDisableBiz();
    if (!target) return null;
    return this.cfg.enabledBusinesses().find((b) => b.key !== target.key) ?? null;
  });

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.managingBusinessKey.set(null);
    this.pendingDisableBiz.set(null);
  }

  openManageFeatures(key: BusinessKey): void {
    if (this.managingBusinessKey() === key) {
      this.managingBusinessKey.set(null);
      return;
    }
    this.managingBusinessKey.set(key);
    setTimeout(() => {
      this.featuresPanel()?.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 30);
  }

  onToggleBusiness(biz: BusinessCategoryConfig): void {
    const isCurrentlyActive = biz.enabled && this.cfg.activeBusiness() === biz.key;
    if (isCurrentlyActive) {
      this.pendingDisableBiz.set(biz);
      return;
    }
    this.cfg.toggleBusiness(biz.key);
    this.flashSaved(`${biz.name} ${!biz.enabled ? 'enabled' : 'disabled'}`);
  }

  confirmDisableActiveBusiness(): void {
    const biz = this.pendingDisableBiz();
    if (!biz) return;
    this.pendingDisableBiz.set(null);
    this.cfg.toggleBusiness(biz.key);
    this.flashSaved(`${biz.name} disabled`);
  }

  toggleBusinessFeature(bizKey: BusinessKey, featureKey: BusinessFeatureKey, locked?: boolean): void {
    if (locked) return;
    this.cfg.toggleBusinessFeature(bizKey, featureKey);
    this.flashSaved('Business feature configuration saved');
  }

  togglePlatformFeature(key: CommonFeatureKey, name: string): void {
    this.cfg.toggleCommonFeature(key);
    this.flashSaved(`${name} updated`);
  }

  resetDefaults(): void {
    this.cfg.resetDefaults();
    this.managingBusinessKey.set(null);
    this.pendingDisableBiz.set(null);
    this.flashSaved('Restored default configuration');
  }

  private flashSaved(message: string): void {
    this.savedBanner.set(message);
    clearTimeout(this.savedTimer);
    this.savedTimer = setTimeout(() => this.savedBanner.set(null), 2600);
  }
}
