import { DatePipe } from '@angular/common';
import { Component, HostListener, computed, signal } from '@angular/core';

type TaskPriority = 'low' | 'medium' | 'high';
type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done';

interface TaskRecord {
  id: string;
  title: string;
  assignee: string;
  project: string;
  due: string;
  priority: TaskPriority;
  status: TaskStatus;
}

@Component({
  selector: 'app-task-management',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './task-management.html',
  styleUrl: './task-management.scss',
})
export class TaskManagement {
  readonly statusOptions: readonly { value: TaskStatus; label: string }[] = [
    { value: 'todo', label: 'Todo' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'review', label: 'Review' },
    { value: 'done', label: 'Done' },
  ];

  readonly priorityOptions: readonly { value: TaskPriority; label: string }[] = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ];

  readonly columns: { key: keyof TaskRecord; title: string }[] = [
    { key: 'title', title: 'Task' },
    { key: 'assignee', title: 'Assignee' },
    { key: 'project', title: 'Project' },
    { key: 'due', title: 'Due' },
    { key: 'priority', title: 'Priority' },
    { key: 'status', title: 'Status' },
  ];

  tasks = signal<TaskRecord[]>([
    {
      id: 'TSK-101',
      title: 'Finalise Nora & Fahad seating chart',
      assignee: 'Ava Rose',
      project: 'Palace Wedding',
      due: '2026-12-24',
      priority: 'high',
      status: 'in-progress',
    },
    {
      id: 'TSK-102',
      title: 'Colour-grade Ramadan film scenes',
      assignee: 'Maya Chen',
      project: 'Al Noor Ramadan',
      due: '2026-12-28',
      priority: 'high',
      status: 'in-progress',
    },
    {
      id: 'TSK-103',
      title: 'Confirm AV vendor for Lumina launch',
      assignee: 'Lina Nasser',
      project: 'Lumina Launch',
      due: '2026-12-23',
      priority: 'high',
      status: 'todo',
    },
    {
      id: 'TSK-104',
      title: 'Update rental catalogue prices',
      assignee: 'Karim Haddad',
      project: 'Operations',
      due: '2026-12-26',
      priority: 'medium',
      status: 'todo',
    },
    {
      id: 'TSK-105',
      title: 'Review Cedar gala proposal draft',
      assignee: 'Rania Khoury',
      project: 'Cedar & Co.',
      due: '2026-12-21',
      priority: 'medium',
      status: 'review',
    },
    {
      id: 'TSK-106',
      title: 'Month-end invoice reconciliation',
      assignee: 'Tariq Aziz',
      project: 'Finance',
      due: '2026-12-31',
      priority: 'medium',
      status: 'todo',
    },
    {
      id: 'TSK-107',
      title: 'QC pre-wedding album proof',
      assignee: 'Maya Chen',
      project: 'Sara & Omar',
      due: '2026-12-22',
      priority: 'low',
      status: 'done',
    },
    {
      id: 'TSK-108',
      title: 'Warehouse stock count — audio',
      assignee: 'Lina Nasser',
      project: 'Production',
      due: '2026-12-27',
      priority: 'medium',
      status: 'done',
    },
  ]);

  statusFilter = signal<'all' | TaskStatus>('all');
  priorityFilter = signal<'all' | TaskPriority>('all');
  search = signal('');
  sort = signal<{ key: keyof TaskRecord; dir: 1 | -1 } | null>(null);

  showForm = signal(false);
  editingTask = signal<TaskRecord | null>(null);
  formTitle = signal('');
  formAssignee = signal('');
  formProject = signal('');
  formDue = signal('');
  formPriority = signal<TaskPriority>('low');
  formStatus = signal<TaskStatus>('todo');

  pendingDelete = signal<TaskRecord | null>(null);
  lastDeleted = signal<{ task: TaskRecord; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  highOpenCount = computed(
    () => this.tasks().filter((t) => t.priority === 'high' && t.status !== 'done').length,
  );

  rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const sf = this.statusFilter();
    const pf = this.priorityFilter();

    const list = this.tasks().filter(
      (t) =>
        (sf === 'all' || t.status === sf) &&
        (pf === 'all' || t.priority === pf) &&
        `${t.title} ${t.assignee} ${t.project} ${t.priority} ${t.status}`.toLowerCase().includes(term),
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
    this.showForm.set(false);
    this.pendingDelete.set(null);
  }

  sortBy(key: keyof TaskRecord): void {
    this.sort.update((s) => ({ key, dir: s?.key === key && s.dir === 1 ? -1 : 1 }));
  }

  sortIcon(key: keyof TaskRecord): string {
    const s = this.sort();
    if (!s || s.key !== key) return '↕';
    return s.dir === 1 ? '↑' : '↓';
  }

  updateStatus(task: TaskRecord, status: TaskStatus): void {
    this.tasks.update((list) =>
      list.map((t) => (t.id === task.id ? { ...t, status } : t)),
    );
  }

  openNew(): void {
    this.editingTask.set(null);
    this.formTitle.set('');
    this.formAssignee.set('');
    this.formProject.set('');
    this.formDue.set('');
    this.formPriority.set('low');
    this.formStatus.set('todo');
    this.error.set('');
    this.showForm.set(true);
  }

  openEdit(task: TaskRecord): void {
    this.editingTask.set(task);
    this.formTitle.set(task.title);
    this.formAssignee.set(task.assignee);
    this.formProject.set(task.project);
    this.formDue.set(task.due);
    this.formPriority.set(task.priority);
    this.formStatus.set(task.status);
    this.error.set('');
    this.showForm.set(true);
  }

  saveRecord(): void {
    const title = this.formTitle().trim();
    const assignee = this.formAssignee().trim();
    const project = this.formProject().trim() || 'General';
    const due = this.formDue() || new Date().toISOString().slice(0, 10);

    if (!title || !assignee) {
      this.error.set('Please fill in Task title and Assignee.');
      return;
    }

    const editing = this.editingTask();
    if (editing) {
      this.tasks.update((list) =>
        list.map((t) =>
          t.id === editing.id
            ? {
                ...t,
                title,
                assignee,
                project,
                due,
                priority: this.formPriority(),
                status: this.formStatus(),
              }
            : t,
        ),
      );
    } else {
      const next = Math.max(100, ...this.tasks().map((t) => Number(t.id.slice(4)))) + 1;
      this.tasks.update((list) => [
        {
          id: `TSK-${next}`,
          title,
          assignee,
          project,
          due,
          priority: this.formPriority(),
          status: this.formStatus(),
        },
        ...list,
      ]);
    }
    this.showForm.set(false);
  }

  exportCsv(): void {
    const headers = ['Task', 'Assignee', 'Project', 'Due', 'Priority', 'Status'];
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...this.rows().map((r) =>
        [r.title, r.assignee, r.project, r.due, r.priority, r.status].map(escape).join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'task-management.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  askDelete(task: TaskRecord): void {
    this.pendingDelete.set(task);
  }

  confirmDelete(): void {
    const task = this.pendingDelete();
    if (!task) return;
    this.pendingDelete.set(null);

    const list = this.tasks();
    const index = list.findIndex((t) => t.id === task.id);
    if (index === -1) return;

    this.tasks.set(list.filter((t) => t.id !== task.id));
    this.lastDeleted.set({ task, index });
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.lastDeleted.set(null), 5000);
  }

  undoDelete(): void {
    const entry = this.lastDeleted();
    if (!entry) return;
    clearTimeout(this.undoTimer);
    this.tasks.update((list) => {
      const next = [...list];
      next.splice(Math.min(entry.index, next.length), 0, entry.task);
      return next;
    });
    this.lastDeleted.set(null);
  }
}
