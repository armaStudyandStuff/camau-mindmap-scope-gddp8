import { animate, stagger } from 'animejs';
import { BRANCH_META, MINDMAP_DATA, collectQuizCards, countAllNodes } from '../data/mindmap';
import type { QuizCard } from '../data/mindmap';
import { exportAsMarkdown, exportAsPng, exportAsSvg } from './exporter';
import type { LayoutMode, LayoutNode } from './layout';
import { MindmapEngine } from './mindmap-engine';

if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('@oddbird/popover-polyfill');
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const STUDIED_KEY = 'camau-mindmap:studied';
const LAYOUT_KEY = 'camau-mindmap:layout';

function loadStudied(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(STUDIED_KEY) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

function saveStudied(ids: Set<string>) {
  try {
    localStorage.setItem(STUDIED_KEY, JSON.stringify([...ids]));
  } catch {
    /* storage blocked: progress lives for this session only */
  }
}

// ==================== STATUS (polite live region) ====================
const statusEl = $('status');
let statusTimer: number | undefined;
function announce(msg: string) {
  statusEl.textContent = msg;
  window.clearTimeout(statusTimer);
  if (reduced()) {
    statusEl.style.opacity = '1';
  } else {
    animate(statusEl, { opacity: [0, 1], translateY: [-6, 0], duration: 200, ease: 'out(3)' });
  }
  statusTimer = window.setTimeout(() => {
    animate(statusEl, { opacity: 0, duration: 150, ease: 'out(2)' });
  }, 2600);
}

// ==================== ENGINE ====================
const canvas = $('canvas');
const svg = document.getElementById('mindmap-svg') as unknown as SVGSVGElement;
const minimap = document.getElementById('minimap') as unknown as SVGSVGElement | null;
const zoomLevel = $('zoom-level');
const chips = [...document.querySelectorAll<HTMLButtonElement>('.branch-chip')];
const btnBilateral = $<HTMLButtonElement>('btn-layout-bilateral');
const btnTree = $<HTMLButtonElement>('btn-layout-tree');

const studied = loadStudied();
const totalNodes = countAllNodes(MINDMAP_DATA) - 1;

const engine = new MindmapEngine(canvas, svg, minimap, {
  onSelectNode: (node) => (node ? openInspector(node) : closeInspector()),
  onZoomChange: (scale) => {
    zoomLevel.textContent = `${Math.round(scale * 100)}%`;
  },
  onLayoutChange: (mode: LayoutMode) => {
    btnBilateral.setAttribute('aria-pressed', String(mode === 'bilateral'));
    btnTree.setAttribute('aria-pressed', String(mode === 'tree'));
    try {
      localStorage.setItem(LAYOUT_KEY, mode);
    } catch {
      /* ignore */
    }
  },
  onFocusBranchChange: (branchId) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.branch === branchId)));
  },
});

engine.studiedIds = studied;

function updateProgress() {
  const done = [...studied].filter((id) => engine.nodeMap.has(id) && id !== 'root').length;
  $('progress-label').textContent = `${done}/${totalNodes} đã học`;
  const bar = $('progress-bar');
  const pct = `${(done / totalNodes) * 100}%`;
  if (reduced()) bar.style.width = pct;
  else animate(bar, { width: pct, duration: 360, ease: 'out(3)' });
}

// ==================== INSPECTOR ====================
const inspector = $<HTMLDialogElement>('inspector');
const inspBranch = $('inspector-branch');
const inspTitle = $('inspector-title');
const inspPath = $('inspector-path');
const inspBody = $('inspector-body');
const inspStudied = $<HTMLButtonElement>('inspector-studied');

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

function themeColor(node: LayoutNode) {
  return node.resolvedTheme === 'root' ? 'var(--color-accent)' : BRANCH_META[node.resolvedTheme].cssColor;
}

