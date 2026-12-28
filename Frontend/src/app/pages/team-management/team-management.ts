import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type MemberStatus = 'active' | 'on-leave';
type Department = 'Management' | 'Creative' | 'Operations' | 'Sales' | 'Finance';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: Department;
  email: string;
  phone: string;
  status: MemberStatus;
  joined: string;
}

interface RolePermission {
  role: string;
  permissions: string[];
}

@Component({
  selector: 'app-team-management',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './team-management.html',
  styleUrl: './team-management.scss',
})
export class TeamManagement {
  readonly departments: readonly ('All' | Department)[] = [
    'All',
    'Management',
    'Creative',
    'Operations',
    'Sales',
    'Finance',
  ];

  readonly formDepartments: readonly Department[] = [
    'Management',
    'Creative',
    'Operations',
    'Sales',
    'Finance',
  ];

  readonly roleOptions: readonly string[] = [
    'Admin',
    'Manager',
    'Videographer',
    'Photographer',
    'Designer',
    'Production Lead',
    'Rental Coordinator',
    'Sales Executive',
    'Accountant',
  ];

  readonly rolePermissions: readonly RolePermission[] = [
    {
      role: 'Admin',
      permissions: ['Full access', 'Billing', 'Team management', 'Settings'],
    },
    {
      role: 'Manager',
      permissions: ['All modules', 'Approvals', 'Reports', 'Team view'],
    },
    {
      role: 'Videographer',
      permissions: ['Projects', 'Shoots', 'Own schedule', 'Deliveries'],
    },
    {
      role: 'Photographer',
      permissions: ['Shoots', 'Albums', 'QC queue', 'Client gallery'],
    },
    {
      role: 'Production Lead',
      permissions: ['Projects', 'Inventory', 'Logistics', 'Crew'],
    },
    {
      role: 'Rental Coordinator',
      permissions: ['Catalogue', 'Reservations', 'Dispatch'],
    },
    {
      role: 'Sales Executive',
      permissions: ['Leads', 'Bookings', 'Quotations', 'Clients'],
    },
    {
      role: 'Accountant',
      permissions: ['Finance', 'Invoices', 'Expenses', 'Reports'],
    },
  ];

  readonly columns: { key: keyof TeamMember; title: string }[] = [
    { key: 'name', title: 'Name' },
    { key: 'role', title: 'Role' },
    { key: 'department', title: 'Department' },
    { key: 'email', title: 'Email' },
    { key: 'phone', title: 'Phone' },
    { key: 'status', title: 'Status' },
    { key: 'joined', title: 'Joined' },
  ];

  members = signal<TeamMember[]>([
    {
      id: 'TM-01',
      name: 'Ava Rose',
      role: 'Admin',
      department: 'Management',
      email: 'ava@wedflow.ae',
      phone: '+971 50 111 2233',
      status: 'active',
      joined: '2024-01-15',
    },
    {
      id: 'TM-02',
      name: 'Omar Khalil',
      role: 'Videographer',
      department: 'Creative',
      email: 'omar@wedflow.ae',
      phone: '+971 55 222 3344',
      status: 'active',
      joined: '2024-03-02',
    },
    {
      id: 'TM-03',
      name: 'Maya Chen',
      role: 'Photographer',
      department: 'Creative',
      email: 'maya@wedflow.ae',
      phone: '+971 52 333 4455',
      status: 'active',
      joined: '2024-04-18',
    },
    {
      id: 'TM-04',
      name: 'Lina Nasser',
      role: 'Production Lead',
      department: 'Operations',
      email: 'lina@wedflow.ae',
      phone: '+971 54 444 5566',
      status: 'active',
      joined: '2024-02-20',
    },
    {
      id: 'TM-05',
      name: 'Karim Haddad',
      role: 'Rental Coordinator',
      department: 'Operations',
      email: 'karim@wedflow.ae',
      phone: '+971 56 555 6677',
      status: 'active',
      joined: '2025-01-08',
    },
    {
      id: 'TM-06',
      name: 'Rania Khoury',
      role: 'Sales Executive',
      department: 'Sales',
      email: 'rania@wedflow.ae',
      phone: '+971 58 666 7788',
      status: 'active',
      joined: '2025-04-14',
    },
    {
      id: 'TM-07',
      name: 'Tariq Aziz',
      role: 'Accountant',
      department: 'Finance',
      email: 'tariq@wedflow.ae',
      phone: '+971 50 777 8899',
      status: 'on-leave',
      joined: '2024-09-01',
    },
    {
      id: 'TM-08',
      name: 'Sofia Marino',
      role: 'Designer',
      department: 'Creative',
      email: 'sofia@wedflow.ae',
      phone: '+971 52 888 9900',
      status: 'active',
      joined: '2025-08-22',
    },
  ]);

