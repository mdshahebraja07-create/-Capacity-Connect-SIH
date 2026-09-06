/**
 * Global polyfills for serverless and Node.js environments
 * Prevents libraries like pdf-parse/pdfjs from crashing when DOM primitives are missing
 */
export function ensureGlobalPolyfills(): void {
  const g = globalThis as any;

  if (typeof g.DOMMatrix === 'undefined') {
    g.DOMMatrix = class DOMMatrix {
      a = 1; b = 0; c = 0; d = 1; e = 0; f = 0;
      m11 = 1; m12 = 0; m13 = 0; m14 = 0;
      m21 = 0; m22 = 1; m23 = 0; m24 = 0;
      m31 = 0; m32 = 0; m33 = 1; m34 = 0;
      m41 = 0; m42 = 0; m43 = 0; m44 = 1;
      is2D = true;
      isIdentity = true;
      constructor(_init?: any) {}
      translate(_tx = 0, _ty = 0) { return this; }
      scale(_sx = 1, _sy = 1) { return this; }
      multiply() { return this; }
      transformPoint(p?: any) { return p || { x: 0, y: 0 }; }
      inverse() { return this; }
    };
  }

  if (typeof g.Path2D === 'undefined') {
    g.Path2D = class Path2D {
      addPath(_path?: any, _transform?: any) {}
      closePath() {}
      moveTo(_x: number, _y: number) {}
      lineTo(_x: number, _y: number) {}
      bezierCurveTo() {}
      quadraticCurveTo() {}
      arc() {}
      rect() {}
    };
  }

  if (typeof g.ImageData === 'undefined') {
    g.ImageData = class ImageData {
      width = 0;
      height = 0;
      data = new Uint8ClampedArray(0);
      constructor(w = 0, h = 0) {
        this.width = w;
        this.height = h;
      }
    };
  }
}

// Execute immediately upon import
ensureGlobalPolyfills();