function openInspector(node: LayoutNode) {
  const wasOpen = inspector.matches(':popover-open');
  const branch = engine.getBranchRoot(node);
  const color = themeColor(node);

  inspBranch.textContent = node.depth === 0 ? 'Chủ đề trung tâm' : (branch?.title ?? '');
  inspBranch.style.color = color;
  inspTitle.textContent = node.title;

  const crumbs: string[] = [];
  let cur = node.parentId ? engine.nodeMap.get(node.parentId) : undefined;
  while (cur && cur.depth >= 2) {
    crumbs.unshift(cur.title);
    cur = cur.parentId ? engine.nodeMap.get(cur.parentId) : undefined;
  }
  inspPath.textContent = crumbs.length ? `Thuộc: ${crumbs.join(' / ')}` : '';
  inspPath.hidden = crumbs.length === 0;

  inspBody.replaceChildren();

  if (node.stats?.length) {
    const dl = el('dl', 'm-0 mb-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-[var(--color-divider)] py-3');
    for (const s of node.stats) {
      const wrap = el('div', 'min-w-0');
      wrap.append(
        el('dt', 'text-xs text-[var(--color-ink-muted)]', s.label),
        el('dd', 'tabular m-0 text-base font-semibold', s.value),
      );
      dl.append(wrap);
    }
    inspBody.append(dl);
  }

  if (node.details?.length) {
    const ul = el('ul', 'm-0 mb-5 flex list-none flex-col gap-3 p-0');
    for (const d of node.details) {
      const li = el('li', 'border-l-2 pl-3 [text-wrap:pretty]', d);
      li.style.borderColor = color;
      ul.append(li);
    }
    inspBody.append(ul);
  }

  if (node.children?.length) {
    inspBody.append(el('h3', 'm-0 mb-2 text-sm font-semibold text-[var(--color-ink-secondary)]', `Ý nhỏ trong mục này (${node.children.length})`));
    const list = el('div', 'mb-5 flex flex-col');
    for (const child of node.children) {
      const btn = el('button', 'menu-item !min-h-10 border-b !border-b-[var(--color-divider)] !rounded-none');
      btn.type = 'button';
      const label = el('span', 'min-w-0 truncate', child.title);
      const meta = el('span', 'shrink-0 text-xs text-[var(--color-ink-muted)]');
      meta.textContent = studied.has(child.id) ? 'Đã học' : child.children?.length ? `${child.children.length} ý` : 'Mở';
      btn.append(label, meta);
      btn.addEventListener('click', () => engine.selectNode(child.id, true));
      list.append(btn);
    }
    inspBody.append(list);
  }

  const quiz = node.quiz ?? branch?.quiz;
  if (quiz) {
    const box = el('div', 'rounded-[var(--radius-md)] p-3.5');
    box.style.backgroundColor = node.resolvedTheme === 'root' ? 'var(--color-accent-soft)' : BRANCH_META[node.resolvedTheme].cssSoft;
    box.append(el('p', 'm-0 mb-1 text-sm font-semibold', 'Câu hỏi suy ngẫm'), el('p', 'm-0 text-sm [text-wrap:pretty]', quiz));
    inspBody.append(box);
  }

  inspBody.scrollTop = 0;
  const isDone = studied.has(node.id);
  inspStudied.setAttribute('aria-pressed', String(isDone));
  inspStudied.hidden = node.depth === 0;

  if (!wasOpen) {
    inspector.showPopover();
    if (reduced()) {
      animate(inspector, { opacity: [0, 1], duration: 200, ease: 'out(2)' });
    } else {
      const mobile = window.innerWidth <= 640;
      animate(inspector, {
        opacity: [0, 1],
        translateX: mobile ? [0, 0] : [28, 0],
        translateY: mobile ? [32, 0] : [0, 0],
        duration: 360,
        ease: 'out(4)',
      });
    }
  } else if (!reduced()) {
    animate([inspTitle, inspBody], { opacity: [0.35, 1], translateY: [4, 0], duration: 220, ease: 'out(3)' });
  }
}

