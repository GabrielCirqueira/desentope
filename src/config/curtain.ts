// A cortina da troca de região (lote 10, tópico 184): a placa azul da marca desce, cobre a tela,
// e sobe quando a região nova já foi desenhada uma vez.
export const CURTAIN = {
  downSeconds: 0.3,
  upSeconds: 0.3,
  /** Quanto fica parada coberta, para o primeiro quadro da região nova sair escondido. */
  holdSeconds: 0.25,
} as const;