  departmentFilter = signal<'All' | Department>('All');
  search = signal('');
  sort = signal<{ key: keyof TeamMember; dir: 1 | -1 } | null>(null);

  showRoles = signal(false);
  showForm = signal(false);
  editingMember = signal<TeamMember | null>(null);

  formName = signal('');
  formEmail = signal('');
  formRole = signal('Admin');
  formDepartment = signal<Department>('Management');
  formPhone = signal('');
  formStatus = signal<MemberStatus>('active');
  formJoined = signal('');

  pendingDelete = signal<TeamMember | null>(null);
  lastDeleted = signal<{ member: TeamMember; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  activeCount = computed(() => this.members().filter((m) => m.status === 'active').length);
  onLeaveCount = computed(() => this.members().filter((m) => m.status === 'on-leave').length);
  departmentCount = computed(() => new Set(this.members().map((m) => m.department)).size);

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const dept = this.departmentFilter();

    const list = this.members().filter(
      (m) =>
        (dept === 'All' || m.department === dept) &&
        `${m.name} ${m.role} ${m.department} ${m.email} ${m.phone}`.toLowerCase().includes(term),
    );

    const s = this.sort();
    if (!s) return list;
    return [...list].sort((a, b) => {
      const diff = String(a[s.key]).localeCompare(String(b[s.key]));
      return diff * s.dir;
    });
  });

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.showRoles.set(false);
    this.showForm.set(false);
    this.pendingDelete.set(null);
  }

  sortBy(key: keyof TeamMember): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof TeamMember): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  openNew(): void {
    this.editingMember.set(null);
    this.formName.set('');
    this.formEmail.set('');
    this.formRole.set('Admin');
    this.formDepartment.set('Management');
    this.formPhone.set('');
    this.formStatus.set('active');
    this.formJoined.set('');
    this.error.set('');
    this.showForm.set(true);
  }

  openEdit(member: TeamMember): void {
    this.editingMember.set(member);
    this.formName.set(member.name);
    this.formEmail.set(member.email);
    this.formRole.set(member.role);
    this.formDepartment.set(member.department);
    this.formPhone.set(member.phone);
    this.formStatus.set(member.status);
    this.formJoined.set(member.joined);
    this.error.set('');
    this.showForm.set(true);
  }

  saveMember(): void {
    const name = this.formName().trim();
    const email = this.formEmail().trim();
    const phone = this.formPhone().trim() || '+971 50 000 0000';
    const joined = this.formJoined() || new Date().toISOString().slice(0, 10);

    if (!name || !email) {
      this.error.set('Please fill in Full name and Email.');
      return;
    }

    const editing = this.editingMember();
    if (editing) {
      this.members.update((list) =>
        list.map((m) =>
          m.id === editing.id
            ? {
                ...m,
                name,
                email,
                role: this.formRole(),
                department: this.formDepartment(),
                phone,
                status: this.formStatus(),
                joined,
              }
            : m,
        ),
      );
    } else {
      const next = Math.max(10, ...this.members().map((m) => Number(m.id.slice(3)))) + 1;
      this.members.update((list) => [
        {
          id: `TM-${next}`,
          name,
          email,
          role: this.formRole(),
          department: this.formDepartment(),
          phone,
          status: this.formStatus(),
          joined,
        },
        ...list,
      ]);
    }
    this.showForm.set(false);
  }

  askDelete(member: TeamMember): void {
    this.pendingDelete.set(member);
  }

  confirmDelete(): void {
    const member = this.pendingDelete();
    if (!member) return;
    this.pendingDelete.set(null);

    const list = this.members();
    const index = list.findIndex((m) => m.id === member.id);
    if (index === -1) return;

    this.members.set(list.filter((m) => m.id !== member.id));
    this.lastDeleted.set({ member, index });
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.lastDeleted.set(null), 5000);
  }

  undoDelete(): void {
    const entry = this.lastDeleted();
    if (!entry) return;
    clearTimeout(this.undoTimer);
    this.members.update((list) => {
      const next = [...list];
      next.splice(Math.min(entry.index, next.length), 0, entry.member);
      return next;
    });
    this.lastDeleted.set(null);
  }
}
