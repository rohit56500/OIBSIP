/**
 * TaskFlow — To-Do App JavaScript
 * Features: Add, Edit inline, Delete, Mark Complete, Move between lists,
 * Task count indicators, Timestamps (bonus), localStorage persistence (bonus),
 * Empty state messages, Toast notifications.
 */

// ─── State ────────────────────────────────────────────────────────────────────
let tasks = []; // Array of task objects

// Task object shape:
// { id, text, completed, createdAt, completedAt }

// ─── DOM References ───────────────────────────────────────────────────────────
const taskInput     = document.getElementById('task-input');
const addBtn        = document.getElementById('add-task-btn');
const pendingList   = document.getElementById('pending-list');
const completedList = document.getElementById('completed-list');
const pendingCount  = document.getElementById('pending-count');
const completedCount= document.getElementById('completed-count');
const pendingEmpty  = document.getElementById('pending-empty');
const completedEmpty= document.getElementById('completed-empty');
const clearAllBtn   = document.getElementById('clear-all-btn');
const charCount     = document.getElementById('char-count');
const toast         = document.getElementById('toast');

// ─── LocalStorage ─────────────────────────────────────────────────────────────
function saveTasks() {
  localStorage.setItem('taskflow-tasks', JSON.stringify(tasks));
}

function loadTasks() {
  const saved = localStorage.getItem('taskflow-tasks');
  if (saved) {
    tasks = JSON.parse(saved);
  }
}

// ─── Toast ────────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatTimestamp(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

// ─── Render ───────────────────────────────────────────────────────────────────
function render() {
  const pending   = tasks.filter(t => !t.completed);
  const completed = tasks.filter(t => t.completed);

  // Clear lists
  pendingList.innerHTML = '';
  completedList.innerHTML = '';

  // Render pending
  pending.forEach(task => pendingList.appendChild(createTaskElement(task)));

  // Render completed
  completed.forEach(task => completedList.appendChild(createTaskElement(task)));

  // Update counts
  pendingCount.textContent = `${pending.length} pending`;
  completedCount.textContent = `${completed.length} completed`;

  // Empty states
  pendingEmpty.classList.toggle('visible', pending.length === 0);
  completedEmpty.classList.toggle('visible', completed.length === 0);

  // Show/hide clear all button
  clearAllBtn.style.display = completed.length > 0 ? 'block' : 'none';
}

// ─── Create Task Element ──────────────────────────────────────────────────────
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item${task.completed ? ' completed-item' : ''}`;
  li.dataset.id = task.id;

  // Checkbox
  const checkbox = document.createElement('div');
  checkbox.className = `task-checkbox${task.completed ? ' checked' : ''}`;
  checkbox.setAttribute('role', 'checkbox');
  checkbox.setAttribute('aria-checked', task.completed.toString());
  checkbox.setAttribute('aria-label', task.completed ? 'Mark as pending' : 'Mark as complete');
  checkbox.setAttribute('tabindex', '0');

  // Text wrap
  const textWrap = document.createElement('div');
  textWrap.className = 'task-text-wrap';

  const textEl = document.createElement('span');
  textEl.className = `task-text${task.completed ? ' completed-text' : ''}`;
  textEl.textContent = task.text;

  const tsEl = document.createElement('div');
  tsEl.className = 'task-timestamp';
  if (task.completed && task.completedAt) {
    tsEl.textContent = `Added: ${formatTimestamp(task.createdAt)} · Done: ${formatTimestamp(task.completedAt)}`;
  } else {
    tsEl.textContent = `Added: ${formatTimestamp(task.createdAt)}`;
  }

  textWrap.appendChild(textEl);
  textWrap.appendChild(tsEl);

  // Actions
  const actions = document.createElement('div');
  actions.className = 'task-actions';

  if (!task.completed) {
    // Edit button (only on pending)
    const editBtn = document.createElement('button');
    editBtn.className = 'btn-action btn-edit';
    editBtn.title = 'Edit task';
    editBtn.setAttribute('aria-label', 'Edit task');
    editBtn.innerHTML = `<svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>`;

    editBtn.addEventListener('click', () => startEdit(task.id, li, textEl, editBtn, actions));
    actions.appendChild(editBtn);
  }

  // Delete button
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn-action btn-delete';
  deleteBtn.title = 'Delete task';
  deleteBtn.setAttribute('aria-label', 'Delete task');
  deleteBtn.innerHTML = `<svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>`;
  deleteBtn.addEventListener('click', () => deleteTask(task.id, li));
  actions.appendChild(deleteBtn);

  // Assemble top row
  const topRow = document.createElement('div');
  topRow.className = 'task-top-row';
  topRow.appendChild(checkbox);
  topRow.appendChild(textWrap);
  topRow.appendChild(actions);

  li.appendChild(topRow);

  // Checkbox event listener (mark complete / undo)
  checkbox.addEventListener('click', () => toggleComplete(task.id));
  checkbox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleComplete(task.id);
    }
  });

  return li;
}

// ─── Start Edit ───────────────────────────────────────────────────────────────
function startEdit(id, li, textEl, editBtn, actionsEl) {
  // Replace text span with input
  const originalText = textEl.textContent;
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-edit-input';
  input.value = originalText;
  input.maxLength = 120;

  textEl.replaceWith(input);
  input.focus();
  input.select();

  // Replace edit btn with save btn
  const saveBtn = document.createElement('button');
  saveBtn.className = 'btn-action btn-save';
  saveBtn.title = 'Save changes';
  saveBtn.setAttribute('aria-label', 'Save task');
  saveBtn.innerHTML = `<svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>`;

  editBtn.replaceWith(saveBtn);

  const saveEdit = () => {
    const newText = input.value.trim();
    if (!newText) {
      showToast('Task text cannot be empty!');
      input.focus();
      return;
    }
    const task = tasks.find(t => t.id === id);
    if (task) task.text = newText;
    saveTasks();
    render();
    showToast('Task updated ✏️');
  };

  saveBtn.addEventListener('click', saveEdit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') render(); // Cancel edit
  });
}

// ─── Actions ──────────────────────────────────────────────────────────────────
function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    taskInput.classList.add('shake-input');
    setTimeout(() => taskInput.classList.remove('shake-input'), 400);
    return;
  }

  const task = {
    id: generateId(),
    text,
    completed: false,
    createdAt: new Date().toISOString(),
    completedAt: null
  };

  tasks.unshift(task); // Add to top
  saveTasks();
  render();

  taskInput.value = '';
  charCount.textContent = '0 / 120';
  charCount.classList.remove('warning');
  taskInput.focus();
  showToast('Task added! ✅');
}

function toggleComplete(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date().toISOString() : null;

  saveTasks();
  render();
  showToast(task.completed ? 'Task completed! 🎉' : 'Task moved back to pending');
}

function deleteTask(id, li) {
  li.classList.add('removing');
  setTimeout(() => {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
    showToast('Task deleted 🗑️');
  }, 200);
}

function clearAllCompleted() {
  const count = tasks.filter(t => t.completed).length;
  if (count === 0) return;
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  render();
  showToast(`Cleared ${count} completed task${count > 1 ? 's' : ''}`);
}

// ─── Event Listeners ──────────────────────────────────────────────────────────
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

taskInput.addEventListener('input', () => {
  const len = taskInput.value.length;
  charCount.textContent = `${len} / 120`;
  charCount.classList.toggle('warning', len > 90);
});

clearAllBtn.addEventListener('click', clearAllCompleted);

// ─── Init ─────────────────────────────────────────────────────────────────────
loadTasks();
render();
taskInput.focus();
