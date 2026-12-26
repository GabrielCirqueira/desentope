// A vibração do controle: curta e fraca. Sem controle, ou num que não vibra, não faz nada.
export interface Vibracao {
  fraco: number;
  forte: number;
  emMs: number;
}

/** `escala` é a opção de tremor, de 0 (desligada) a 2. */
export function vibrar({ fraco, forte, emMs }: Vibracao, escala: number): void {
  if (escala <= 0 || typeof navigator === 'undefined' || !navigator.getGamepads) return;
  for (const controle of navigator.getGamepads()) {
    if (!controle?.connected) continue;
    controle.vibrationActuator
      ?.playEffect('dual-rumble', {
        duration: emMs,
        weakMagnitude: Math.min(1, fraco * escala),
        strongMagnitude: Math.min(1, forte * escala),
      })
      .catch((erro: unknown) => console.warn(erro));
  }
}
