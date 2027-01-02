import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideDynamicIcon, LucideLayoutGrid } from '@lucide/angular';
import { WORKSPACE_LIST } from '../../core/config/workspace-meta';
import {
  BUSINESS_FEATURES_MAP,
  GEAR_SUPPORTED_BUSINESSES,
} from '../../core/models/company-config.models';
import {
  BUSINESS_CATEGORIES,
  NAV_SECTIONS,
  type BusinessCategory,
  type NavItem,
  type NavSection,
} from '../../core/navigation/nav.config';
import { OrgContextService } from '../../core/services/org-context.service';
import { SearchService, type SearchResult } from '../../core/services/search.service';
import { AuthService } from '../../core/services/auth.service';
import { BreadcrumbComponent } from '../../shared/components/breadcrumb/breadcrumb';

interface ShellNotification {
  id: string;
  icon: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

const MOCK_NOTIFICATIONS: ShellNotification[] = [
  { id: 'n1', icon: 'calendar-check', title: 'Booking confirmed', body: 'Nora & Fahad — Palace Wedding · Dec 28', time: '12m', unread: true },
  { id: 'n2', icon: 'credit-card', title: 'Payment received', body: 'AED 12,500 from Lumen Retail Group', time: '2h', unread: true },
  { id: 'n3', icon: 'user-round-search', title: 'New enquiry', body: 'Wedding package inquiry via website', time: '5h', unread: true },
  { id: 'n4', icon: 'file-text', title: 'Contract signed', body: 'Lumina Productions · QT-2044', time: '1d', unread: false },
  { id: 'n5', icon: 'images', title: 'Gallery ready', body: 'Sara & Omar pre-wedding shoot — 48 photos', time: '1d', unread: false },
];

@Component({
  selector: 'wf-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideDynamicIcon, BreadcrumbComponent],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected readonly orgContext = inject(OrgContextService);
  protected readonly searchService = inject(SearchService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly user = this.auth.user;

  /* ---------- Sidebar ---------- */

  /**
   * Static sections filtered by enabled common features + dynamic
   * Business Workspace section showing only enabled features.
   */
  protected readonly sections = computed<NavSection[]>(() => {
    const activeCat = this.orgContext.activeCategory();

    const mapCommonId = (sectionId: string): string | null => {
      if (sectionId === 'crm') return 'crm';
      if (sectionId === 'operations') return 'bookings';
      if (sectionId === 'finance') return 'finance';
      if (sectionId === 'team') return 'team';
      if (sectionId === 'communication') return 'communication';
      return null;
    };

    const filteredStatic = NAV_SECTIONS.filter((s) => s.id !== 'admin')
      .map((section) => {
        const commonKey = mapCommonId(section.id);
        if (commonKey && !this.orgContext.isCommonFeatureEnabled(commonKey)) {
          return { ...section, items: [] };
        }
        const items = section.items.filter((item) => {
          if (item.id === 'bookings' && !this.orgContext.isCommonFeatureEnabled('bookings')) return false;
          if (item.id === 'projects' && !this.orgContext.isCommonFeatureEnabled('projects')) return false;
          if (item.id === 'calendar' && !this.orgContext.isCommonFeatureEnabled('calendar')) return false;
          if (item.id === 'documents' && !this.orgContext.isCommonFeatureEnabled('documents')) return false;
          return true;
        });
        return { ...section, items };
      })
      .filter((s) => s.items.length > 0);

    const moduleItems: NavItem[] = activeCat
      ? (BUSINESS_FEATURES_MAP[activeCat] ?? [])
          .filter((f) => this.orgContext.isFeatureEnabled(activeCat, f.id))
          .map((f) => {
            const prefix = WORKSPACE_LIST.find((w) => w.category === activeCat)?.routePrefix ?? activeCat;
            const route =
              f.id === 'dashboard'
                ? `/${prefix}`
                : f.id === 'gear-management' && GEAR_SUPPORTED_BUSINESSES.includes(activeCat)
                  ? `/${prefix}/gear-management`
                  : `/${prefix}/feature/${f.id}`;
            return {
              id: `${activeCat}-${f.id}`,
              label: f.label,
              icon: BUSINESS_CATEGORIES.find((c) => c.id === activeCat)?.icon ?? LucideLayoutGrid.icon,
              route,
              scopes: 'common' as const,
            };
          })
      : [];

    const adminSection: NavSection = {
      id: 'admin',
      label: 'Settings',
      items: [
        {
          id: 'business-features',
          label: 'Business & Feature Management',
          icon: LucideLayoutGrid.icon,
          route: '/settings/business-features',
          scopes: 'common',
        },
      ],
    };

    return moduleItems.length > 0
      ? [
          ...filteredStatic,
          { id: 'business-modules', label: 'Business Workspace', items: moduleItems },
          adminSection,
        ]
      : [...filteredStatic, adminSection];
  });

  protected readonly collapsed = signal(false);
  protected readonly mobileOpen = signal(false);

  /* ---------- Topbar dropdowns ---------- */

  protected readonly searchOpen = signal(false);
  protected readonly notificationsOpen = signal(false);
  protected readonly profileOpen = signal(false);
  protected readonly orgMenuOpen = signal(false);
  protected readonly categoryMenuOpen = signal(false);
  protected readonly unitMenuOpen = signal(false);

  protected readonly notifications = signal<ShellNotification[]>(MOCK_NOTIFICATIONS);
  protected readonly unreadCount = computed(
    () => this.notifications().filter((n) => n.unread).length,
  );

  protected readonly searchResults = this.searchService.results;
  protected readonly searchQuery = this.searchService.query;

  /* ---------- Category / unit labels ---------- */

  protected readonly activeCategoryLabel = computed(() => {
    const cat = this.orgContext.activeCategory();
    if (!cat) return 'All Businesses';
    return (
      BUSINESS_CATEGORIES.find((c) => c.id === cat)?.label ?? 'All Businesses'
    );
  });

  protected readonly activeUnitLabel = computed(() => {
    const unit = this.orgContext.activeUnit();
    return unit ?? 'All Units';
  });

  protected readonly showUnitSwitcher = computed(
    () => this.orgContext.activeCategory() !== null && this.orgContext.unitsForActiveCategory().length > 0,
  );

  /* ---------- Actions ---------- */

  protected toggleSidebar(): void {
    this.collapsed.update((v) => !v);
  }

  protected toggleMobile(): void {
    this.mobileOpen.update((v) => !v);
  }

  protected closeMobile(): void {
    this.mobileOpen.set(false);
  }

  protected toggleSearch(): void {
    this.searchOpen.update((v) => !v);
    if (!this.searchOpen()) this.searchService.clear();
  }

  protected onSearchInput(value: string): void {
    this.searchService.setQuery(value);
  }

  protected selectResult(result: SearchResult): void {
    this.searchService.clear();
    this.searchOpen.set(false);
    void this.router.navigateByUrl(result.route);
    this.closeMobile();
  }

  protected toggleNotifications(): void {
    this.notificationsOpen.update((v) => !v);
    this.closeOthers('notifications');
  }

  protected markAllRead(): void {
    this.notifications.update((list) => list.map((n) => ({ ...n, unread: false })));
  }

  protected toggleProfile(): void {
    this.profileOpen.update((v) => !v);
    this.closeOthers('profile');
  }

  protected toggleOrgMenu(): void {
    this.orgMenuOpen.update((v) => !v);
    this.closeOthers('org');
  }

  protected toggleCategoryMenu(): void {
    this.categoryMenuOpen.update((v) => !v);
    this.closeOthers('category');
  }

  protected toggleUnitMenu(): void {
    this.unitMenuOpen.update((v) => !v);
    this.closeOthers('unit');
  }

  private closeOthers(except: string): void {
    if (except !== 'notifications') this.notificationsOpen.set(false);
    if (except !== 'profile') this.profileOpen.set(false);
    if (except !== 'org') this.orgMenuOpen.set(false);
    if (except !== 'category') this.categoryMenuOpen.set(false);
    if (except !== 'unit') this.unitMenuOpen.set(false);
  }

  protected selectOrg(orgId: string): void {
    this.orgContext.switchOrg(orgId);
    this.orgMenuOpen.set(false);
  }

  protected selectCategory(category: BusinessCategory | null): void {
    this.orgContext.selectCategory(category);
    this.categoryMenuOpen.set(false);
    this.unitMenuOpen.set(false);
  }

  protected selectUnit(unit: string | null): void {
    this.orgContext.selectUnit(unit);
    this.unitMenuOpen.set(false);
  }

  protected logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
