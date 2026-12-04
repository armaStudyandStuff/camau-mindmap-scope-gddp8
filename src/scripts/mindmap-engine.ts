import { animate, svg as animeSvg, stagger } from 'animejs';
import type { JSAnimation } from 'animejs';
import { ICON_PATHS } from '../data/icons';
import { BRANCH_META, MINDMAP_DATA } from '../data/mindmap';
import type { BranchThemeKey } from '../data/mindmap';
import {
  buildLinkPath,
  cloneAndPrepareTree,
  collectVisibleNodes,
  computeMindmapLayout,
  computeVisibleBounds,
} from './layout';
import type { LayoutBounds, LayoutMode, LayoutNode } from './layout';

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface EngineCallbacks {
  onSelectNode: (node: LayoutNode | null) => void;
  onZoomChange: (scale: number) => void;
  onLayoutChange: (mode: LayoutMode) => void;
  onFocusBranchChange: (branchId: string | null) => void;
}

interface NodeVisualState {
  g: SVGGElement;
  x: number;
  y: number;
  anim: JSAnimation | null;
}

function createSvgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, String(val));
  }
  return el;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getBranchTokens(theme: BranchThemeKey | 'root') {
  if (theme === 'root') {
    return {
      color: 'var(--color-accent)',
      soft: 'var(--color-accent-soft)',
      ink: 'var(--color-accent-ink)',
    };
  }
  const meta = BRANCH_META[theme];
  return {
    color: meta.cssColor,
    soft: meta.cssSoft,
    ink: meta.cssInk,
  };
}

export class MindmapEngine {
  public root: LayoutNode;
  public nodeMap = new Map<string, LayoutNode>();
  public parentMap = new Map<string, LayoutNode>();
  public layoutMode: LayoutMode = 'bilateral';
  public selectedId: string | null = null;
  public focusedBranchId: string | null = null;
  public searchMatches = new Set<string>();
  public studiedIds = new Set<string>();
  public bounds: LayoutBounds = { minX: -300, minY: -200, maxX: 300, maxY: 200, width: 600, height: 400 };

  private container: HTMLElement;
  private viewportGroup: SVGGElement;
  private linksLayer: SVGGElement;
  private nodesLayer: SVGGElement;
  private minimapSvg: SVGSVGElement | null;
  private callbacks: EngineCallbacks;

  private camera = { tx: 0, ty: 0, scale: 1 };
  private cameraAnim: JSAnimation | null = null;
  private nodeVisuals = new Map<string, NodeVisualState>();
  private linkVisuals = new Map<string, SVGPathElement>();
  private isFirstRender = true;

  // Pan & touch interaction state
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private startTx = 0;
  private startTy = 0;
  private lastTouchDist: number | null = null;
  private isMinimapDragging = false;

  constructor(
    container: HTMLElement,
    svgEl: SVGSVGElement,
    minimapSvg: SVGSVGElement | null,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.minimapSvg = minimapSvg;
    this.callbacks = callbacks;

    this.viewportGroup = svgEl.querySelector('#viewport-group') as SVGGElement;
    this.linksLayer = svgEl.querySelector('#links-layer') as SVGGElement;
    this.nodesLayer = svgEl.querySelector('#nodes-layer') as SVGGElement;

    this.root = cloneAndPrepareTree(MINDMAP_DATA, this.nodeMap, this.parentMap);
    this.bindCanvasGestures();
    this.bindMinimapGestures();
  }

  public getCamera() {
    return { ...this.camera };
  }

  public getActiveLineage(nodeId: string | null): Set<string> {
    const lineage = new Set<string>();
    if (!nodeId) return lineage;
    let cur = this.nodeMap.get(nodeId);
    while (cur) {
      lineage.add(cur.id);
      cur = cur.parentId ? this.nodeMap.get(cur.parentId) : undefined;
    }
    return lineage;
  }

  public getBranchRoot(node: LayoutNode): LayoutNode | null {
    let cur: LayoutNode | undefined = node;
    while (cur && cur.depth > 1) {
      cur = cur.parentId ? this.nodeMap.get(cur.parentId) : undefined;
    }
    return cur && cur.depth === 1 ? cur : null;
  }

  public setStudiedIds(ids: Set<string>): void {
    this.studiedIds = ids;
    this.render(false);
  }

  public setSearchMatches(ids: string[]): void {
    this.searchMatches = new Set(ids);
    this.render(false);
  }