function closeInspector() {
  if (!inspector.matches(':popover-open')) return;
  const finish = () => inspector.hidePopover();
  if (reduced()) {
    finish();
    return;
  }
  const mobile = window.innerWidth <= 640;
  animate(inspector, {
    opacity: 0,
    translateX: mobile ? 0 : 12,
    translateY: mobile ? 12 : 0,
    duration: 150,
    ease: 'out(2)',
    onComplete: finish,
  });
}

$('inspector-close').addEventListener('click', () => engine.selectNode(null));
$('inspector-center').addEventListener('click', () => engine.selectedId && engine.centerOnNode(engine.selectedId));
inspStudied.addEventListener('click', () => {
  const id = engine.selectedId;
  if (!id) return;
  if (studied.has(id)) studied.delete(id);
  else studied.add(id);
  saveStudied(studied);
  inspStudied.setAttribute('aria-pressed', String(studied.has(id)));
  engine.setStudiedIds(studied);
  updateProgress();
  announce(studied.has(id) ? 'Đã đánh dấu là đã học' : 'Đã bỏ đánh dấu');
});

// ==================== SEARCH ====================
const searchInput = $<HTMLInputElement>('search-input');
const searchCount = $('search-count');
const searchNext = $('search-next');
let matches: string[] = [];
let matchIndex = 0;

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

function runSearch(query: string) {
  const q = normalize(query.trim());
  if (!q) {
    matches = [];
    searchCount.hidden = true;
    searchCount.classList.add('hidden');
    searchNext.classList.add('hidden');
    engine.setSearchMatches([]);
    return;
  }
  matches = [];
  engine.nodeMap.forEach((node) => {
    const hay = normalize([node.title, ...(node.details ?? [])].join(' '));
    if (hay.includes(q)) matches.push(node.id);
  });
  matches.forEach((id) => engine.expandPathTo(id));
  engine.setSearchMatches(matches);
  engine.render(true);

  searchCount.classList.remove('hidden');
  if (matches.length) {
    matchIndex = 0;
    searchCount.textContent = `1/${matches.length}`;
    searchNext.classList.toggle('hidden', matches.length < 2);
    window.setTimeout(() => engine.centerOnNode(matches[0]), 120);
  } else {
    searchCount.textContent = 'Không thấy';
    searchNext.classList.add('hidden');
  }
}

function nextMatch() {
  if (!matches.length) return;
  matchIndex = (matchIndex + 1) % matches.length;
  searchCount.textContent = `${matchIndex + 1}/${matches.length}`;
  engine.centerOnNode(matches[matchIndex]);
}

let searchTimer: number | undefined;
searchInput.addEventListener('input', () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => runSearch(searchInput.value), 200);
});
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    if (matches.length) engine.selectNode(matches[matchIndex], true);
    nextMatch();
  } else if (e.key === 'Escape' && searchInput.value) {
    e.stopPropagation();
    searchInput.value = '';
    runSearch('');
  }
});
searchNext.addEventListener('click', nextMatch);

// ==================== TOOLBAR ====================
$('btn-expand').addEventListener('click', () => {
  engine.expandToDepth(99);
  announce('Đã mở toàn bộ các nhánh');
});
$('btn-overview').addEventListener('click', () => {
  engine.expandToDepth(2);
  announce('Đã thu gọn về 6 mảng kiến thức');
});
btnBilateral.addEventListener('click', () => engine.setLayoutMode('bilateral'));
btnTree.addEventListener('click', () => engine.setLayoutMode('tree'));
$('btn-zoom-in').addEventListener('click', () => engine.zoomBy(1.2));
$('btn-zoom-out').addEventListener('click', () => engine.zoomBy(1 / 1.2));
$('btn-fit').addEventListener('click', () => engine.fitToScreen(engine.focusedBranchId));

chips.forEach((chip) =>
  chip.addEventListener('click', () => {
    const id = chip.dataset.branch ?? null;
    engine.setFocusBranch(id);
    const branch = id ? engine.nodeMap.get(id) : null;
    announce(engine.focusedBranchId && branch ? `Đang tập trung: ${branch.shortLabel ?? branch.title}` : 'Hiện lại toàn bộ sơ đồ');
  }),
);

