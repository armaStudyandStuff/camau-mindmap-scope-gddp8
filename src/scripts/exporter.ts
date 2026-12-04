import type { LayoutBounds, LayoutNode } from './layout';

const SVG_NS = 'http://www.w3.org/2000/svg';

function resolveCssVariablesInSvg(sourceSvg: SVGSVGElement, clone: SVGSVGElement): void {
  const sourceEls = sourceSvg.querySelectorAll('*');
  const cloneEls = clone.querySelectorAll('*');
  const propsToBake = ['fill', 'stroke', 'color', 'stop-color'] as const;

  sourceEls.forEach((srcEl, index) => {
    const targetEl = cloneEls[index];
    if (!targetEl) return;
    const computed = getComputedStyle(srcEl);

    for (const prop of propsToBake) {
      const attrVal = targetEl.getAttribute(prop);
      if (attrVal && attrVal.includes('var(')) {
        const resolved = computed.getPropertyValue(prop);
        if (resolved) targetEl.setAttribute(prop, resolved);
      }
    }
  });
}

export function buildExportSvg(
  svg: SVGSVGElement,
  bounds: LayoutBounds,
): { svgString: string; width: number; height: number } {
  const pad = 48;
  const width = Math.ceil(bounds.width + pad * 2);
  const height = Math.ceil(bounds.height + pad * 2);

  const clone = svg.cloneNode(true) as SVGSVGElement;
  resolveCssVariablesInSvg(svg, clone);

  clone.setAttribute('xmlns', SVG_NS);
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  clone.setAttribute(
    'viewBox',
    `${(bounds.minX - pad).toFixed(1)} ${(bounds.minY - pad).toFixed(1)} ${width} ${height}`,
  );

  const rootStyles = getComputedStyle(document.documentElement);
  const canvasBg = rootStyles.getPropertyValue('--color-canvas').trim() || '#f4f7f8';

  const bgRect = document.createElementNS(SVG_NS, 'rect');
  bgRect.setAttribute('x', String(bounds.minX - pad));
  bgRect.setAttribute('y', String(bounds.minY - pad));
  bgRect.setAttribute('width', String(width));
  bgRect.setAttribute('height', String(height));
  bgRect.setAttribute('fill', canvasBg);
  clone.insertBefore(bgRect, clone.firstChild);

  const clonedViewport = clone.querySelector('#viewport-group');
  clonedViewport?.removeAttribute('transform');

  const styleEl = document.createElementNS(SVG_NS, 'style');
  styleEl.textContent = `
    text { font-family: "Be Vietnam Pro", system-ui, -apple-system, sans-serif; }
    .node-title-display { font-family: "Bricolage Grotesque", "Be Vietnam Pro", sans-serif; }
    .node-coord-mono { font-family: "JetBrains Mono", ui-monospace, monospace; }
  `;
  clone.insertBefore(styleEl, clone.firstChild);

  const serializer = new XMLSerializer();
  return { svgString: serializer.serializeToString(clone), width, height };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportAsSvg(svg: SVGSVGElement, bounds: LayoutBounds): void {
  const { svgString } = buildExportSvg(svg, bounds);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  downloadBlob(blob, 'mindmap-tu-nhien-ca-mau-gddp8.svg');
}

export function exportAsPng(
  svg: SVGSVGElement,
  bounds: LayoutBounds,
  onDone: (ok: boolean) => void,
): void {
  const { svgString, width, height } = buildExportSvg(svg, bounds);
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    onDone(false);
    return;
  }

  const img = new Image();
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  img.onload = () => {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob((pngBlob) => {
      if (!pngBlob) {
        onDone(false);
        return;
      }
      downloadBlob(pngBlob, 'mindmap-tu-nhien-ca-mau-gddp8.png');
      onDone(true);
    }, 'image/png');
  };

  img.onerror = () => {
    URL.revokeObjectURL(url);
    onDone(false);
  };

  img.src = url;
}

export function generateMarkdown(node: LayoutNode, depth = 0): string {
  let md = '';
  if (depth === 0) {
    md += `# ${node.title}\n\n`;
  } else if (depth === 1) {
    md += `## ${node.title}\n`;
  } else if (depth === 2) {
    md += `### ${node.title}\n`;
  } else {
    const indent = '  '.repeat(depth - 3);
    md += `${indent}- ${node.title}\n`;
  }

  if (node.children && node.children.length > 0) {
    for (const child of node.children) {
      md += generateMarkdown(child, depth + 1);
    }
    if (depth === 1) md += '\n';
  }
  return md;
}

export function exportAsMarkdown(root: LayoutNode): void {
  const content = generateMarkdown(root);
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  downloadBlob(blob, 'mindmap-tu-nhien-ca-mau-gddp8.md');
}
