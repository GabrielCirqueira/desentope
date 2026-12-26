export interface PointerLock {
  isLocked(): boolean;
  request(): void;
  release(): void;
}

/** O navegador só prende o mouse depois de um clique. */
export function createPointerLock(
  element: HTMLElement,
  onChange: (locked: boolean) => void,
  onRefused: () => void,
): PointerLock {
  const isLocked = () => document.pointerLockElement === element;
  document.addEventListener('pointerlockchange', () => onChange(isLocked()));
  document.addEventListener('pointerlockerror', onRefused);
  return {
    isLocked,
    request() {
      // Recusa acontece se o clique for cedo demais depois de soltar; o próximo clique resolve.
      Promise.resolve(element.requestPointerLock()).catch((error: unknown) => {
        console.warn(error);
        onRefused();
      });
    },
    release() {
      if (isLocked()) document.exitPointerLock();
    },
  };
}
