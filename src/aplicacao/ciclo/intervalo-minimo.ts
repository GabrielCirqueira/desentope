/** Roda na hora e, se pedirem de novo cedo demais, uma vez depois do intervalo. */
export function criarIntervaloMinimo(rodar: () => void, intervaloEmMs: number) {
  let cronometro: ReturnType<typeof setTimeout> | null = null;
  let ultimo = Number.NEGATIVE_INFINITY;
  const agora = () => {
    if (cronometro !== null) clearTimeout(cronometro);
    cronometro = null;
    ultimo = Date.now();
    rodar();
  };
  return {
    pedido(): void {
      if (cronometro !== null) return;
      const espera = ultimo + intervaloEmMs - Date.now();
      if (espera <= 0) agora();
      else cronometro = setTimeout(agora, espera);
    },
    /** Sem esperar: a página está fechando. */
    agora,
  };
}
