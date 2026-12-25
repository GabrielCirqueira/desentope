export type Binding =
  'forward' | 'back' | 'left' | 'right' | 'pull' | 'interact' | 'pause' | 'run' | 'jump' | 'crouch';

// Usa `event.code`, a posição da tecla, para funcionar em qualquer teclado.
// O Esc não está aqui: quem cuida dele é `app/flow.ts`. Nos dois lugares, um aperto valeria por dois.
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
  Mouse0: 'pull',
};
