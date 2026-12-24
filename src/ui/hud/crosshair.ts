import type { Crosshair } from '../../sim/aim-target';
import '../styles/crosshair.css';

export interface CrosshairView {
  set(shape: Crosshair): void;
}

export function createCrosshair(parent: HTMLElement): CrosshairView {
  const element = document.createElement('div');
  element.className = 'crosshair crosshair-none';
  parent.append(element);
  let current: Crosshair = 'none';
  return {
    set(shape) {
      // Só toca no HTML quando a forma muda.
      if (shape === current) return;
      current = shape;
      element.className = `crosshair crosshair-${shape}`;
    },
  };
}
