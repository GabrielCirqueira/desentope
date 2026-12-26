// A venda que se vê: a caçamba mais próxima recebe o lixo que sai da mochila.
import type { Object3D, PerspectiveCamera, Scene } from 'three';
import { QUEDA_POR_MATERIAL } from '#configuracao/comercio/queda-na-cacamba';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarDesenhoDaCacamba } from '#desenho/comercio/cacamba';
import { criarVooDaVenda } from '#desenho/comercio/lixo-caindo-na-cacamba';
import { areaNaLinha, pecasParaFora } from '#regras/comercio/venda';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

type Cacamba = ReturnType<typeof criarDesenhoDaCacamba>;

/** A caçamba mais perto da pessoa. */
function maisPerto(cacambas: readonly Cacamba[], { jogador }: EstadoDoJogo): Cacamba | undefined {
  let melhor: Cacamba | undefined;
  let menos = Number.POSITIVE_INFINITY;
  for (const cacamba of cacambas) {
    const metros = Math.hypot(cacamba.lugar.x - jogador.x, cacamba.lugar.z - jogador.z);
    if (metros >= menos) continue;
    menos = metros;
    melhor = cacamba;
  }
  return melhor;
}

export function criarDesenhoDasVendas(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
) {
  const voo = criarVooDaVenda(cena, camera, modelos);
  let regiao: IdDaRegiao | null = null;
  let cacambas: Cacamba[] = [];
  let praca: Cacamba[] | null = null;
  let lancado = 0;

  /** A praça fica montada; a região de fora se monta a cada entrada, com caçambas novas. */
  const entrar = (id: IdDaRegiao): void => {
    if (cacambas !== praca) for (const cacamba of cacambas) cacamba.dispose();
    regiao = id;
    if (id === 'plaza' && praca) {
      cacambas = praca;
      return;
    }
    const raiz = cena.getObjectByName(id === 'plaza' ? 'praca' : `regiao-${id}`);
    // Só o objeto de fora: a malha dentro do modelo tem o mesmo nome.
    const achados: Object3D[] = [];
    raiz?.traverse((filho) => {
      if (filho.name === 'dumpster' && filho.parent?.name !== 'dumpster') achados.push(filho);
    });
    const achado = achados.map((objeto) => criarDesenhoDaCacamba(objeto, modelos));
    if (achado.length === 0) throw new Error(`A região ${id} não tem caçamba`);
    cacambas = achado;
    if (id === 'plaza') praca = achado;
  };

  /** Lança agora as peças que vão cair daqui a um voo. */
  const lancarVencido = (estado: EstadoDoJogo, ate: Cacamba): void => {
    const venda = estado.venda;
    const vencido = Math.min(venda.total, Math.floor(pecasParaFora(venda, venda.segundos)));
    for (; lancado < vencido; lancado++) {
      const area = areaNaLinha(estado, Math.max(0, lancado - venda.pecas));
      const id = dadosDe(estado).areas[area]?.id;
      voo.lancar(
        MATERIAIS.findIndex((area) => area.id === id),
        ate.pontoDaQueda,
      );
    }
  };

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type === 'vendaCaiu') {
        const id = MATERIAIS[evento.area]?.id;
        const peso = id ? QUEDA_POR_MATERIAL[id].peso : 1;
        maisPerto(cacambas, estado)?.pousar(evento.parte, peso, evento.cheio);
      }
      if (evento.type !== 'vendido') return;
      const cacamba = maisPerto(cacambas, estado);
      cacamba?.total(evento.dinheiro);
      cacamba?.batida(evento.carga !== 'part');
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      if (estado.regiao !== regiao) entrar(estado.regiao);
      const venda = estado.venda.segundos > 0;
      const alvo = venda ? maisPerto(cacambas, estado) : undefined;
      if (alvo) lancarVencido(estado, alvo);
      else lancado = 0;
      voo.atualizar(dtEmSegundos, !venda);
      for (const cacamba of cacambas)
        cacamba.atualizar(cacamba === alvo ? estado.venda : null, dtEmSegundos);
    },
  };
}
