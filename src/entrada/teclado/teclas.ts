// Qual tecla faz o quê.
export type Atalho =
  'forward' | 'back' | 'left' | 'right' | 'pull' | 'interact' | 'pause' | 'run' | 'jump' | 'crouch';

// Usa `event.code`, a posição da tecla, para funcionar em qualquer teclado.
// O Esc não está aqui: quem cuida dele é `aplicacao/abertura/fluxo-das-telas.ts`. Nos dois lugares, um aperto valeria por dois.
export const ATALHOS_DO_PADRAO: Readonly<Record<string, Atalho>> = {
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
