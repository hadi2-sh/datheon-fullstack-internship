import { CATEGORIES, createTask, updateTask, deleteTask, filterTasks, reorder, isOverdue } from './logic.js';
import { loadTasks, saveTasks } from './storage.js';

const $ = (s) => document.querySelector(s);
const state = { tasks: loadTasks(), status: 'all', query: '', editingId: null, dragId: null };

const form = $('#task-form'), list = $('#task-list'), empty = $('#empty'), err = $('#form-error');

function commit(tasks) { state.tasks = tasks; saveTasks(tasks); render(); }

function render() {
  const visible = filterTasks(state.tasks, state);
  list.replaceChildren(...visible.map(renderItem));
  empty.hidden = visible.length > 0;
  const left = state.tasks.filter((t) => !t.completed).length;
  $('#count').textContent = `${left} active · ${state.tasks.length} total`;
  document.querySelectorAll('[data-status]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.status === state.status)));
}

function renderItem(task) {
  const li = document.createElement('li');
  li.className = `task cat-${task.category.toLowerCase()}${task.completed ? ' done' : ''}`;
  li.draggable = true;
  li.dataset.id = task.id;

  const check = Object.assign(document.createElement('input'), { type: 'checkbox', checked: task.completed });
  check.setAttribute('aria-label', `Mark "${task.title}" complete`);
  check.addEventListener('change', () => commit(updateTask(state.tasks, task.id, { completed: check.checked })));

  const body = document.createElement('div');
  body.className = 'body';
  const title = Object.assign(document.createElement('span'), { className: 'title', textContent: task.title });
  const meta = document.createElement('span');
  meta.className = 'meta';
  meta.textContent = task.category + (task.dueDate ? ` · due ${task.dueDate}` : '');
  if (isOverdue(task)) { meta.classList.add('overdue'); meta.textContent += ' (overdue)'; }
  body.append(title, meta);

  const edit = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Edit', className: 'ghost' });
  edit.addEventListener('click', () => startEdit(task));
  const del = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Delete', className: 'ghost danger' });
  del.addEventListener('click', () => {
    li.classList.add('removing'); // play exit animation, then remove
    li.addEventListener('animationend', () => commit(deleteTask(state.tasks, task.id)), { once: true });
  });

  li.addEventListener('dragstart', (e) => { state.dragId = task.id; li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
  li.addEventListener('dragend', () => { state.dragId = null; li.classList.remove('dragging'); });
  li.addEventListener('dragover', (e) => e.preventDefault());
  li.addEventListener('drop', (e) => { e.preventDefault(); if (state.dragId) commit(reorder(state.tasks, state.dragId, task.id)); });

  li.append(check, body, edit, del);
  return li;
}

function startEdit(task) {
  state.editingId = task.id;
  form.title.value = task.title; form.category.value = task.category; form.dueDate.value = task.dueDate;
  $('#submit').textContent = 'Save changes';
  $('#cancel').hidden = false;
  form.title.focus();
}

function resetForm() {
  state.editingId = null; form.reset(); err.textContent = '';
  $('#submit').textContent = 'Add task'; $('#cancel').hidden = true;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = { title: form.title.value, category: form.category.value, dueDate: form.dueDate.value };
  try {
    if (state.editingId) {
      const { title, category, dueDate } = createTask(data); // reuse validation
      commit(updateTask(state.tasks, state.editingId, { title, category, dueDate }));
    } else {
      commit([createTask(data), ...state.tasks]);
    }
    resetForm();
  } catch (ex) { err.textContent = ex.message; }
});
$('#cancel').addEventListener('click', resetForm);
$('#search').addEventListener('input', (e) => { state.query = e.target.value; render(); });
document.querySelectorAll('[data-status]').forEach((b) =>
  b.addEventListener('click', () => { state.status = b.dataset.status; render(); }));
$('#clear-done').addEventListener('click', () => commit(state.tasks.filter((t) => !t.completed)));

form.category.replaceChildren(...CATEGORIES.map((c) => new Option(c, c)));
render();