// Export menu
const exportMenu = $('export-menu');
const btnExport = $('btn-export');
exportMenu.addEventListener('toggle', (e) => {
  const open = (e as ToggleEvent).newState === 'open';
  btnExport.setAttribute('aria-expanded', String(open));
  if (open) {
    if (!CSS.supports('position-area', 'block-end')) {
      const t = btnExport.getBoundingClientRect();
      const m = exportMenu.getBoundingClientRect();
      exportMenu.style.top = `${t.bottom + 6}px`;
      exportMenu.style.left = `${Math.max(8, Math.min(t.right - m.width, innerWidth - m.width - 8))}px`;
    }
    exportMenu.querySelector<HTMLButtonElement>('.menu-item')?.focus();
  }
});
exportMenu.addEventListener('keydown', (e) => {
  const items = [...exportMenu.querySelectorAll<HTMLButtonElement>('.menu-item')];
  const i = items.indexOf(document.activeElement as HTMLButtonElement);
  if (e.key === 'ArrowDown') items[(i + 1) % items.length]?.focus();
  else if (e.key === 'ArrowUp') items[(i - 1 + items.length) % items.length]?.focus();
  else if (e.key === 'Tab') exportMenu.hidePopover();
  else return;
  e.preventDefault();
});
exportMenu.querySelectorAll<HTMLButtonElement>('[data-export]').forEach((btn) =>
  btn.addEventListener('click', () => {
    exportMenu.hidePopover();
    const kind = btn.dataset.export;
    if (kind === 'svg') {
      exportAsSvg(svg, engine.bounds);
      window.setTimeout(() => announce('Đã tải ảnh SVG'), 500);
    } else if (kind === 'png') {
      exportAsPng(svg, engine.bounds, (ok) =>
        window.setTimeout(() => announce(ok ? 'Đã tải ảnh PNG' : 'Không xuất được PNG, hãy thử SVG'), 500),
      );
    } else {
      exportAsMarkdown(engine.root);
      window.setTimeout(() => announce('Đã tải dàn ý Markdown'), 500);
    }
  }),
);

// Theme toggle: two-state (system / opposite), per dark-mode-toggle guidance
const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!;
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
function applyScheme(value: string | null) {
  document.documentElement.classList.add('theme-switching');
  meta.content = value ?? 'light dark';
  void document.documentElement.offsetHeight;
  requestAnimationFrame(() => document.documentElement.classList.remove('theme-switching'));
  engine.render(false);
}
$('btn-theme').addEventListener('click', () => {
  const rendered = meta.content === 'light dark' ? (systemDark.matches ? 'dark' : 'light') : meta.content;
  const target = rendered === 'dark' ? 'light' : 'dark';
  const sys = systemDark.matches ? 'dark' : 'light';
  try {
    if (target === sys) localStorage.removeItem('color-scheme');
    else localStorage.setItem('color-scheme', target);
  } catch {
    /* ignore */
  }
  applyScheme(target === sys ? null : target);
});
window.addEventListener('storage', (e) => {
  if (e.key === 'color-scheme') applyScheme(e.newValue);
});

// ==================== QUIZ ====================
const quiz = $<HTMLDialogElement>('quiz');
const quizCards: QuizCard[] = collectQuizCards(MINDMAP_DATA);
const quizCard = $('quiz-card');
const quizAnswer = $('quiz-answer');
const quizReveal = $<HTMLButtonElement>('quiz-reveal');
let quizIndex = 0;

