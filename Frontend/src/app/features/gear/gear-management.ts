import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import type { BusinessCategory } from '../../core/navigation/nav.config';
import { BUSINESS_CATEGORIES } from '../../core/navigation/nav.config';
import {
  GearManagementService,
  type GearPackage,
  type GearStatus,
} from '../../core/services/gear-management.service';
import { OrgContextService } from '../../core/services/org-context.service';

type GearTab = 'inventory' | 'packages' | 'assign' | 'tracking';

@Component({
  selector: 'wf-gear-management',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="gear-page">
      <header class="gear-header">
        <div>
          <span class="eyebrow">{{ businessLabel() }} · Equipment System</span>
          <h1>Gear Management</h1>
          <p class="subtitle">
            Manage equipment catalogue, reusable gear packages, bulk project assignments, and issue/return tracking.
          </p>
        </div>
      </header>

      <nav class="gear-tabs">
        <button type="button" [class.active]="tab() === 'inventory'" (click)="tab.set('inventory')">
          Catalogue &amp; Inventory
        </button>
        <button type="button" [class.active]="tab() === 'packages'" (click)="tab.set('packages')">
          Gear Packages
        </button>
        <button type="button" [class.active]="tab() === 'assign'" (click)="tab.set('assign')">
          Package-Based Assignment
        </button>
        <button type="button" [class.active]="tab() === 'tracking'" (click)="tab.set('tracking')">
          Issue, Return &amp; History ({{ store().assignments.length }})
        </button>
      </nav>

      <!-- TAB 1: Catalogue & Inventory -->
      @if (tab() === 'inventory') {
        <section class="panel">
          <div class="panel-head">
            <h2>Equipment Inventory</h2>
            <button type="button" class="btn-primary" (click)="showAddGear.set(!showAddGear())">
              {{ showAddGear() ? 'Cancel' : '+ Add Equipment' }}
            </button>
          </div>

          @if (showAddGear()) {
            <form class="inline-form" (ngSubmit)="addGear()">
              <input type="text" [(ngModel)]="newGearName" name="gName" placeholder="Equipment name" required />
              <input type="text" [(ngModel)]="newGearCategory" name="gCat" placeholder="Category (e.g. Cameras)" required />
              <input type="number" [(ngModel)]="newGearQty" name="gQty" min="1" placeholder="Qty" required />
              <button type="submit" class="btn-primary">Save</button>
            </form>
          }

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Equipment</th>
                  <th>Category</th>
                  <th>Total</th>
                  <th>Available</th>
                  <th>Reserved</th>
                  <th>Assigned</th>
                  <th>Damaged</th>
                  <th>Maintenance</th>
                </tr>
              </thead>
              <tbody>
                @for (item of store().items; track item.id) {
                  <tr>
                    <td><strong>{{ item.name }}</strong></td>
                    <td><span class="cat-pill">{{ item.category }}</span></td>
                    <td>{{ item.totalQty }}</td>
                    <td class="avail">{{ gearService.availableQty(item) }}</td>
                    <td>{{ item.reservedQty }}</td>
                    <td>{{ item.assignedQty }}</td>
                    <td class="warn">{{ item.damagedQty }}</td>
                    <td>{{ item.maintenanceQty }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }

      <!-- TAB 2: Gear Packages -->
      @if (tab() === 'packages') {
        <section class="panel">
          <div class="panel-head">
            <h2>Reusable Gear Packages</h2>
          </div>
          <div class="pkg-grid">
            @for (pkg of store().packages; track pkg.id) {
              <div class="pkg-card">
                <h3>{{ pkg.name }}</h3>
                <p class="pkg-desc">{{ pkg.description }}</p>
                <ul class="pkg-items">
                  @for (pi of pkg.items; track pi.gearId) {
                    <li>
                      <span>{{ getGearName(pi.gearId) }}</span>
                      <strong>× {{ pi.quantity }}</strong>
                    </li>
                  }
                </ul>
                <button type="button" class="btn-primary full" (click)="startAssignFromPackage(pkg)">
                  Assign Package to Project
                </button>
              </div>
            }
          </div>
        </section>
      }

      <!-- TAB 3: Package-Based Assignment -->
      @if (tab() === 'assign') {
        <section class="panel">
          <h2>Package-Based Gear Assignment</h2>

          @if (!canAssign()) {
            <div class="dependency-box">
              <strong>Projects and Bookings are both disabled.</strong>
              Gear Management assignments must be linked to a Project or Booking.
              Please enable <em>Projects</em> or <em>Bookings</em> in
              <a routerLink="/settings/business-features">Business &amp; Feature Management</a>.
            </div>
          } @else {
            <div class="assign-form">
              <div class="form-row">
                <label>
                  Select Gear Package
                  <select [ngModel]="selectedPkgId()" (ngModelChange)="onSelectPackage($event)">
                    <option value="">-- Choose a package --</option>
                    @for (pkg of store().packages; track pkg.id) {
                      <option [value]="pkg.id">{{ pkg.name }}</option>
                    }
                  </select>
                </label>

                <label>
                  Link Type
                  <select [(ngModel)]="linkType">
                    @if (orgContext.isCommonFeatureEnabled('projects')) {
                      <option value="Project">Project</option>
                    }
                    @if (orgContext.isCommonFeatureEnabled('bookings')) {
                      <option value="Booking">Booking</option>
                    }
                  </select>
                </label>

                <label>
                  Project / Booking Name
                  <input type="text" [(ngModel)]="projectName" placeholder="e.g. Sara & Omar Wedding" />
                </label>
              </div>

              <div class="form-row">
                <label>
                  Assigned Employee / Crew Lead
                  <input type="text" [(ngModel)]="assignedEmployee" placeholder="e.g. Tariq Hassan" />
                </label>
                <label>
                  Issue Date
                  <input type="date" [(ngModel)]="issueDate" />
                </label>
                <label>
                  Expected Return Date
                  <input type="date" [(ngModel)]="expectedReturnDate" />
                </label>
              </div>

              @if (draftItems().length > 0) {
                <h3>Package Equipment &amp; Availability Check</h3>
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Equipment</th>
                        <th>Available</th>
                        <th>Assign Quantity</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (di of draftItems(); track di.gearId) {
                        @let avail = getAvailableById(di.gearId);
                        <tr>
                          <td>{{ di.gearName }}</td>
                          <td>{{ avail }}</td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              [max]="avail"
                              [ngModel]="di.quantity"
                              (ngModelChange)="updateDraftQty(di.gearId, $event)"
                              class="qty-input"
                            />
                          </td>
                          <td>
                            @if (di.quantity <= avail) {
                              <span class="status-ok">Available</span>
                            } @else {
                              <span class="status-err">Conflict (only {{ avail }} free)</span>
                            }
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }

              @if (assignError()) {
                <div class="error-msg">{{ assignError() }}</div>
              }
              @if (assignSuccess()) {
                <div class="success-msg">{{ assignSuccess() }}</div>
              }

              <div class="form-actions">
                <button type="button" class="btn-primary" (click)="confirmAssignment()">
                  Confirm Bulk Assignment
                </button>
              </div>
            </div>
          }
        </section>
      }

      <!-- TAB 4: Issue, Return & History -->
      @if (tab() === 'tracking') {
        <section class="panel">
          <h2>Gear Issue, Return &amp; Assignment History</h2>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Project / Booking</th>
                  <th>Package</th>
                  <th>Employee</th>
                  <th>Issue Date</th>
                  <th>Expected Return</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (asg of store().assignments; track asg.id) {
                  <tr>
                    <td>
                      <strong>{{ asg.projectOrBookingName }}</strong>
                      <div class="sub">{{ asg.linkType }} · {{ asg.items.length }} items</div>
                    </td>
                    <td>{{ asg.packageName }}</td>
                    <td>{{ asg.assignedEmployee }}</td>
                    <td>{{ asg.issueDate }}</td>
                    <td>{{ asg.expectedReturnDate }}</td>
                    <td><span class="status-pill">{{ asg.status }}</span></td>
                    <td class="actions-cell">
                      @if (asg.status !== 'Returned') {
                        <button type="button" class="btn-sm" (click)="setStatus(asg.id, 'Returned')">
                          Mark Returned
                        </button>
                        <button type="button" class="btn-sm warn-btn" (click)="setStatus(asg.id, 'Damaged')">
                          Report Damage
                        </button>
                      } @else {
                        <span class="sub">Returned {{ asg.actualReturnDate }}</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }
    </div>
  `,
  styles: `
    .gear-page { display: flex; flex-direction: column; gap: 20px; padding-bottom: 32px; }
    .eyebrow { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; color: #6b7280; letter-spacing: 0.04em; }
    .gear-header h1 { margin: 4px 0 6px; font-size: 1.5rem; font-weight: 700; }
    .subtitle { margin: 0; color: #6b7280; font-size: 0.9rem; }
    .gear-tabs { display: flex; gap: 8px; flex-wrap: wrap; border-bottom: 1px solid #e5e7eb; padding-bottom: 10px; }
    .gear-tabs button {
      border: 1px solid #e5e7eb; background: #fff; padding: 8px 14px; border-radius: 8px;
      font-size: 0.85rem; font-weight: 600; cursor: pointer;
    }
    .gear-tabs button.active { background: #1f2421; color: #fff; border-color: #1f2421; }
    .panel { background: #fff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 20px; }
    .panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .panel h2 { margin: 0 0 14px; font-size: 1.1rem; font-weight: 600; }
    .btn-primary {
      background: #1f2421; color: #fff; border: none; padding: 8px 14px; border-radius: 8px;
      font-size: 0.84rem; font-weight: 600; cursor: pointer;
    }
    .btn-primary.full { width: 100%; margin-top: 12px; }
    .inline-form { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; }
    .inline-form input { padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.85rem; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }
    th { font-weight: 600; color: #6b7280; font-size: 0.78rem; text-transform: uppercase; }
    .avail { color: #166534; font-weight: 700; }
    .warn { color: #b91c1c; font-weight: 600; }
    .cat-pill, .status-pill {
      background: #f3f4f6; padding: 3px 8px; border-radius: 999px; font-size: 0.75rem; font-weight: 600;
    }
    .pkg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 16px; }
    .pkg-card { border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; }
    .pkg-card h3 { margin: 0 0 4px; font-size: 1rem; }
    .pkg-desc { margin: 0 0 12px; font-size: 0.82rem; color: #6b7280; }
    .pkg-items { list-style: none; padding: 0; margin: 0; flex: 1; display: flex; flex-direction: column; gap: 6px; }
    .pkg-items li { display: flex; justify-content: space-between; font-size: 0.83rem; padding-bottom: 4px; border-bottom: 1px dashed #f1f5f9; }
    .assign-form { display: flex; flex-direction: column; gap: 16px; }
    .form-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .form-row label { display: flex; flex-direction: column; gap: 6px; font-size: 0.82rem; font-weight: 600; }
    .form-row input, .form-row select { padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.86rem; }
    .qty-input { width: 72px; padding: 5px 8px; border: 1px solid #d1d5db; border-radius: 6px; }
    .status-ok { color: #166534; font-weight: 600; font-size: 0.8rem; }
    .status-err { color: #b91c1c; font-weight: 600; font-size: 0.8rem; }
    .dependency-box { background: #fffbeb; border: 1px solid #fde68a; color: #92400e; padding: 14px; border-radius: 10px; font-size: 0.88rem; }
    .error-msg { background: #fef2f2; color: #b91c1c; padding: 10px 14px; border-radius: 8px; font-size: 0.85rem; }
    .success-msg { background: #f0fdf4; color: #166534; padding: 10px 14px; border-radius: 8px; font-size: 0.85rem; }
    .sub { font-size: 0.76rem; color: #6b7280; }
    .actions-cell { display: flex; gap: 6px; flex-wrap: wrap; }
    .btn-sm { padding: 4px 10px; border-radius: 6px; border: 1px solid #d1d5db; background: #fff; font-size: 0.76rem; font-weight: 600; cursor: pointer; }
    .warn-btn { color: #b91c1c; border-color: #fecaca; }
  `,
})
export class GearManagementPage {
  readonly category = input<BusinessCategory>('wedding-studio');

  protected readonly gearService = inject(GearManagementService);
  protected readonly orgContext = inject(OrgContextService);

  protected readonly tab = signal<GearTab>('inventory');
  protected readonly showAddGear = signal(false);

  protected newGearName = '';
  protected newGearCategory = '';
  protected newGearQty = 1;

  protected readonly selectedPkgId = signal('');
  protected linkType: 'Project' | 'Booking' = 'Project';
  protected projectName = '';
  protected assignedEmployee = '';
  protected issueDate = new Date().toISOString().slice(0, 10);
  protected expectedReturnDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

  protected readonly draftItems = signal<{ gearId: string; gearName: string; quantity: number }[]>([]);
  protected readonly assignError = signal('');
  protected readonly assignSuccess = signal('');

  protected readonly businessLabel = computed(
    () => BUSINESS_CATEGORIES.find((b) => b.id === this.category())?.label ?? 'Business',
  );

  protected readonly store = computed(() => this.gearService.getStore(this.category()));

  protected readonly canAssign = computed(
    () =>
      this.orgContext.isCommonFeatureEnabled('projects') ||
      this.orgContext.isCommonFeatureEnabled('bookings'),
  );

  protected getGearName(id: string): string {
    return this.store().items.find((i) => i.id === id)?.name ?? id;
  }

  protected getAvailableById(id: string): number {
    const item = this.store().items.find((i) => i.id === id);
    return item ? this.gearService.availableQty(item) : 0;
  }

  protected addGear(): void {
    if (!this.newGearName.trim() || !this.newGearCategory.trim()) return;
    this.gearService.addGearItem(this.category(), {
      name: this.newGearName.trim(),
      category: this.newGearCategory.trim(),
      totalQty: Math.max(1, Number(this.newGearQty) || 1),
    });
    this.newGearName = '';
    this.newGearCategory = '';
    this.newGearQty = 1;
    this.showAddGear.set(false);
  }

  protected startAssignFromPackage(pkg: GearPackage): void {
    this.tab.set('assign');
    this.onSelectPackage(pkg.id);
  }

  protected onSelectPackage(pkgId: string): void {
    this.selectedPkgId.set(pkgId);
    this.assignError.set('');
    this.assignSuccess.set('');
    const pkg = this.store().packages.find((p) => p.id === pkgId);
    if (!pkg) {
      this.draftItems.set([]);
      return;
    }
    this.draftItems.set(
      pkg.items.map((pi) => ({
        gearId: pi.gearId,
        gearName: this.getGearName(pi.gearId),
        quantity: pi.quantity,
      })),
    );
  }

  protected updateDraftQty(gearId: string, qty: number): void {
    this.draftItems.update((list) =>
      list.map((i) => (i.gearId === gearId ? { ...i, quantity: Number(qty) || 0 } : i)),
    );
  }

  protected confirmAssignment(): void {
    this.assignError.set('');
    this.assignSuccess.set('');
    const pkg = this.store().packages.find((p) => p.id === this.selectedPkgId());
    if (!pkg) {
      this.assignError.set('Please select a gear package.');
      return;
    }
    if (!this.projectName.trim() || !this.assignedEmployee.trim()) {
      this.assignError.set('Please enter a Project/Booking name and Assigned Employee.');
      return;
    }
    const res = this.gearService.assignPackage(this.category(), {
      projectOrBookingName: this.projectName.trim(),
      linkType: this.linkType,
      packageName: pkg.name,
      assignedEmployee: this.assignedEmployee.trim(),
      issueDate: this.issueDate,
      expectedReturnDate: this.expectedReturnDate,
      items: this.draftItems(),
    });
    if (!res.ok) {
      this.assignError.set(res.error ?? 'Assignment failed.');
      return;
    }
    this.assignSuccess.set(`Assigned "${pkg.name}" to ${this.projectName.trim()}.`);
    this.projectName = '';
    this.assignedEmployee = '';
  }

  protected setStatus(id: string, status: GearStatus): void {
    this.gearService.updateAssignmentStatus(this.category(), id, status);
  }
}
