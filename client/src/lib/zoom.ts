/**
 * no-stuck-zoom: snaps a pinch or focus zoom back to scale 1 by briefly capping the viewport's
 * maximum-scale, then restores the original viewport so pinch zoom works again.
 */
export function resetZoom(doc: Document = document, win: Window = window): boolean {
  const scale = win.visualViewport?.scale ?? 1;
  if (scale === 1) return false;
  const meta = doc.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (!meta) return false;
  const original = meta.getAttribute('content') ?? '';
  if (/maximum-scale/.test(original)) return false;
  meta.setAttribute('content', `${original}, maximum-scale=1`);
  win.requestAnimationFrame(() => meta.setAttribute('content', original));
  return true;
}
