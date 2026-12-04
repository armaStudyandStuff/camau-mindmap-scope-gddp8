import type { BranchThemeKey, MindmapNodeData } from '../data/mindmap';

export type LayoutMode = 'bilateral' | 'tree';

export interface LayoutNode extends MindmapNodeData {
  depth: number;
  branchId: string;
  resolvedTheme: BranchThemeKey | 'root';
  renderSide: 'left' | 'right';
  expanded: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  subtreeHeight: number;
  lines: string[];
  lineHeight: number;
  parentId: string | null;
  children?: LayoutNode[];
}

export interface LayoutBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

const SPACING = {
  vGapL1: 30,
  vGapL2: 14,
  vGapL3: 10,
  hGapRootToL1: 92,
  hGapL1ToL2: 68,
  hGapL2ToL3: 54,
};

let measureCtx: CanvasRenderingContext2D | null = null;

function getMeasureContext(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!measureCtx) {
    const canvas = document.createElement('canvas');
    measureCtx = canvas.getContext('2d');
  }
  return measureCtx;
}

function wrapText(text: string, maxWidth: number, font: string): { lines: string[]; maxLineWidth: number } {
  const ctx = getMeasureContext();
  if (!ctx) {
    return { lines: [text], maxLineWidth: Math.min(maxWidth, text.length * 7.5) };
  }

  ctx.font = font;
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = words[0] ?? '';

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  if (current) lines.push(current);

  let maxLineWidth = 0;
  for (const line of lines) {
    const width = ctx.measureText(line).width;
    if (width > maxLineWidth) maxLineWidth = width;
  }

  return { lines, maxLineWidth };
}

export function cloneAndPrepareTree(
  raw: MindmapNodeData,
  nodeMap: Map<string, LayoutNode>,
  parentMap: Map<string, LayoutNode>,
): LayoutNode {
  nodeMap.clear();
  parentMap.clear();

  function build(
    src: MindmapNodeData,
    parent: LayoutNode | null,
    depth: number,
    branchId: string,
    theme: BranchThemeKey | 'root',
    side: 'left' | 'right',
  ): LayoutNode {
    const resolvedBranchId = depth === 1 ? src.id : branchId;
    const resolvedTheme: BranchThemeKey | 'root' =
      depth === 0 ? 'root' : depth === 1 ? (src.themeKey ?? 'sea') : theme;
    const resolvedSide: 'left' | 'right' =
      depth === 1 ? (src.side ?? 'right') : side;

    const node: LayoutNode = {
      ...src,
      depth,
      branchId: resolvedBranchId,
      resolvedTheme,
      renderSide: resolvedSide,
      expanded: src.expanded ?? depth < 2,
      x: 0,
      y: 0,
      width: 180,
      height: 44,
      subtreeHeight: 44,
      lines: [src.title],
      lineHeight: 18,
      parentId: parent ? parent.id : null,
      children: undefined,
    };

    nodeMap.set(node.id, node);
    if (parent) parentMap.set(node.id, parent);

    if (src.children && src.children.length > 0) {
      node.children = src.children.map((child) =>
        build(child, node, depth + 1, resolvedBranchId, resolvedTheme, resolvedSide),
      );
    }

    return node;
  }

  return build(raw, null, 0, 'root', 'root', 'right');
}

function measureNodeBox(node: LayoutNode): void {
  if (node.depth === 0) {
    node.width = 290;
    node.height = 108;
    node.lines = ['Đặc điểm tự nhiên', 'tỉnh Cà Mau'];
    node.lineHeight = 23;
    return;
  }

  if (node.depth === 1) {
    const font = '700 14px "Bricolage Grotesque", "Be Vietnam Pro", sans-serif';
    const { lines, maxLineWidth } = wrapText(node.title, 214, font);
    node.lines = lines;
    node.lineHeight = 20;
    node.width = Math.max(196, Math.ceil(maxLineWidth + 60));
    node.height = Math.max(48, lines.length * node.lineHeight + 24);
    return;
  }

  if (node.depth === 2) {
    const font = '600 13px "Be Vietnam Pro", sans-serif';
    const { lines, maxLineWidth } = wrapText(node.title, 216, font);
    node.lines = lines;
    node.lineHeight = 18.5;
    node.width = Math.max(168, Math.ceil(maxLineWidth + 52));
    node.height = Math.max(42, lines.length * node.lineHeight + 20);
    return;
  }

  const font = '500 12.5px "Be Vietnam Pro", sans-serif';
  const { lines, maxLineWidth } = wrapText(node.title, 258, font);
  node.lines = lines;
  node.lineHeight = 18;
  node.width = Math.max(170, Math.ceil(maxLineWidth + 36));
  node.height = Math.max(36, lines.length * node.lineHeight + 16);
}