  public setLayoutMode(mode: LayoutMode): void {
    if (this.layoutMode === mode) return;
    this.layoutMode = mode;
    this.callbacks.onLayoutChange(mode);
    this.render(true);
    this.fitToScreen(this.focusedBranchId, true);
  }

  public setFocusBranch(branchId: string | null): void {
    const next = this.focusedBranchId === branchId ? null : branchId;
    this.focusedBranchId = next;
    if (next) {
      const branch = this.nodeMap.get(next);
      if (branch) {
        branch.expanded = true;
        branch.children?.forEach((c) => {
          c.expanded = true;
        });
      }
    }
    this.callbacks.onFocusBranchChange(next);
    this.render(true);
    this.fitToScreen(next, true);
  }

  public expandPathTo(nodeId: string): void {
    let cur = this.parentMap.get(nodeId);
    while (cur) {
      cur.expanded = true;
      cur = this.parentMap.get(cur.id);
    }
  }

  public expandToDepth(maxDepth: number): void {
    const walk = (node: LayoutNode) => {
      node.expanded = node.depth < maxDepth;
      node.children?.forEach(walk);
    };
    walk(this.root);
    this.render(true);
    this.fitToScreen(this.focusedBranchId, true);
  }

  public toggleNode(nodeId: string): void {
    const node = this.nodeMap.get(nodeId);
    if (!node || !node.children || node.children.length === 0) return;
    node.expanded = !node.expanded;
    this.render(true);
  }

  public selectNode(nodeId: string | null, shouldCenter = false): void {
    this.selectedId = nodeId;
    if (nodeId) {
      this.expandPathTo(nodeId);
    }
    this.render(true);
    const node = nodeId ? (this.nodeMap.get(nodeId) ?? null) : null;
    this.callbacks.onSelectNode(node);
    if (nodeId && shouldCenter) {
      this.centerOnNode(nodeId, true);
    }
  }

