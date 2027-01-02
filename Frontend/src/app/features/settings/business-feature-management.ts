import { Component, computed, inject, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import {
  BUSINESS_CATEGORIES,
  type BusinessCategory,
} from '../../core/navigation/nav.config';
import {
  BUSINESS_FEATURES_MAP,
  COMMON_FEATURES,
  GEAR_SUPPORTED_BUSINESSES,
} from '../../core/models/company-config.models';
import { OrgContextService } from '../../core/services/org-context.service';

@Component({
  selector: 'wf-business-feature-management',
  imports: [LucideDynamicIcon],
  template: `
    <div class="bfm-page">
      <header class="bfm-header">
        <div>
          <h1>Business &amp; Feature Management</h1>
          <p class="subtitle">
            Customize which businesses and features are active for
            <strong>{{ orgContext.currentOrg().name }}</strong>.
            Disabling a business or feature hides it from navigation and blocks direct access while preserving all existing data.
          </p>
        </div>
        <button type="button" class="btn-secondary" (click)="orgContext.resetCurrentCompanyConfig()">
          Reset Defaults
        </button>
      </header>

      <!-- Section 1: Selected Businesses -->
      <section class="bfm-section">
        <div class="section-head">
          <h2>Business Categories</h2>
          <span class="badge">{{ orgContext.enabledCategories().length }} of 6 enabled</span>
        </div>

        <div class="business-grid">
          @for (biz of categories; track biz.id) {
            @let enabled = orgContext.isBusinessEnabled(biz.id);
            @let active = managingBusiness() === biz.id;
            <div class="biz-card" [class.disabled]="!enabled" [class.managing]="active">
              <div class="biz-card-top">
                <div class="biz-icon" [style.background]="biz.accentSoft" [style.color]="biz.accent">
                  <svg [lucideIcon]="biz.icon" [size]="20" />
                </div>
                <label class="switch" [attr.aria-label]="'Toggle ' + biz.label">
                  <input
                    type="checkbox"
                    [checked]="enabled"
                    (change)="onToggleBusiness(biz.id, $event)"
                  />
                  <span class="slider"></span>
                </label>
              </div>

              <h3>{{ biz.label }}</h3>
              <p class="biz-desc">{{ biz.description }}</p>

              <div class="biz-card-footer">
                <span class="status-pill" [class.on]="enabled">
                  {{ enabled ? 'Enabled' : 'Disabled' }}
                </span>
                <button
                  type="button"
                  class="btn-manage"
                  [disabled]="!enabled"
                  (click)="openManageFeatures(biz.id)"
                >
                  Manage Features
                </button>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Section 2: Manage Features Panel (when a business is selected) -->
      @if (managingBusiness(); as bizId) {
        @let bizMeta = getBusinessMeta(bizId);
        <section class="bfm-section features-panel">
          <div class="section-head">
            <div class="panel-title">
              @if (bizMeta) {
                <span class="mini-icon" [style.background]="bizMeta.accentSoft" [style.color]="bizMeta.accent">
                  <svg [lucideIcon]="bizMeta.icon" [size]="16" />
                </span>
              }
              <div>
                <h2>{{ bizMeta?.label }} — Features</h2>
                <p class="subtitle-sm">
                  Changes apply only to {{ bizMeta?.label }}. Dashboard is always enabled.
                </p>
              </div>
            </div>
            <button type="button" class="btn-secondary" (click)="managingBusiness.set(null)">
              Close
            </button>
          </div>

          <div class="feature-list">
            @for (feat of getFeaturesFor(bizId); track feat.id) {
              @let isOn = orgContext.isFeatureEnabled(bizId, feat.id);
              <div class="feature-row" [class.locked]="feat.locked">
                <div class="feature-info">
                  <span class="feature-name">{{ feat.label }}</span>
                  @if (feat.locked) {
                    <span class="lock-badge">Always Enabled</span>
                  }
                  @if (feat.id === 'gear-management') {
                    <span class="gear-badge">Equipment &amp; Packages</span>
                  }
                </div>
                <label class="switch">
                  <input
                    type="checkbox"
                    [checked]="isOn"
                    [disabled]="!!feat.locked"
                    (change)="onToggleFeature(bizId, feat.id, $event)"
                  />
                  <span class="slider"></span>
                </label>
              </div>
            }
          </div>
        </section>
      }

      <!-- Section 3: Common Platform Features -->
      <section class="bfm-section">
        <div class="section-head">
          <div>
            <h2>Common Platform Features</h2>
            <p class="subtitle-sm">
              Shared modules available across all enabled businesses.
            </p>
          </div>
        </div>

        @if (!orgContext.isCommonFeatureEnabled('projects') && !orgContext.isCommonFeatureEnabled('bookings')) {
          <div class="dependency-banner">
            <strong>Dependency Notice:</strong> Both <em>Projects</em> and <em>Bookings</em> are currently disabled.
            Gear Management assignments require at least one of them to be enabled.
          </div>
        }

        <div class="common-grid">
          @for (cf of commonFeatures; track cf.id) {
            @let isOn = orgContext.isCommonFeatureEnabled(cf.id);
            <div class="common-card" [class.disabled]="!isOn">
              <div class="common-info">
                <h4>{{ cf.label }}</h4>
                <p>{{ cf.description }}</p>
              </div>
              <label class="switch">
                <input
                  type="checkbox"
                  [checked]="isOn"
                  (change)="onToggleCommon(cf.id, $event)"
                />
                <span class="slider"></span>
              </label>
            </div>
          }
        </div>
      </section>
    </div>
  `,
  styles: `
    .bfm-page {
      display: flex;
      flex-direction: column;
      gap: 24px;
      padding: 4px 0 32px;
    }
    .bfm-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      flex-wrap: wrap;
    }
    .bfm-header h1 {
      margin: 0 0 6px;
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--wf-ink, #1f2421);
    }
    .subtitle {
      margin: 0;
      color: var(--wf-muted, #636b66);
      font-size: 0.9rem;
      max-width: 720px;
    }
    .subtitle-sm {
      margin: 2px 0 0;
      color: var(--wf-muted, #636b66);
      font-size: 0.82rem;
    }
    .bfm-section {
      background: var(--wf-surface, #ffffff);
      border: 1px solid var(--wf-border, #e5e7eb);
      border-radius: 14px;
      padding: 20px;
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      gap: 12px;
    }
    .section-head h2 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 600;
    }
    .badge {
      background: #f3f4f6;
      color: #374151;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
    }
    .business-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 16px;
    }
    .biz-card {
      border: 1px solid var(--wf-border, #e5e7eb);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: #fff;
      transition: border-color 0.15s, opacity 0.15s;
    }
    .biz-card.disabled {
      opacity: 0.68;
      background: #fafafa;
    }
    .biz-card.managing {
      border-color: var(--wf-accent, #8a6d3b);
      box-shadow: 0 0 0 2px rgba(138, 109, 59, 0.14);
    }
    .biz-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .biz-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: grid;
      place-items: center;
    }
    .biz-card h3 {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
    }
    .biz-desc {
      margin: 0;
      font-size: 0.83rem;
      color: var(--wf-muted, #636b66);
      flex: 1;
    }
    .biz-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 8px;
      border-top: 1px solid #f1f5f9;
    }
    .status-pill {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 999px;
      background: #f3f4f6;
      color: #6b7280;
    }
    .status-pill.on {
      background: #dcfce7;
      color: #166534;
    }
    .btn-manage {
      border: 1px solid var(--wf-border, #d1d5db);
      background: #fff;
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-manage:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .btn-secondary {
      border: 1px solid var(--wf-border, #d1d5db);
      background: #fff;
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 0.83rem;
      font-weight: 600;
      cursor: pointer;
    }
    .panel-title {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .mini-icon {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: grid;
      place-items: center;
    }
    .feature-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 10px;
    }
    .feature-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      background: #fff;
    }
    .feature-row.locked {
      background: #f9fafb;
    }
    .feature-info {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .feature-name {
      font-size: 0.88rem;
      font-weight: 500;
    }
    .lock-badge, .gear-badge {
      font-size: 0.7rem;
      padding: 2px 6px;
      border-radius: 6px;
      font-weight: 600;
    }
    .lock-badge {
      background: #e5e7eb;
      color: #374151;
    }
    .gear-badge {
      background: #fef3c7;
      color: #92400e;
    }
    .common-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 12px;
    }
    .common-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 14px;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
    }
    .common-card.disabled {
      opacity: 0.65;
      background: #fafafa;
    }
    .common-info h4 {
      margin: 0 0 3px;
      font-size: 0.92rem;
      font-weight: 600;
    }
    .common-info p {
      margin: 0;
      font-size: 0.78rem;
      color: var(--wf-muted, #636b66);
    }
    .dependency-banner {
      background: #fffbeb;
      border: 1px solid #fde68a;
      color: #92400e;
      padding: 10px 14px;
      border-radius: 10px;
      font-size: 0.84rem;
      margin-bottom: 14px;
    }
    /* Toggle switch */
    .switch {
      position: relative;
      display: inline-block;
      width: 40px;
      height: 22px;
      flex-shrink: 0;
    }
    .switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }
    .slider {
      position: absolute;
      cursor: pointer;
      inset: 0;
      background-color: #d1d5db;
      transition: 0.2s;
      border-radius: 22px;
    }
    .slider:before {
      position: absolute;
      content: '';
      height: 16px;
      width: 16px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      transition: 0.2s;
      border-radius: 50%;
    }
    input:checked + .slider {
      background-color: #16a34a;
    }
    input:disabled + .slider {
      opacity: 0.55;
      cursor: not-allowed;
    }
    input:checked + .slider:before {
      transform: translateX(18px);
    }
  `,
})
export class BusinessFeatureManagementPage {
  protected readonly orgContext = inject(OrgContextService);
  protected readonly categories = BUSINESS_CATEGORIES;
  protected readonly commonFeatures = COMMON_FEATURES;
  protected readonly gearSupported = GEAR_SUPPORTED_BUSINESSES;

  protected readonly managingBusiness = signal<BusinessCategory | null>(null);

  protected getBusinessMeta(id: BusinessCategory) {
    return BUSINESS_CATEGORIES.find((b) => b.id === id);
  }

  protected getFeaturesFor(id: BusinessCategory) {
    return BUSINESS_FEATURES_MAP[id] ?? [];
  }

  protected openManageFeatures(id: BusinessCategory): void {
    this.managingBusiness.set(id);
  }

  protected onToggleBusiness(id: BusinessCategory, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.orgContext.toggleBusiness(id, checked);
    if (!checked && this.managingBusiness() === id) {
      this.managingBusiness.set(null);
    }
  }

  protected onToggleFeature(
    bizId: BusinessCategory,
    featureId: string,
    event: Event,
  ): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.orgContext.toggleBusinessFeature(bizId, featureId, checked);
  }

  protected onToggleCommon(featureId: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.orgContext.toggleCommonFeature(featureId, checked);
  }
}
