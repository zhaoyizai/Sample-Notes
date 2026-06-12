const MONOKAI_COLORS = [
  { primary: '#F92672', light: '#FFE4F0', text: '#1e1e1e' },
  { primary: '#A6E22E', light: '#E8FFE4', text: '#1e1e1e' },
  { primary: '#66D9EF', light: '#E4F8FF', text: '#1e1e1e' },
  { primary: '#FD971F', light: '#FFF4E4', text: '#1e1e1e' },
  { primary: '#E6DB74', light: '#FFFDE4', text: '#1e1e1e' },
  { primary: '#AE81FF', light: '#F4E4FF', text: '#1e1e1e' }
];

let noteData = null;
let saveTimeout = null;
let currentMode = 'edit';

function parseMarkdown(text) {
  if (typeof marked === 'undefined') {
    return '<p>正在加载 Markdown 解析器...</p>';
  }
  return marked.parse(text || '');
}

function updateColors() {
  if (!noteData) return;
  const colors = MONOKAI_COLORS[noteData.colorIndex % MONOKAI_COLORS.length];
  const container = document.querySelector('.note-container');
  container.style.setProperty('--primary-color', colors.primary);
  container.style.setProperty('--bg-color', colors.light);
  container.style.setProperty('--text-color', colors.text);
}

function renderPreview() {
  const preview = document.getElementById('preview');
  preview.innerHTML = parseMarkdown(noteData.content);
}

function setMode(mode) {
  currentMode = mode;
  const editor = document.getElementById('editor');
  const preview = document.getElementById('preview');
  const editBtn = document.getElementById('editBtn');
  const viewBtn = document.getElementById('viewBtn');

  if (mode === 'edit') {
    editor.classList.remove('hide');
    preview.classList.remove('show');
    editBtn.classList.add('active');
    viewBtn.classList.remove('active');
  } else {
    renderPreview();
    editor.classList.add('hide');
    preview.classList.add('show');
    editBtn.classList.remove('active');
    viewBtn.classList.add('active');
  }
}

function saveNote() {
  if (!noteData) return;
  const content = document.getElementById('editor').value;
  const title = content.split('\n')[0].replace(/^#+\s*/, '').substring(0, 30) || '新便签';

  window.electronAPI.updateNote(noteData.id, { content, title });
  noteData.content = content;
  noteData.title = title;
  document.getElementById('titleDisplay').textContent = title;
}

function debounceSave() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveNote, 500);
}

document.getElementById('editBtn').addEventListener('click', () => setMode('edit'));
document.getElementById('viewBtn').addEventListener('click', () => setMode('view'));

document.getElementById('closeBtn').addEventListener('click', () => {
  saveNote();
  window.electronAPI.closeWindow();
});

document.getElementById('minimizeBtn').addEventListener('click', () => {
  window.electronAPI.minimizeWindow();
});

document.getElementById('editor').addEventListener('input', debounceSave);

window.electronAPI.onNoteInit((data) => {
  noteData = data;
  updateColors();
  document.getElementById('titleDisplay').textContent = data.title || '新便签';
  document.getElementById('editor').value = data.content || '';
  setMode('edit');
});