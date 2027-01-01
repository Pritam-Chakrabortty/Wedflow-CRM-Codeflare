import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { Auth } from '../../services/auth';
import {
  BusinessFeatureKey,
  CommonFeatureKey,
  WorkspaceConfigService,
} from '../../services/workspace-config.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  private auth = inject(Auth);
  private router = inject(Router);
  readonly cfg = inject(WorkspaceConfigService);

  isMobileOpen = false;
  isCollapsed = false;

  readonly hasAnyBusiness = this.cfg.hasAnyBusinessEnabled;
  readonly activeBusinessLabel = this.cfg.activeBusinessLabel;
  readonly activeBusinessFeatures = computed(() => this.cfg.activeBusinessFeatures());

  showCommon(key: CommonFeatureKey): boolean {
    return this.cfg.hasAnyBusinessEnabled() && this.cfg.isCommonEnabled(key);
  }

  showBizFeature(key: BusinessFeatureKey): boolean {
    return this.cfg.hasAnyBusinessEnabled() && this.cfg.isBusinessFeatureEnabled(key);
  }

  toggleCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }

  closeMobileSidebar() {
    this.isMobileOpen = false;
  }

  currentUser = computed(() => this.auth.getUser());

  userName = computed(() => {
    const user = this.currentUser();
    if (!user) return 'User';
    const staff = user.staffName || user.staff_name;
    if (staff) return staff;
    const first = user.firstName || user.first_name || '';
    const last = user.lastName || user.last_name || '';
    const fullName = `${first} ${last}`.trim();
    if (fullName) return fullName;
    if (user.email) {
      const emailPrefix = user.email.split('@')[0];
      return emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1);
    }
    return 'User';
  });

  userRole = computed(() => {
    const role = this.currentUser()?.role;
    if (!role) return 'User';
    if (role.toLowerCase() === 'admin') return 'Administrator';
    return role.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
  });

  userInitial = computed(() => {
    const name = this.userName();
    return name ? name.charAt(0).toUpperCase() : 'U';
  });

  logout(): void {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }
}