function renderQuiz(direction = 0) {
  const card = quizCards[quizIndex];
  const branchEl = $('quiz-branch');
  branchEl.textContent = card.branchTitle;
  branchEl.style.color = card.themeKey === 'root' ? 'var(--color-accent)' : BRANCH_META[card.themeKey].cssColor;
  $('quiz-question').textContent = card.question;
  $('quiz-counter').textContent = `${quizIndex + 1}/${quizCards.length}`;
  $('quiz-progress').style.width = `${((quizIndex + 1) / quizCards.length) * 100}%`;

  const hints = $('quiz-hints');
  hints.replaceChildren(
    ...card.hints.map((h) => {
      const li = el('li', 'border-l-2 pl-3 text-[0.9375rem] leading-relaxed [text-wrap:pretty]', h);
      li.style.borderColor = card.themeKey === 'root' ? 'var(--color-accent)' : BRANCH_META[card.themeKey].cssColor;
      return li;
    }),
  );
  quizAnswer.hidden = true;
  quizReveal.setAttribute('aria-expanded', 'false');
  quizReveal.textContent = 'Hiện gợi ý';

  if (direction !== 0 && !reduced()) {
    animate(quizCard, { opacity: [0, 1], translateX: [direction * 16, 0], duration: 260, ease: 'out(3)' });
  }
}

$('btn-quiz').addEventListener('click', () => {
  renderQuiz();
  quiz.showModal();
  if (!reduced()) animate(quiz, { opacity: [0, 1], scale: [0.98, 1], duration: 300, ease: 'out(3)' });
});
quizReveal.addEventListener('click', () => {
  const show = quizAnswer.hidden;
  quizAnswer.hidden = !show;
  quizReveal.setAttribute('aria-expanded', String(show));
  quizReveal.textContent = show ? 'Ẩn gợi ý' : 'Hiện gợi ý';
  if (show && !reduced()) {
    animate(quizAnswer.querySelectorAll('li'), {
      opacity: [0, 1],
      translateY: [8, 0],
      duration: 260,
      delay: stagger(60),
      ease: 'out(3)',
    });
  }
});
$('quiz-next').addEventListener('click', () => {
  quizIndex = (quizIndex + 1) % quizCards.length;
  renderQuiz(1);
});
$('quiz-prev').addEventListener('click', () => {
  quizIndex = (quizIndex - 1 + quizCards.length) % quizCards.length;
  renderQuiz(-1);
});
$('quiz-goto').addEventListener('click', () => {
  const id = quizCards[quizIndex].nodeId;
  quiz.close();
  engine.selectNode(id, true);
});
quiz.addEventListener('keydown', (e) => {
  if ((e.target as HTMLElement).closest('button')) return;
  if (e.key === 'ArrowRight') $('quiz-next').click();
  else if (e.key === 'ArrowLeft') $('quiz-prev').click();
});
if (!('closedBy' in HTMLDialogElement.prototype)) {
  let downOutside = false;
  const outside = (e: PointerEvent) => {
    const r = quiz.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  quiz.addEventListener('pointerdown', (e) => (downOutside = outside(e)));
  quiz.addEventListener('pointerup', (e) => downOutside && outside(e) && quiz.close());
}

// ==================== GLOBAL KEYS ====================
window.addEventListener('keydown', (e) => {
  const typing = (e.target as HTMLElement).matches('input, textarea');
  if (quiz.open) return;
  if (e.key === 'Escape' && engine.selectedId) engine.selectNode(null);
  if (typing) return;
  if (e.key === '/') {
    e.preventDefault();
    searchInput.focus();
  } else if (e.key === '0') engine.fitToScreen(engine.focusedBranchId);
  else if (e.key === '+' || e.key === '=') engine.zoomBy(1.2);
  else if (e.key === '-') engine.zoomBy(1 / 1.2);
});

canvas.addEventListener('click', (e) => {
  if (!(e.target as Element).closest('.mindmap-node') && engine.selectedId) engine.selectNode(null);
});

let resizeTimer: number | undefined;
window.addEventListener('resize', () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => engine.fitToScreen(engine.focusedBranchId, false), 150);
});

// ==================== BOOT ====================
let savedLayout: string | null = null;
try {
  savedLayout = localStorage.getItem(LAYOUT_KEY);
} catch {
  /* ignore */
}
if (savedLayout === 'tree') {
  engine.layoutMode = 'tree';
  btnBilateral.setAttribute('aria-pressed', 'false');
  btnTree.setAttribute('aria-pressed', 'true');
}

document.fonts.ready.then(() => {
  engine.render(true);
  engine.fitToScreen(null, false);
  updateProgress();
});
