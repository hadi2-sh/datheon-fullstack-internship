import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTask, updateTask, deleteTask, filterTasks, reorder, isOverdue } from '../src/logic.js';

const mk = (title, extra = {}) => ({ ...createTask({ title }), ...extra });

test('createTask validates and trims', () => {
  assert.equal(createTask({ title: '  hi ' }).title, 'hi');
  assert.throws(() => createTask({ title: '   ' }), /required/);
  assert.throws(() => createTask({ title: 'x', category: 'Nope' }), /category/);
});
test('update and delete', () => {
  const [a, b] = [mk('a'), mk('b')];
  assert.equal(updateTask([a, b], a.id, { completed: true })[0].completed, true);
  assert.deepEqual(deleteTask([a, b], a.id), [b]);
});
test('filter by status and search', () => {
  const a = mk('Buy milk', { completed: true }), b = mk('Study SQL', { category: 'Study' });
  assert.deepEqual(filterTasks([a, b], { status: 'active' }), [b]);
  assert.deepEqual(filterTasks([a, b], { status: 'completed' }), [a]);
  assert.deepEqual(filterTasks([a, b], { query: 'MILK' }), [a]);
  assert.deepEqual(filterTasks([a, b], { query: 'study' }), [b]);
});
test('reorder moves items and ignores bad ids', () => {
  const [a, b, c] = [mk('a'), mk('b'), mk('c')];
  assert.deepEqual(reorder([a, b, c], a.id, c.id).map((t) => t.title), ['b', 'c', 'a']);
  assert.deepEqual(reorder([a, b, c], c.id, a.id).map((t) => t.title), ['c', 'a', 'b']);
  const same = [a, b];
  assert.equal(reorder(same, 'x', a.id), same);
});
test('isOverdue', () => {
  const today = new Date('2026-12-09T12:00:00');
  assert.equal(isOverdue(mk('x', { dueDate: '2026-12-08' }), today), true);
  assert.equal(isOverdue(mk('x', { dueDate: '2026-12-09' }), today), false);
  assert.equal(isOverdue(mk('x', { dueDate: '2026-12-01', completed: true }), today), false);
});
