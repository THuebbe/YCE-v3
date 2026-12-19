/**
 * A JPEG of an on-screen preview, saved with an order (the booking Review
 * step and the agency's Edit display). Browser only.
 *
 * html-to-image copies the page by drawing it through an SVG
 * <foreignObject>. WebKit (every browser on iPhone and iPad, and Safari on
 * a Mac) often paints that SVG before the pictures inside it have decoded,
 * so the copy came out with the stakes and lawn but no sign art
 * (rehearsal 2026-12-16). So:
 * - Sign pictures in an SVG (the yard scene's <image>s) are left out of
 *   html-to-image's copy and drawn onto its canvas here, from fully loaded
 *   images, at the exact box each one has on screen. Plain canvas drawing
 *   has no such race.
 * - Anything else html-to-image still has to draw (an <img>, a CSS
 *   background picture, as in the older grid preview) gets one throwaway
 *   render first, so WebKit has decoded it by the real one.
 */
export async function capturePicture(
  node: HTMLElement,
  { backgroundColor, quality = 0.85, targetWidth = 1200 }: { backgroundColor: string; quality?: number; targetWidth?: number },
): Promise<string> {
  const { toCanvas } = await import('html-to-image');
  const pixelRatio = Math.min(3, Math.max(1, targetWidth / node.offsetWidth));

  // Measure before any await: the boxes are where the signs are right now
  const origin = node.getBoundingClientRect();
  const signs = Array.from(node.querySelectorAll('image')).map(el => ({
    src: hrefOf(el),
    box: relative(el.getBoundingClientRect(), origin),
    clip: el.ownerSVGElement ? relative(el.ownerSVGElement.getBoundingClientRect(), origin) : null,
    meet: (el.getAttribute('preserveAspectRatio') ?? '').trim() !== 'none',
  }));
  const loaded = Promise.all(signs.map(s => (s.src ? loadImage(s.src).catch(() => null) : Promise.resolve(null))));

  const options = {
    pixelRatio,
    backgroundColor,
    filter: (n: HTMLElement) => !(n instanceof SVGImageElement),
  };
  if (hasOtherPictures(node)) await toCanvas(node, options).catch(() => undefined);
  const canvas = await toCanvas(node, options);

  const ctx = canvas.getContext('2d');
  const images = await loaded;
  if (ctx) {
    signs.forEach((sign, i) => {
      const img = images[i];
      if (!img || !img.naturalWidth || sign.box.width <= 0 || sign.box.height <= 0) return;
      const r = sign.meet ? contain(img, sign.box) : sign.box;
      ctx.save();
      if (sign.clip) {
        ctx.beginPath();
        ctx.rect(sign.clip.left * pixelRatio, sign.clip.top * pixelRatio, sign.clip.width * pixelRatio, sign.clip.height * pixelRatio);
        ctx.clip();
      }
      ctx.drawImage(img, r.left * pixelRatio, r.top * pixelRatio, r.width * pixelRatio, r.height * pixelRatio);
      ctx.restore();
    });
  }
  return canvas.toDataURL('image/jpeg', quality);
}

type Box = { left: number; top: number; width: number; height: number };

const relative = (r: DOMRect, origin: DOMRect): Box => ({ left: r.left - origin.left, top: r.top - origin.top, width: r.width, height: r.height });

function hrefOf(el: SVGImageElement): string {
  return el.href?.baseVal || el.getAttribute('href') || el.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || '';
}

/** SVG's default preserveAspectRatio (xMidYMid meet): fit inside the box, centered */
function contain(img: HTMLImageElement, box: Box): Box {
  const scale = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
  const width = img.naturalWidth * scale;
  const height = img.naturalHeight * scale;
  return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2, width, height };
}

/** Loaded and decoded, so drawImage paints it on the first try */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // A picture from another site must allow it, or the canvas can't be saved
    if (new URL(src, window.location.href).origin !== window.location.origin) img.crossOrigin = 'anonymous';
    img.onload = () => {
      const ready = typeof img.decode === 'function' ? img.decode().catch(() => undefined) : Promise.resolve();
      ready.then(() => resolve(img));
    };
    img.onerror = () => reject(new Error(`Picture didn't load: ${src}`));
    img.src = src;
  });
}

/** Pictures html-to-image still draws itself: an <img>, or a CSS background picture */
function hasOtherPictures(node: HTMLElement): boolean {
  if (node.querySelector('img')) return true;
  return [node, ...Array.from(node.querySelectorAll<HTMLElement>('*'))].some(el => getComputedStyle(el).backgroundImage.includes('url('));
}
