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
  ler(saida: EstadoDaEntrada): EstadoDaEntrada;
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
      controle.esquecerApertos();
      segurado.clear();
      tocado.clear();
      olhar.x = 0;
      olhar.y = 0;
    },
    ler(saida) {
      saida.mover.x = eixo('right', 'left');
      saida.mover.y = eixo('forward', 'back');
      saida.olhar.x = olhar.x;
      saida.olhar.y = olhar.y;
      saida.pull = segurado.has('pull') || tocado.has('pull');
      saida.run = segurado.has('run');
      saida.agachamento = segurado.has('crouch');
      saida.pulo = tocado.has('jump');
      saida.interagirSegurado = segurado.has('interact');
      saida.interagir = tocado.has('interact');
      saida.pausa = tocado.has('pause');
      saida.escolher = 0;
      saida.confirmar = false;
      saida.ferramenta = 0;
      saida.map = false;
      saida.missoes = false;
      controle.ler(saida);
      tocado.clear();
      olhar.x = 0;
      olhar.y = 0;
      return saida;
    },
  };
}
