// Junta tudo que está apertado e transforma em ações do jogo.
import { criarControle, type MapaDoControle } from '#entrada/controle/controle';
import type { EstadoDaEntrada } from '#entrada/intencao';
import { ATALHOS_DO_PADRAO, type Atalho } from '#entrada/teclado/teclas';

export interface GerenteDaEntrada {
  toque(codigo: string): void;
  soltar(codigo: string): void;
  moverOlhar(dx: number, dy: number): void;
  /** Solta tudo, ao perder o foco ou o mouse preso. */
  soltarTudo(): void;
  /** Preenche `out` e consome os toques únicos e o movimento do mouse. */
  ler(paraFora: EstadoDaEntrada): EstadoDaEntrada;
}

export function criarGerenteDaEntrada(
  mapaDoControle: MapaDoControle,
  atalhos: Readonly<Record<string, Atalho>> = ATALHOS_DO_PADRAO,
): GerenteDaEntrada {
  const segurado = new Set<Atalho>();
  // Guarda apertos mais curtos que um passo, para nenhum clique se perder.
  const tocado = new Set<Atalho>();
  const olhar = { x: 0, y: 0 };
  const controle = criarControle(mapaDoControle);
  const eixo = (positivo: Atalho, negativo: Atalho) =>
    Number(segurado.has(positivo)) - Number(segurado.has(negativo));

  return {
    toque(codigo) {
      const atalho = atalhos[codigo];
      if (!atalho || segurado.has(atalho)) return;
      segurado.add(atalho);
      tocado.add(atalho);
    },
    soltar(codigo) {
      const atalho = atalhos[codigo];
      if (atalho) segurado.delete(atalho);
    },
    moverOlhar(dx, dy) {
      olhar.x += dx;
      olhar.y += dy;
    },
    soltarTudo() {
      segurado.clear();
      tocado.clear();
      olhar.x = 0;
      olhar.y = 0;
    },
    ler(paraFora) {
      paraFora.mover.x = eixo('right', 'left');
      paraFora.mover.y = eixo('forward', 'back');
      paraFora.olhar.x = olhar.x;
      paraFora.olhar.y = olhar.y;
      paraFora.pull = segurado.has('pull') || tocado.has('pull');
      paraFora.run = segurado.has('run');
      paraFora.agachamento = segurado.has('crouch');
      paraFora.pulo = tocado.has('jump');
      paraFora.interagirSegurado = segurado.has('interact');
      paraFora.interagir = tocado.has('interact');
      paraFora.pausa = tocado.has('pause');
      paraFora.escolher = 0;
      paraFora.confirmar = false;
      paraFora.ferramenta = 0;
      paraFora.map = false;
      controle.ler(paraFora);
      tocado.clear();
      olhar.x = 0;
      olhar.y = 0;
      return paraFora;
    },
  };
}
