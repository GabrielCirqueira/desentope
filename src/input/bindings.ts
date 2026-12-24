export type Binding =
  | 'forward'
  | 'back'
  | 'left'
  | 'right'
  | 'pull'
  | 'sweep'
  | 'interact'
  | 'pause'
  | 'run'
  | 'jump'
  | 'crouch';

// Usa `event.code`, a posição da tecla, para funcionar em qualquer teclado.
export const DEFAULT_BINDINGS: Readonly<Record<string, Binding>> = {
  KeyW: 'forward',
  KeyS: 'back',
  KeyA: 'left',
  KeyD: 'right',
  ArrowUp: 'forward',
  ArrowDown: 'back',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyE: 'interact',
  ShiftLeft: 'run',
  ShiftRight: 'run',
  Space: 'jump',
  ControlLeft: 'crouch',
  KeyC: 'crouch',
  Escape: 'pause',
  Mouse0: 'pull',
  Mouse2: 'sweep',
};