  public render(animated = true): void {
    const reduced = prefersReducedMotion() || !animated;
    this.bounds = computeMindmapLayout(this.root, this.layoutMode);
    const visibleNodes = collectVisibleNodes(this.root);
    const visibleIds = new Set(visibleNodes.map((n) => n.id));
    const activeLineage = this.getActiveLineage(this.selectedId);

    // 1. Reconcile Links
    const nextLinkIds = new Set<string>();
    const newLinks: SVGPathElement[] = [];

    for (const node of visibleNodes) {
      if (!node.parentId) continue;
      const parent = this.nodeMap.get(node.parentId);
      if (!parent) continue;

      const linkKey = `${parent.id}->${node.id}`;
      nextLinkIds.add(linkKey);

      const tokens = getBranchTokens(node.resolvedTheme);
      const pathD = buildLinkPath(parent, node);
      const isActivePath = activeLineage.has(parent.id) && activeLineage.has(node.id);
      const isDimmed =
        (this.focusedBranchId !== null && node.branchId !== this.focusedBranchId) ||
        (this.searchMatches.size > 0 && !this.branchHasMatch(node));

      const baseWidth = node.depth === 1 ? 3 : node.depth === 2 ? 2.1 : 1.5;
      const strokeWidth = isActivePath ? baseWidth + 1 : baseWidth;
      const strokeOpacity = isActivePath ? 0.96 : node.depth === 1 ? 0.8 : node.depth === 2 ? 0.62 : 0.45;

      let pathEl = this.linkVisuals.get(linkKey);
      if (!pathEl) {
        pathEl = createSvgEl('path', {
          class: 'mindmap-link',
          'data-link': linkKey,
          d: pathD,
          fill: 'none',
          stroke: tokens.color,
          'stroke-width': strokeWidth,
          'stroke-linecap': 'round',
          'stroke-opacity': strokeOpacity,
        });
        this.linksLayer.append(pathEl);
        this.linkVisuals.set(linkKey, pathEl);
        newLinks.push(pathEl);
      } else {
        pathEl.setAttribute('d', pathD);
        pathEl.setAttribute('stroke', tokens.color);
        pathEl.setAttribute('stroke-width', String(strokeWidth));
        pathEl.setAttribute('stroke-opacity', String(strokeOpacity));
      }

      pathEl.classList.toggle('is-dimmed', isDimmed);
      pathEl.classList.toggle('is-active-path', isActivePath);
    }

    // Remove stale links
    for (const [linkKey, pathEl] of this.linkVisuals.entries()) {
      if (!nextLinkIds.has(linkKey)) {
        this.linkVisuals.delete(linkKey);
        if (reduced) {
          pathEl.remove();
        } else {
          animate(pathEl, {
            opacity: 0,
            duration: 140,
            ease: 'out(2)',
            onComplete: () => pathEl.remove(),
          });
        }
      }
    }

    // Animate newly drawn SVG links via Anime.js createDrawable
    if (!reduced && newLinks.length > 0) {
      const drawables = animeSvg.createDrawable(newLinks);
      animate(drawables, {
        draw: ['0 0', '0 1'],
        duration: this.isFirstRender ? 520 : 320,
        delay: this.isFirstRender ? stagger(26, { start: 80 }) : stagger(20),
        ease: 'out(3)',
      });
    }

    // 2. Reconcile Nodes
    const enteringNodes: Array<{ visual: NodeVisualState; node: LayoutNode; originX: number; originY: number }> = [];

    for (const node of visibleNodes) {
      const existing = this.nodeVisuals.get(node.id);
      const isDimmed =
        (this.focusedBranchId !== null && node.depth > 0 && node.branchId !== this.focusedBranchId) ||
        (this.searchMatches.size > 0 &&
          !this.searchMatches.has(node.id) &&
          !this.subtreeHasMatch(node) &&
          node.depth > 0);

      if (!existing) {
        const g = this.buildNodeGroup(node);
        const parentVisual = node.parentId ? this.nodeVisuals.get(node.parentId) : undefined;
        const originX = parentVisual ? parentVisual.x : node.x;
        const originY = parentVisual ? parentVisual.y : node.y;

        const visual: NodeVisualState = {
          g,
          x: reduced ? node.x : originX,
          y: reduced ? node.y : originY,
          anim: null,
        };

        g.setAttribute('transform', `translate(${visual.x.toFixed(1)}, ${visual.y.toFixed(1)})`);
        if (!reduced) {
          g.style.opacity = '0';
        }
        g.classList.toggle('is-dimmed', isDimmed);

        this.nodesLayer.append(g);
        this.nodeVisuals.set(node.id, visual);

        if (!reduced) {
          enteringNodes.push({ visual, node, originX, originY });
        }
      } else {
        // Update inner graphic content cleanly while preserving group & smooth position
        this.rebuildNodeInner(existing.g, node);
        existing.g.classList.toggle('is-dimmed', isDimmed);

        const moved = Math.hypot(existing.x - node.x, existing.y - node.y) > 0.5;
        if (moved) {
          existing.anim?.pause();
          if (reduced) {
            existing.x = node.x;
            existing.y = node.y;
            existing.g.setAttribute('transform', `translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})`);
          } else {
            const proxy = { x: existing.x, y: existing.y };
            existing.anim = animate(proxy, {
              x: node.x,
              y: node.y,
              duration: 360,
              ease: 'out(3)',
              onUpdate: () => {
                existing.x = proxy.x;
                existing.y = proxy.y;
                existing.g.setAttribute('transform', `translate(${proxy.x.toFixed(1)}, ${proxy.y.toFixed(1)})`);
              },
            });
          }
        }
      }
    }

    // Remove collapsed nodes smoothly
    for (const [id, visual] of this.nodeVisuals.entries()) {
      if (!visibleIds.has(id)) {
        visual.anim?.pause();
        this.nodeVisuals.delete(id);
        if (reduced) {
          visual.g.remove();
        } else {
          animate(visual.g, {
            opacity: 0,
            duration: 150,
            ease: 'out(2)',
            onComplete: () => visual.g.remove(),
          });
        }
      }
    }

    // Animate entering nodes with crisp stagger
    if (!reduced && enteringNodes.length > 0) {
      const stepDelay = this.isFirstRender ? 36 : 24;
      enteringNodes.forEach(({ visual, node, originX, originY }, idx) => {
        const proxy = { x: originX, y: originY, opacity: 0 };
        const delay = Math.min(idx * stepDelay, 360);
        visual.anim = animate(proxy, {
          x: node.x,
          y: node.y,
          opacity: 1,
          duration: this.isFirstRender ? 420 : 300,
          delay,
          ease: 'out(3)',
          onUpdate: () => {
            visual.x = proxy.x;
            visual.y = proxy.y;
            visual.g.setAttribute('transform', `translate(${proxy.x.toFixed(1)}, ${proxy.y.toFixed(1)})`);
            visual.g.style.opacity = String(proxy.opacity);
          },
          onComplete: () => {
            visual.g.style.opacity = '';
          },
        });
      });
    }

    this.isFirstRender = false;
    this.renderMinimap(visibleNodes);
  }

