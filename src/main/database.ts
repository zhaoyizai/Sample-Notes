import * as fs from 'fs';
import * as path from 'path';
import { app } from 'electron';

const DATA_DIR = path.join(app.getPath('userData'), 'data');
const NOTES_FILE = path.join(DATA_DIR, 'notes.json');

interface Note {
  id: string;
  title: string;
  content: string;
  colorIndex: number;
  posX: number;
  posY: number;
  width: number;
  height: number;
  createdAt: string;
  updatedAt: string;
}

interface NotesData {
  notes: Note[];
}

let notesData: NotesData = { notes: [] };

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadNotes(): NotesData {
  ensureDataDir();
  try {
    if (fs.existsSync(NOTES_FILE)) {
      const data = fs.readFileSync(NOTES_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed to load notes:', e);
  }
  return { notes: [] };
}

function saveNotes() {
  ensureDataDir();
  const tempFile = NOTES_FILE + '.tmp';
  try {
    fs.writeFileSync(tempFile, JSON.stringify(notesData, null, 2), 'utf-8');
    fs.renameSync(tempFile, NOTES_FILE);
  } catch (e) {
    console.error('Failed to save notes:', e);
    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
    }
  }
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function initDatabase() {
  notesData = loadNotes();
  if (notesData.notes.length === 0) {
    createMarkdownDemo();
  }
}

function createMarkdownDemo() {
  const now = new Date().toISOString();
  const content = `# Markdown 语法示例

## 二级标题

### 三级标题

#### 四级标题

---

**粗体文本** 和 *斜体文本* 和 ~~删除线~~ 和 ***粗斜体***

行内代码：\`console.log("Hello")\`

> 这是一段引用文字
> 可以多行书写

---

### 列表

无序列表：
- 项目一
- 项目二
  - 子项目
  - 子项目
- 项目三

有序列表：
1. 第一步
2. 第二步
3. 第三步

任务列表：
- [x] 已完成
- [ ] 未完成

---

### 代码块

\`\`\`javascript
function greet(name) {
  return \`你好, \${name}!\`;
}
console.log(greet("世界"));
\`\`\`

---

### 表格

| 语法 | 说明 | 示例 |
|------|------|------|
| 标题 | # ~ #### | # 标题 |
| 粗体 | **文字** | **粗体** |
| 斜体 | *文字* | *斜体* |
| 代码 | \`代码\` | \`code\` |
| 链接 | [文字](url) | [链接](/) |

---

### 链接与图片

[访问 GitHub](https://github.com)

![示例图片](https://via.placeholder.com/200x100)

---

### 分割线

上面是一条分割线

---

### 字体颜色

<span style="color:red">红色文字</span>
<span style="color:blue">蓝色文字</span>
<span style="color:green">绿色文字</span>
<span style="color:#F92672">Monokai 粉</span>
<span style="color:#A6E22E">Monokai 绿</span>
<span style="color:#66D9EF">Monokai 蓝</span>

---

### 转义

\\*这不是斜体\\*  \\#这不是标题\\*

### 数学公式（部分支持）

上标：X^2^ 下标：H~2~O`;

  const note: Note = {
    id: generateId(),
    title: 'Markdown 语法示例',
    content,
    colorIndex: 0,
    posX: 150,
    posY: 100,
    width: 420,
    height: 520,
    createdAt: now,
    updatedAt: now
  };
  notesData.notes.push(note);
  saveNotes();
}

export function getAllNotes(): Note[] {
  return notesData.notes;
}

export function getNote(id: string): Note | undefined {
  return notesData.notes.find(n => n.id === id);
}

export function createNote(title: string): Note {
  const now = new Date().toISOString();
  const colorIndex = notesData.notes.length % 6;
  const note: Note = {
    id: generateId(),
    title: title || '新便签',
    content: '',
    colorIndex,
    posX: 100 + (notesData.notes.length % 5) * 50,
    posY: 100 + (notesData.notes.length % 5) * 50,
    width: 320,
    height: 380,
    createdAt: now,
    updatedAt: now
  };
  notesData.notes.push(note);
  saveNotes();
  return note;
}

export function deleteNote(id: string): boolean {
  const index = notesData.notes.findIndex(n => n.id === id);
  if (index !== -1) {
    notesData.notes.splice(index, 1);
    saveNotes();
    return true;
  }
  return false;
}

export function updateNote(id: string, data: Partial<Note>): Note | undefined {
  const note = notesData.notes.find(n => n.id === id);
  if (note) {
    Object.assign(note, data, { updatedAt: new Date().toISOString() });
    saveNotes();
    return note;
  }
  return undefined;
}