function computeSubtreeHeight(node: LayoutNode): number {
  measureNodeBox(node);
  const vGap =
    node.depth === 1
      ? SPACING.vGapL1
      : node.depth === 2
        ? SPACING.vGapL2
        : SPACING.vGapL3;

  if (!node.expanded || !node.children || node.children.length === 0) {
    node.subtreeHeight = node.height + vGap;
    return node.subtreeHeight;
  }

  let childrenTotal = 0;
  for (const child of node.children) {
    childrenTotal += computeSubtreeHeight(child);
  }

  node.subtreeHeight = Math.max(node.height + vGap, childrenTotal);
  return node.subtreeHeight;
}

function assignSubtree(
  node: LayoutNode,
  xCenter: number,
  yTop: number,
  direction: 'left' | 'right',
): void {
  node.x = xCenter;
  node.y = yTop + node.subtreeHeight / 2;
  node.renderSide = direction;

  if (!node.expanded || !node.children || node.children.length === 0) return;

  let totalChildrenH = 0;
  for (const child of node.children) {
    totalChildrenH += child.subtreeHeight;
  }

  let currentY = node.y - totalChildrenH / 2;
  const hGap =
    node.depth === 0
      ? SPACING.hGapRootToL1
      : node.depth === 1
        ? SPACING.hGapL1ToL2
        : SPACING.hGapL2ToL3;

  for (const child of node.children) {
    const childX =
      direction === 'right'
        ? node.x + node.width / 2 + hGap + child.width / 2
        : node.x - node.width / 2 - hGap - child.width / 2;
    assignSubtree(child, childX, currentY, direction);
    currentY += child.subtreeHeight;
  }
}

export function computeMindmapLayout(root: LayoutNode, mode: LayoutMode): LayoutBounds {
  measureNodeBox(root);
  root.x = 0;
  root.y = 0;
  root.renderSide = 'right';

  const children = root.children ?? [];

  if (mode === 'tree') {
    let totalH = 0;
    for (const branch of children) {
      totalH += computeSubtreeHeight(branch);
    }

    let curY = -totalH / 2;
    for (const branch of children) {
      const bx = root.width / 2 + SPACING.hGapRootToL1 + branch.width / 2;
      assignSubtree(branch, bx, curY, 'right');
      curY += branch.subtreeHeight;
    }
  } else {
    const leftBranches = children.filter((c) => c.side === 'left');
    const rightBranches = children.filter((c) => c.side !== 'left');

    let leftTotalH = 0;
    for (const branch of leftBranches) leftTotalH += computeSubtreeHeight(branch);

    let rightTotalH = 0;
    for (const branch of rightBranches) rightTotalH += computeSubtreeHeight(branch);

    let curY = -leftTotalH / 2;
    for (const branch of leftBranches) {
      const bx = -(root.width / 2 + SPACING.hGapRootToL1 + branch.width / 2);
      assignSubtree(branch, bx, curY, 'left');
      curY += branch.subtreeHeight;
    }

    curY = -rightTotalH / 2;
    for (const branch of rightBranches) {
      const bx = root.width / 2 + SPACING.hGapRootToL1 + branch.width / 2;
      assignSubtree(branch, bx, curY, 'right');
      curY += branch.subtreeHeight;
    }
  }

  return computeVisibleBounds(root);
}

export function collectVisibleNodes(root: LayoutNode): LayoutNode[] {
  const result: LayoutNode[] = [];
  function walk(node: LayoutNode) {
    result.push(node);
    if (node.expanded && node.children) {
      for (const child of node.children) walk(child);
    }
  }
  walk(root);
  return result;
}

export function computeVisibleBounds(root: LayoutNode, filterBranchId?: string | null): LayoutBounds {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const nodes = collectVisibleNodes(root).filter((n) => {
    if (!filterBranchId) return true;
    return n.depth === 0 || n.branchId === filterBranchId;
  });

  for (const n of nodes) {
    const togglePad = n.depth >= 1 && n.children && n.children.length > 0 ? 24 : 8;
    minX = Math.min(minX, n.x - n.width / 2 - togglePad);
    maxX = Math.max(maxX, n.x + n.width / 2 + togglePad);
    minY = Math.min(minY, n.y - n.height / 2 - 8);
    maxY = Math.max(maxY, n.y + n.height / 2 + 8);
  }

  if (!Number.isFinite(minX)) {
    return { minX: -200, minY: -100, maxX: 200, maxY: 100, width: 400, height: 200 };
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

export function buildLinkPath(parent: LayoutNode, child: LayoutNode): string {
  const isRight = child.renderSide === 'right';
  const x1 =
    parent.depth === 0
      ? isRight
        ? parent.x + parent.width / 2 - 2
        : parent.x - parent.width / 2 + 2
      : isRight
        ? parent.x + parent.width / 2
        : parent.x - parent.width / 2;
  const y1 = parent.y;

  const x2 = isRight ? child.x - child.width / 2 : child.x + child.width / 2;
  const y2 = child.y;

  const dx = Math.abs(x2 - x1);
  const cp1x = isRight ? x1 + dx * 0.5 : x1 - dx * 0.5;
  const cp2x = isRight ? x2 - dx * 0.46 : x2 + dx * 0.46;

  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cp1x.toFixed(1)} ${y1.toFixed(1)}, ${cp2x.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}
