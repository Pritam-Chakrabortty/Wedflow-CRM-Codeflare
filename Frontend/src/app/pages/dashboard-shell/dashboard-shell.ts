import { Component, viewChild, OnInit, inject, computed, signal } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Sidebar } from '../../components/sidebar/sidebar';
import { CrmBreadcrumb } from '../../components/crm-breadcrumb/crm-breadcrumb';
import { Auth } from '../../services/auth';
import {
  BusinessKey,
  OrgOption,
  WorkspaceConfigService,
} from '../../services/workspace-config.service';

@Component({
  selector: 'app-dashboard-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Sidebar, CrmBreadcrumb],
  templateUrl: './dashboard-shell.html',
  styleUrl: './dashboard-shell.scss',
})
export class DashboardShell implements OnInit {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  readonly cfg = inject(WorkspaceConfigService);
  sidebar = viewChild(Sidebar);

  readonly organizations = this.cfg.organizations;
  readonly selectedOrg = this.cfg.selectedOrg;
  readonly enabledBusinesses = this.cfg.enabledBusinesses;
  readonly activeBusiness = this.cfg.activeBusiness;
  readonly activeBusinessLabel = this.cfg.activeBusinessLabel;
  readonly hasAnyBusinessEnabled = this.cfg.hasAnyBusinessEnabled;

  readonly units: string[] = ['All Units', 'Kolkata HQ', 'Mumbai Unit', 'Destination Team'];

  selectedUnit = signal<string>('All Units');
  searchQuery = signal<string>('');

  orgMenuOpen = signal(false);
  categoryMenuOpen = signal(false);
  unitMenuOpen = signal(false);
  userMenuOpen = signal(false);

  isDarkMode = false;

  ngOnInit(): void {
    const savedTheme = localStorage.getItem('wedflow_theme');
    this.isDarkMode = savedTheme === 'dark';
    document.documentElement.classList.toggle('light', !this.isDarkMode);
  }

  toggleMobileSidebar(): void {
    const sidebar = this.sidebar();
    if (sidebar) {
      sidebar.isMobileOpen = !sidebar.isMobileOpen;
    }
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    document.documentElement.classList.toggle('light', !this.isDarkMode);
    localStorage.setItem('wedflow_theme', this.isDarkMode ? 'dark' : 'light');
  }

  closeAllMenus(): void {
    this.orgMenuOpen.set(false);
    this.categoryMenuOpen.set(false);
    this.unitMenuOpen.set(false);
    this.userMenuOpen.set(false);
  }

  toggleOrgMenu(): void {
    const next = !this.orgMenuOpen();
    this.closeAllMenus();
    this.orgMenuOpen.set(next);
  }

  selectOrg(org: OrgOption): void {
    this.cfg.selectOrg(org.id);
    this.orgMenuOpen.set(false);
  }

  toggleCategoryMenu(): void {
    const next = !this.categoryMenuOpen();
    this.closeAllMenus();
    this.categoryMenuOpen.set(next);
  }

  selectCategory(cat: 'all' | BusinessKey): void {
    this.cfg.setActiveBusiness(cat);
    this.categoryMenuOpen.set(false);
  }

  toggleUnitMenu(): void {
    const next = !this.unitMenuOpen();
    this.closeAllMenus();
    this.unitMenuOpen.set(next);
  }

  selectUnit(unit: string): void {
    this.selectedUnit.set(unit);
    this.unitMenuOpen.set(false);
  }

  toggleUserMenu(): void {
    const next = !this.userMenuOpen();
    this.closeAllMenus();
    this.userMenuOpen.set(next);
  }

  logout(): void {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }

  currentUser = computed(() => this.auth.getUser());

  userName = computed(() => {
    const user = this.currentUser();
    if (!user) return 'User';
    return (
      user.staff_name ||
      `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
      user.email?.split('@')[0] ||
      'User'
    );
  });

  userInitial = computed(() => this.userName().charAt(0).toUpperCase() || 'U');
}
