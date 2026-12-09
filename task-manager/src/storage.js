const KEY = 'datheon.tasks.v1';

export function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return []; // corrupted JSON or storage blocked
  }
}

export function saveTasks(tasks) {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch { /* quota/private mode */ }
}
