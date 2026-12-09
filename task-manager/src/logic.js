// Pure functions: no DOM access, so they are easy to unit-test.
export const CATEGORIES = ['Work', 'Personal', 'Study'];
export const STATUSES = ['all', 'active', 'completed'];

const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;

export function createTask({ title = '', category = 'Work', dueDate = '' }) {
  const clean = title.trim();
  if (!clean) throw new Error('Title is required');
  if (!CATEGORIES.includes(category)) throw new Error('Invalid category');
  return { id: uid(), title: clean, category, dueDate, completed: false, createdAt: Date.now() };
}

export function updateTask(tasks, id, changes) {
  return tasks.map((t) => (t.id === id ? { ...t, ...changes } : t));
}

export const deleteTask = (tasks, id) => tasks.filter((t) => t.id !== id);

export function filterTasks(tasks, { status = 'all', query = '' } = {}) {
  const q = query.trim().toLowerCase();
  return tasks.filter((t) => {
    if (status === 'active' && t.completed) return false;
    if (status === 'completed' && !t.completed) return false;
    return !q || t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
  });
}

// Move task `fromId` to the position currently held by `toId`.
export function reorder(tasks, fromId, toId) {
  const from = tasks.findIndex((t) => t.id === fromId);
  const to = tasks.findIndex((t) => t.id === toId);
  if (from < 0 || to < 0 || from === to) return tasks;
  const next = [...tasks];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}

// Compare as YYYY-MM-DD strings to avoid timezone surprises.
export function isOverdue(task, today = new Date()) {
  if (!task.dueDate || task.completed) return false;
  const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  return task.dueDate < iso;
}
