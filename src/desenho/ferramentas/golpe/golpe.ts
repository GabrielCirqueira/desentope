// O machado e a marreta: o golpe na mão e a peça que racha, tomba e quebra na frente do monte.
import type { PerspectiveCamera, Scene, Vector3 } from 'three';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { criarBordaAcesa } from '#desenho/ferramentas/golpe/borda-acesa';
import { criarPecas } from '#desenho/ferramentas/golpe/pecas-do-golpe';
import { machadoDaPose, marretaDaPose } from '#desenho/ferramentas/golpe/pose-do-golpe';
import { materialDe } from '#regras/ferramentas/comum/posse-e-troca';
import type { FerramentaDoGolpe } from '#regras/ferramentas/golpe/golpe';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

export function criarDesenhoDoGolpe(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
  ferramenta: DesenhoDaFerramenta,
  /** Lascas e tremor, no ponto da batida. */
  aoBatida: (ferramenta: FerramentaDoGolpe, lugar: Vector3) => void,
) {
  const pecas = criarPecas(cena, camera, modelos);
  let recuperacao: number = DESENHO_DO_GOLPE.recuperacaoEmSegundos;
  const borda = criarBordaAcesa();
  let alvoMostrado = -1;

  function pose(estado: EstadoDoJogo): void {
    const desvio = ferramenta.desvioDaMao();
    const { swing: golpe } = estado.gesto;
    if (!desvio) return;
    if (estado.ferramentas.segurado === 'axe') machadoDaPose(golpe.machadadaEmSegundos, desvio);
    if (estado.ferramentas.segurado === 'sledgehammer')
      marretaDaPose(golpe.elevacao, golpe.quedaEmSegundos, recuperacao, desvio);
  }

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'golpeAcertou') return;
      recuperacao = 0;
      const alvo = estado.alvos[evento.alvo];
      const id = alvo ? materialDe(alvo) : null;
      if ((id !== 'wood' && id !== 'concrete') || alvoMostrado !== evento.alvo) return;
      aoBatida(evento.ferramenta, pecas.impacto);
      if (evento.pecas > 0) pecas.quebrarAgora(id);
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      recuperacao += dtEmSegundos;
      pose(estado);
      const erguida =
        estado.ferramentas.segurado === 'sledgehammer' && estado.gesto.swing.elevacao >= 1;
      borda.atualizar(ferramenta.naMao(), erguida, dtEmSegundos);
      if (estado.alvoDaMira !== alvoMostrado) {
        alvoMostrado = estado.alvoDaMira;
        pecas.zerar();
      }
      pecas.mostrar(estado, estado.alvos[estado.alvoDaMira], dtEmSegundos);
      pecas.cair(dtEmSegundos);
    },
  };
}
