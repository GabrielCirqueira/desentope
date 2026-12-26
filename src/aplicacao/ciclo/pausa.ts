/** O jogo anda só quando não há nenhum motivo para parar. */
export type MotivoDaPausa = 'hidden' | 'blur' | 'shop' | 'menu';

export function criarPausa(aoMudar: (pausado: boolean) => void) {
  const motivos = new Set<MotivoDaPausa>();
  return {
    set(motivo: MotivoDaPausa, ativo: boolean): void {
      const antes = motivos.size > 0;
      if (ativo) motivos.add(motivo);
      else motivos.delete(motivo);
      if (antes !== motivos.size > 0) aoMudar(motivos.size > 0);
    },
    tem: (motivo: MotivoDaPausa) => motivos.has(motivo),
    estaPausado: () => motivos.size > 0,
  };
}

export type Pausa = ReturnType<typeof criarPausa>;