  private subtreeHasMatch(node: LayoutNode): boolean {
    if (this.searchMatches.has(node.id)) return true;
    return (node.children ?? []).some((c) => this.subtreeHasMatch(c));
  }

  private branchHasMatch(node: LayoutNode): boolean {
    if (this.searchMatches.has(node.id)) return true;
    return this.subtreeHasMatch(node);
  }

  private buildNodeGroup(node: LayoutNode): SVGGElement {
    const g = createSvgEl('g', {
      class: 'mindmap-node',
      'data-id': node.id,
      tabindex: '0',
      role: 'button',
      'aria-label': `${node.title}${node.children?.length ? ` (${node.children.length} nhánh con)` : ''}`,
    });

    g.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selectNode(node.id, false);
    });

    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.selectNode(node.id, true);
      } else if (e.key === 'ArrowRight' && node.children?.length) {
        e.preventDefault();
        if (!node.expanded) this.toggleNode(node.id);
      } else if (e.key === 'ArrowLeft' && node.children?.length) {
        e.preventDefault();
        if (node.expanded) this.toggleNode(node.id);
      }
    });

    this.rebuildNodeInner(g, node);
    return g;
  }

  private rebuildNodeInner(g: SVGGElement, node: LayoutNode): void {
    g.innerHTML = '';

    const tokens = getBranchTokens(node.resolvedTheme);
    const isSelected = this.selectedId === node.id;
    const isMatched = this.searchMatches.has(node.id);
    const isStudied = this.studiedIds.has(node.id);
    const rx = node.depth === 0 ? 18 : node.depth === 1 ? 12 : node.depth === 2 ? 10 : 8;

    // Keyboard focus ring (visible only on :focus-visible)
    const focusRing = createSvgEl('rect', {
      class: 'node-focus-ring',
      x: -node.width / 2 - 4,
      y: -node.height / 2 - 4,
      width: node.width + 8,
      height: node.height + 8,
      rx: rx + 3,
      fill: 'none',
      stroke: 'var(--color-focus)',
      'stroke-width': 2.5,
      opacity: 0,
    });
    g.append(focusRing);

    // Static crisp search match frame (no infinite decorative pulse)
    if (isMatched) {
      const matchRing = createSvgEl('rect', {
        x: -node.width / 2 - 5,
        y: -node.height / 2 - 5,
        width: node.width + 10,
        height: node.height + 10,
        rx: rx + 4,
        fill: 'none',
        stroke: 'var(--color-match)',
        'stroke-width': 2.5,
        'stroke-dasharray': '6 3',
      });
      g.append(matchRing);
    }

    if (node.depth === 0) {
      this.drawRootCard(g, node, rx, isSelected);
    } else if (node.depth === 1) {
      this.drawBranchCard(g, node, rx, tokens, isSelected);
    } else if (node.depth === 2) {
      this.drawTopicCard(g, node, rx, tokens, isSelected, isStudied);
    } else {
      this.drawLeafCard(g, node, rx, tokens, isSelected, isStudied);
    }

    // Expand / collapse control for nodes with children (depth >= 1)
    if (node.depth >= 1 && node.children && node.children.length > 0) {
      const btnX = node.renderSide === 'right' ? node.width / 2 + 13 : -node.width / 2 - 13;
      const toggleG = createSvgEl('g', {
        class: 'node-toggle',
        transform: `translate(${btnX}, 0)`,
        role: 'button',
        'aria-label': node.expanded ? `Thu gọn ${node.title}` : `Mở rộng ${node.title}`,
      });

      const hitCircle = createSvgEl('circle', { r: 15, fill: 'transparent' });
      const circle = createSvgEl('circle', {
        r: 10.5,
        fill: node.expanded ? 'var(--color-surface-raised)' : tokens.color,
        stroke: tokens.color,
        'stroke-width': 1.75,
      });

      const label = createSvgEl('text', {
        x: 0,
        y: 3.8,
        'text-anchor': 'middle',
        fill: node.expanded ? tokens.color : tokens.ink,
        'font-size': node.expanded ? '14px' : node.children.length > 9 ? '9.5px' : '10.5px',
        'font-weight': '700',
        'font-variant-numeric': 'tabular-nums',
      });
      label.textContent = node.expanded ? '−' : `+${node.children.length}`;

      toggleG.append(hitCircle, circle, label);
      toggleG.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleNode(node.id);
      });
      g.append(toggleG);
    }
  }

  private drawRootCard(g: SVGGElement, node: LayoutNode, rx: number, isSelected: boolean): void {
    // Solid maritime mangrove frame with double cartographic inset border
    const card = createSvgEl('rect', {
      x: -node.width / 2,
      y: -node.height / 2,
      width: node.width,
      height: node.height,
      rx,
      fill: 'var(--color-accent)',
      stroke: isSelected ? 'var(--color-match)' : 'var(--color-accent-strong)',
      'stroke-width': isSelected ? 3 : 1.5,
      filter: 'url(#atlas-root-shadow)',
    });

    const innerFrame = createSvgEl('rect', {
      x: -node.width / 2 + 5,
      y: -node.height / 2 + 5,
      width: node.width - 10,
      height: node.height - 10,
      rx: rx - 4,
      fill: 'none',
      stroke: 'var(--color-accent-ink)',
      'stroke-opacity': 0.28,
      'stroke-width': 1,
    });

    const coord = createSvgEl('text', {
      class: 'node-coord-mono',
      x: 0,
      y: -27,
      'text-anchor': 'middle',
      fill: 'var(--color-accent-ink)',
      'fill-opacity': 0.82,
      'font-size': '10px',
      'font-weight': '500',
    });
    coord.textContent = "8°33'N   104°43'E";

    const title = createSvgEl('text', {
      class: 'node-title-display',
      x: 0,
      y: -4,
      'text-anchor': 'middle',
      fill: 'var(--color-accent-ink)',
      'font-size': '17px',
      'font-weight': '700',
      'letter-spacing': '-0.015em',
    });

    node.lines.forEach((line, idx) => {
      const tspan = createSvgEl('tspan', { x: 0, dy: idx === 0 ? '0' : '22' });
      tspan.textContent = line;
      title.append(tspan);
    });

    const sub = createSvgEl('text', {
      x: 0,
      y: 37,
      'text-anchor': 'middle',
      fill: 'var(--color-accent-ink)',
      'fill-opacity': 0.88,
      'font-size': '11.5px',
      'font-weight': '500',
    });
    sub.textContent = node.subtitle ?? 'GDĐP Lớp 8';

    g.append(card, innerFrame, coord, title, sub);
  }

  private drawBranchCard(
    g: SVGGElement,
    node: LayoutNode,
    rx: number,
    tokens: { color: string; soft: string; ink: string },
    isSelected: boolean,
  ): void {
    const card = createSvgEl('rect', {
      x: -node.width / 2,
      y: -node.height / 2,
      width: node.width,
      height: node.height,
      rx,
      fill: tokens.color,
      stroke: isSelected ? 'var(--color-ink)' : 'transparent',
      'stroke-width': isSelected ? 2.5 : 1,
      filter: 'url(#atlas-card-shadow)',
    });
    g.append(card);

    // Unified stroke icon
    if (node.icon) {
      const iconG = createSvgEl('g', {
        transform: `translate(${-node.width / 2 + 14}, -9) scale(0.75)`,
        fill: 'none',
        stroke: tokens.ink,
        'stroke-width': 2.1,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      });
      iconG.innerHTML = ICON_PATHS[node.icon];
      g.append(iconG);
    }

    const textX = -node.width / 2 + 40;
    const textEl = createSvgEl('text', {
      class: 'node-title-display',
      x: textX,
      y: -((node.lines.length - 1) * node.lineHeight) / 2 + 5,
      fill: tokens.ink,
      'font-size': '14px',
      'font-weight': '700',
    });
    node.lines.forEach((line, idx) => {
      const tspan = createSvgEl('tspan', {
        x: textX,
        dy: idx === 0 ? '0' : String(node.lineHeight),
      });
      tspan.textContent = line;
      textEl.append(tspan);
    });
    g.append(textEl);
  }

  private drawTopicCard(
    g: SVGGElement,
    node: LayoutNode,
    rx: number,
    tokens: { color: string; soft: string; ink: string },
    isSelected: boolean,
    isStudied: boolean,
  ): void {
    const card = createSvgEl('rect', {
      x: -node.width / 2,
      y: -node.height / 2,
      width: node.width,
      height: node.height,
      rx,
      fill: isSelected ? tokens.soft : 'var(--color-surface-raised)',
      stroke: isSelected ? tokens.color : 'var(--color-border)',
      'stroke-width': isSelected ? 2 : 1.25,
      filter: 'url(#atlas-card-shadow)',
    });
    g.append(card);

    // Structural inner spine bar anchored to branch side
    const spineX = node.renderSide === 'right' ? -node.width / 2 : node.width / 2 - 4;
    const spine = createSvgEl('rect', {
      x: spineX,
      y: -node.height / 2 + 5,
      width: 4,
      height: node.height - 10,
      rx: 2,
      fill: tokens.color,
    });
    g.append(spine);

    const startX = -node.width / 2 + (node.renderSide === 'right' ? 14 : 12);
    if (node.icon) {
      const iconG = createSvgEl('g', {
        transform: `translate(${startX}, -8) scale(0.67)`,
        fill: 'none',
        stroke: tokens.color,
        'stroke-width': 2.1,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      });
      iconG.innerHTML = ICON_PATHS[node.icon];
      g.append(iconG);
    }

    const textX = node.icon ? startX + 22 : startX;
    const textEl = createSvgEl('text', {
      x: textX,
      y: -((node.lines.length - 1) * node.lineHeight) / 2 + 4.5,
      fill: 'var(--color-ink)',
      'font-size': '13px',
      'font-weight': '600',
    });
    node.lines.forEach((line, idx) => {
      const tspan = createSvgEl('tspan', {
        x: textX,
        dy: idx === 0 ? '0' : String(node.lineHeight),
      });
      tspan.textContent = line;
      textEl.append(tspan);
    });
    g.append(textEl);

    if (isStudied) {
      this.appendStudiedBadge(g, node);
    }
  }

  private drawLeafCard(
    g: SVGGElement,
    node: LayoutNode,
    rx: number,
    tokens: { color: string; soft: string; ink: string },
    isSelected: boolean,
    isStudied: boolean,
  ): void {
    const card = createSvgEl('rect', {
      x: -node.width / 2,
      y: -node.height / 2,
      width: node.width,
      height: node.height,
      rx,
      fill: isSelected ? tokens.soft : 'var(--color-surface)',
      stroke: isSelected ? tokens.color : 'var(--color-border)',
      'stroke-width': isSelected ? 1.8 : 1,
    });
    g.append(card);

    const textX = -node.width / 2 + 13;
    const textEl = createSvgEl('text', {
      x: textX,
      y: -((node.lines.length - 1) * node.lineHeight) / 2 + 4.5,
      fill: isSelected ? 'var(--color-ink)' : 'var(--color-ink-secondary)',
      'font-size': '12.5px',
      'font-weight': isSelected ? '600' : '500',
    });
    node.lines.forEach((line, idx) => {
      const tspan = createSvgEl('tspan', {
        x: textX,
        dy: idx === 0 ? '0' : String(node.lineHeight),
      });
      tspan.textContent = line;
      textEl.append(tspan);
    });
    g.append(textEl);

    if (isStudied) {
      this.appendStudiedBadge(g, node);
    }
  }

  private appendStudiedBadge(g: SVGGElement, node: LayoutNode): void {
    const bx = node.renderSide === 'right' ? node.width / 2 - 8 : -node.width / 2 + 8;
    const by = -node.height / 2 + 2;
    const badge = createSvgEl('g', { transform: `translate(${bx}, ${by})` });
    const bg = createSvgEl('circle', {
      r: 7,
      fill: 'var(--color-done)',
      stroke: 'var(--color-surface-raised)',
      'stroke-width': 1.5,
    });
    const check = createSvgEl('path', {
      d: 'M -3 0.2 L -0.8 2.4 L 3.2 -2',
      fill: 'none',
      stroke: 'var(--color-ink-inverse)',
      'stroke-width': 1.6,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
    badge.append(bg, check);
    g.append(badge);
  }

  // ==================== CAMERA & MINIMAP ====================

  public applyCameraTransform(): void {
    this.viewportGroup.setAttribute(
      'transform',
      `translate(${this.camera.tx.toFixed(2)}, ${this.camera.ty.toFixed(2)}) scale(${this.camera.scale.toFixed(4)})`,
    );
    this.callbacks.onZoomChange(this.camera.scale);
    this.updateMinimapViewport();
  }

  public animateCameraTo(tx: number, ty: number, scale: number, animated = true): void {
    this.cameraAnim?.pause();
    if (!animated || prefersReducedMotion()) {
      this.camera.tx = tx;
      this.camera.ty = ty;
      this.camera.scale = scale;
      this.applyCameraTransform();
      return;
    }

    this.cameraAnim = animate(this.camera, {
      tx,
      ty,
      scale,
      duration: 420,
      ease: 'out(4)',
      onUpdate: () => this.applyCameraTransform(),
    });
  }

  public fitToScreen(branchId: string | null = null, animated = true): void {
    const targetBounds = computeVisibleBounds(this.root, branchId);
    const cw = this.container.clientWidth;
    const ch = this.container.clientHeight;
    if (!cw || !ch) return;

    const topSafe = 112;
    const bottomSafe = 74;
    const padX = cw < 640 ? 24 : 56;
    const padY = 32;

    const availW = Math.max(180, cw - padX * 2);
    const availH = Math.max(180, ch - topSafe - bottomSafe - padY * 2);

    const scale = Math.min(1.12, Math.max(0.24, Math.min(availW / targetBounds.width, availH / targetBounds.height)));
    const cx = targetBounds.minX + targetBounds.width / 2;
    const cy = targetBounds.minY + targetBounds.height / 2;

    const tx = cw / 2 - cx * scale;
    const ty = topSafe + (ch - topSafe - bottomSafe) / 2 - cy * scale;
    this.animateCameraTo(tx, ty, scale, animated);
  }

  public centerOnNode(nodeId: string, animated = true): void {
    const node = this.nodeMap.get(nodeId);
    if (!node) return;
    const cw = this.container.clientWidth;
    const ch = this.container.clientHeight;
    const targetScale = Math.max(this.camera.scale, 0.94);

    // Offset slightly left on wide screens when inspector drawer is open
    const drawerOffset = cw >= 960 && this.selectedId ? -170 : 0;
    const tx = cw / 2 + drawerOffset - node.x * targetScale;
    const ty = ch / 2 - node.y * targetScale;
    this.animateCameraTo(tx, ty, targetScale, animated);
  }

  public zoomBy(factor: number, animated = true): void {
    const cw = this.container.clientWidth / 2;
    const ch = this.container.clientHeight / 2;
    const nextScale = Math.min(2.2, Math.max(0.22, this.camera.scale * factor));
    const ratio = nextScale / this.camera.scale;
    const nextTx = cw - (cw - this.camera.tx) * ratio;
    const nextTy = ch - (ch - this.camera.ty) * ratio;
    this.animateCameraTo(nextTx, nextTy, nextScale, animated);
  }

  private renderMinimap(visibleNodes: LayoutNode[]): void {
    if (!this.minimapSvg) return;
    const pad = 40;
    const vbX = this.bounds.minX - pad;
    const vbY = this.bounds.minY - pad;
    const vbW = Math.max(200, this.bounds.width + pad * 2);
    const vbH = Math.max(120, this.bounds.height + pad * 2);

    this.minimapSvg.setAttribute('viewBox', `${vbX} ${vbY} ${vbW} ${vbH}`);

    const nodesGroup = this.minimapSvg.querySelector('#minimap-nodes') as SVGGElement | null;
    if (!nodesGroup) return;
    nodesGroup.innerHTML = '';

    for (const node of visibleNodes) {
      const tokens = getBranchTokens(node.resolvedTheme);
      const isDimmed = this.focusedBranchId !== null && node.depth > 0 && node.branchId !== this.focusedBranchId;
      const rect = createSvgEl('rect', {
        x: node.x - node.width / 2,
        y: node.y - node.height / 2,
        width: node.width,
        height: Math.max(16, node.height),
        rx: 6,
        fill: node.depth <= 1 ? tokens.color : 'var(--color-border-strong)',
        opacity: isDimmed ? 0.2 : node.depth === 0 ? 1 : 0.85,
      });
      nodesGroup.append(rect);
    }

    this.updateMinimapViewport();
  }

  private updateMinimapViewport(): void {
    if (!this.minimapSvg) return;
    const vpRect = this.minimapSvg.querySelector('#minimap-viewport') as SVGRectElement | null;
    if (!vpRect) return;

    const cw = this.container.clientWidth;
    const ch = this.container.clientHeight;
    if (!cw || !ch) return;

    const worldX = -this.camera.tx / this.camera.scale;
    const worldY = -this.camera.ty / this.camera.scale;
    const worldW = cw / this.camera.scale;
    const worldH = ch / this.camera.scale;

    vpRect.setAttribute('x', worldX.toFixed(1));
    vpRect.setAttribute('y', worldY.toFixed(1));
    vpRect.setAttribute('width', worldW.toFixed(1));
    vpRect.setAttribute('height', worldH.toFixed(1));
  }

  private bindMinimapGestures(): void {
    if (!this.minimapSvg) return;
    const mini = this.minimapSvg;

    const jumpToPointer = (e: PointerEvent) => {
      const rect = mini.getBoundingClientRect();
      const vb = mini.viewBox.baseVal;
      if (!rect.width || !rect.height || !vb.width || !vb.height) return;

      const scaleX = vb.width / rect.width;
      const scaleY = vb.height / rect.height;
      const uniform = Math.max(scaleX, scaleY);
      const renderedW = vb.width / uniform;
      const renderedH = vb.height / uniform;
      const offsetX = (rect.width - renderedW) / 2;
      const offsetY = (rect.height - renderedH) / 2;

      const worldX = vb.x + (e.clientX - rect.left - offsetX) * uniform;
      const worldY = vb.y + (e.clientY - rect.top - offsetY) * uniform;

      this.cameraAnim?.pause();
      this.camera.tx = this.container.clientWidth / 2 - worldX * this.camera.scale;
      this.camera.ty = this.container.clientHeight / 2 - worldY * this.camera.scale;
      this.applyCameraTransform();
    };

    mini.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.isMinimapDragging = true;
      mini.setPointerCapture(e.pointerId);
      jumpToPointer(e);
    });

    mini.addEventListener('pointermove', (e) => {
      if (!this.isMinimapDragging) return;
      jumpToPointer(e);
    });

    mini.addEventListener('pointerup', (e) => {
      this.isMinimapDragging = false;
      if (mini.hasPointerCapture(e.pointerId)) {
        mini.releasePointerCapture(e.pointerId);
      }
    });
  }

  private bindCanvasGestures(): void {
    this.container.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      const target = e.target as Element | null;
      if (target?.closest('.mindmap-node')) return;

      this.cameraAnim?.pause();
      this.isDragging = true;
      this.container.classList.add('is-grabbing');
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.startTx = this.camera.tx;
      this.startTy = this.camera.ty;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      this.camera.tx = this.startTx + (e.clientX - this.dragStartX);
      this.camera.ty = this.startTy + (e.clientY - this.dragStartY);
      this.applyCameraTransform();
    });

    window.addEventListener('mouseup', () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.container.classList.remove('is-grabbing');
    });

    this.container.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.cameraAnim?.pause();
        const factor = e.deltaY < 0 ? 1.09 : 0.92;
        const nextScale = Math.min(2.2, Math.max(0.22, this.camera.scale * factor));
        const rect = this.container.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        this.camera.tx = mx - (mx - this.camera.tx) * (nextScale / this.camera.scale);
        this.camera.ty = my - (my - this.camera.ty) * (nextScale / this.camera.scale);
        this.camera.scale = nextScale;
        this.applyCameraTransform();
      },
      { passive: false },
    );

    this.container.addEventListener(
      'touchstart',
      (e) => {
        this.cameraAnim?.pause();
        if (e.touches.length === 1) {
          this.isDragging = true;
          this.dragStartX = e.touches[0].clientX;
          this.dragStartY = e.touches[0].clientY;
          this.startTx = this.camera.tx;
          this.startTy = this.camera.ty;
        } else if (e.touches.length === 2) {
          this.isDragging = false;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          this.lastTouchDist = Math.hypot(dx, dy);
        }
      },
      { passive: true },
    );

    this.container.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 1 && this.isDragging) {
          this.camera.tx = this.startTx + (e.touches[0].clientX - this.dragStartX);
          this.camera.ty = this.startTy + (e.touches[0].clientY - this.dragStartY);
          this.applyCameraTransform();
        } else if (e.touches.length === 2 && this.lastTouchDist) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          const factor = dist / this.lastTouchDist;
          this.lastTouchDist = dist;

          const nextScale = Math.min(2.2, Math.max(0.22, this.camera.scale * factor));
          const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
          const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
          this.camera.tx = cx - (cx - this.camera.tx) * (nextScale / this.camera.scale);
          this.camera.ty = cy - (cy - this.camera.ty) * (nextScale / this.camera.scale);
          this.camera.scale = nextScale;
          this.applyCameraTransform();
        }
      },
      { passive: true },
    );

    this.container.addEventListener('touchend', () => {
      this.isDragging = false;
      this.lastTouchDist = null;
    });
  }
}
