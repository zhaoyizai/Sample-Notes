const MONOKAI_COLORS = [
  '#F92672', '#A6E22E', '#66D9EF', '#FD971F', '#E6DB74', '#AE81FF'
];

const state = {
  notes: [],
  pendingDeleteId: null
};

const modal = document.getElementById('deleteModal');
const cancelDeleteBtn = document.getElementById('cancelDelete');
const confirmDeleteBtn = document.getElementById('confirmDelete');

async function loadNotes() {
  state.notes = await window.electronAPI.getAllNotes();
  renderNotes();
}

function renderNotes() {
  const list = document.getElementById('notesList');
  list.innerHTML = '';

  if (state.notes.length === 0) {
    list.innerHTML = '<div class="empty-state">暂无便签，点击"+ 新建便签"创建！</div>';
    return;
  }

  state.notes.forEach(note => {
    const item = document.createElement('div');
    item.className = 'note-item';
    item.style.borderLeftColor = MONOKAI_COLORS[note.colorIndex % MONOKAI_COLORS.length];

    item.innerHTML = `
      <div class="note-content">
        <span class="note-color-dot" style="background: ${MONOKAI_COLORS[note.colorIndex % MONOKAI_COLORS.length]}"></span>
        <span class="note-title">${escapeHtml(note.title)}</span>
      </div>
      <div class="note-actions">
        <button class="delete-btn" title="删除">✕</button>
      </div>
    `;

    item.querySelector('.note-content').addEventListener('click', () => {
      window.electronAPI.openNote(note.id);
    });

    item.querySelector('.delete-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      state.pendingDeleteId = note.id;
      modal.classList.remove('hidden');
    });

    list.appendChild(item);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

cancelDeleteBtn.addEventListener('click', () => {
  state.pendingDeleteId = null;
  modal.classList.add('hidden');
});

confirmDeleteBtn.addEventListener('click', async () => {
  if (state.pendingDeleteId) {
    await window.electronAPI.deleteNote(state.pendingDeleteId);
    loadNotes();
  }
  state.pendingDeleteId = null;
  modal.classList.add('hidden');
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    state.pendingDeleteId = null;
    modal.classList.add('hidden');
  }
});

document.getElementById('addBtn').addEventListener('click', async () => {
  const note = await window.electronAPI.createNote('新便签');
  await window.electronAPI.openNote(note.id);
  loadNotes();
});

document.getElementById('minimizeBtn').addEventListener('click', () => {
  window.electronAPI.minimizeWindow();
});

document.getElementById('closeBtn').addEventListener('click', () => {
  window.electronAPI.hideWindow();
});

window.electronAPI.onNotesUpdated((notes) => {
  state.notes = notes;
  renderNotes();
});

loadNotes();
