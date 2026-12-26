// O movimento da ferramenta na mão a cada puxada.
import { type Object3D, Vector3 } from 'three';
import {
  DESENHO_DA_FERRAMENTA,
  type SensacaoDaFerramenta,
} from '#configuracao/ferramentas/comum/sensacao-na-mao';

/** Quanto de cada movimento, num momento da puxada. -1 a 1. */
export interface Movimento {
  alcance: number;
  mergulho: number;
  inclinacao: number;
}

/** O desenho da puxada: recebe o progresso de 0 a 1 e escreve em `out`. */
export type Curva = (progresso: number, paraFora: Movimento) => void;

/** O que o gesto soma ao lugar da ferramenta na mão. */
export interface DesvioDaMao {
  mover: Vector3;
  inclinacao: Vector3;
}

export interface ComportamentoDaFerramenta {
  readonly objeto: Object3D;
  readonly desvio: DesvioDaMao;
  /** Começa o movimento de uma puxada. */
  puxar(puxadasPorSegundo: number): void;
  /** `lowerMeters` abaixa a ferramenta inteira, na troca. */
  atualizar(dtEmSegundos: number, baixoEmMetros: number, segurado?: boolean): void;
}

/** Põe a ferramenta no lugar dela, somando a pose, o tranco da puxada e o quanto está abaixada. */
function porNaMao(
  objeto: Object3D,
  sensacao: SensacaoDaFerramenta,
  segurando: number,
  movimento: Movimento,
  desvio: DesvioDaMao,
  baixoEmMetros: number,
): void {
  const { segurada } = sensacao;
  const misturar = (from: number, ate: number | undefined): number =>
    ate === undefined ? from : from + (ate - from) * segurando;

  const x = misturar(sensacao.position[0], segurada?.position[0]);
  const y = misturar(sensacao.position[1], segurada?.position[1]);
  const z = misturar(sensacao.position[2], segurada?.position[2]);
  const rx = misturar(sensacao.giro[0], segurada?.giro[0]);
  const ry = misturar(sensacao.giro[1], segurada?.giro[1]);
  const rz = misturar(sensacao.giro[2], segurada?.giro[2]);
  const { alcanceEmMetros, mergulhoEmMetros, inclinacaoEmRadianos } = sensacao.pull;
  const { mover, inclinacao } = desvio;
  objeto.position.set(
    x + mover.x,
    y + mover.y - movimento.mergulho * mergulhoEmMetros - baixoEmMetros,
    z + mover.z - movimento.alcance * alcanceEmMetros,
  );
  objeto.rotation.set(
    rx + inclinacao.x + movimento.inclinacao * inclinacaoEmRadianos,
    ry + inclinacao.y,
    rz + inclinacao.z,
  );
}

/** O que toda ferramenta tem: parada no lugar e um movimento ao puxar. */
export function criarFerramenta(
  modelo: Object3D,
  sensacao: SensacaoDaFerramenta,
  curva: Curva,
): ComportamentoDaFerramenta {
  const objeto = modelo.clone();
  objeto.scale.setScalar(sensacao.escala * DESENHO_DA_FERRAMENTA.fatorDoTamanho);
  const movimento: Movimento = { alcance: 0, mergulho: 0, inclinacao: 0 };
  let duracao = sensacao.pull.segundos;
  const desvio: DesvioDaMao = { mover: new Vector3(), inclinacao: new Vector3() };
  let esquerda = 0;
  /** De 0 (posição de sempre) a 1 (posição de segurar). */
  let segurando = 0;
  porNaMao(objeto, sensacao, segurando, movimento, desvio, 0);
  let tempo = 0;

  /** Ferramenta ligada treme enquanto o botão está segurado. */
  const { segurada } = sensacao;
  const vibrar = (): void => {
    const metros = sensacao.continuo?.vibracaoEmMetros ?? 0;
    objeto.position.x += Math.sin(tempo * 90) * metros;
    objeto.position.y += Math.cos(tempo * 113) * metros;
  };

  return {
    objeto,
    desvio: desvio,
    puxar(puxadasPorSegundo) {
      duracao = Math.min(
        sensacao.pull.segundos,
        DESENHO_DA_FERRAMENTA.parteDaPuxadaMaxima / puxadasPorSegundo,
      );
      esquerda = duracao;
    },
    atualizar(dtEmSegundos, baixoEmMetros, segurado = false) {
      esquerda = Math.max(0, esquerda - dtEmSegundos);
      if (segurada) {
        const mudanca = dtEmSegundos / segurada.segundos;
        segurando = Math.min(1, Math.max(0, segurando + (segurado ? mudanca : -mudanca)));
      }
      movimento.alcance = 0;
      movimento.mergulho = 0;
      movimento.inclinacao = 0;
      if (esquerda > 0) curva(1 - esquerda / duracao, movimento);
      porNaMao(objeto, sensacao, segurando, movimento, desvio, baixoEmMetros);
      tempo += dtEmSegundos;
      if (segurado) vibrar();
    },
  };
}
