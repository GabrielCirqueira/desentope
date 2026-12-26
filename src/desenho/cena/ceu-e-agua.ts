// Cria o céu, a água, o reflexo e as fotos da cena.
import { Color, type Scene, type WebGLRenderer } from 'three';
import { AJUSTES_DO_ESTILO, type EstiloDeLuz } from '#configuracao/ambiente/estilos-de-luz';
import { CALOR_DO_PARQUE } from '#configuracao/parque/vida-do-parque';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import { BASE_DA_PRACA, pegarAreaBaixa } from '#configuracao/regioes/mapa';
import { IDS_DA_REGIAO, type IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarDesenhoDaAgua } from '#desenho/agua/agua';
import { acrescentarCeu } from '#desenho/ambiente/ceu/ceu';
import { criarDesenhoDoClima } from '#desenho/ambiente/clima';
import { acrescentarLuzes } from '#desenho/ambiente/luzes';
import { usarEstiloNasSuperficies } from '#desenho/ambiente/materiais/luz-em-faixas';
import type { ComparacaoDaRegiao } from '#desenho/cena/cena-das-regioes';
import { pegarRedemoinho } from '#desenho/efeitos/redemoinho';
import { type Comparacao, fotografarComparacao } from '#desenho/final/antes-e-depois';
import { parteDaPlantaDoParque } from '#desenho/parque/vida-do-parque';
import type { AnfitriaoDaRegiao } from '#desenho/regioes/regiao-atual';
import type { EstadoDoJogo } from '#regras/partida/estado';
import {
  pegarLimpoEmPorcentagem,
  pegarPecasDaPartida,
  pegarPecasDoTotal,
} from '#regras/partida/progresso';
import { areaBaixaDaRegiao } from '#regras/regioes/dados-da-regiao';

/** As fotos do antes e depois: da região em que se está, ou das três. */
export function criarFotos(
  desenhista: WebGLRenderer,
  cena: Scene,
  ceu: ReturnType<typeof criarCeuEAgua>,
  regioes: AnfitriaoDaRegiao,
) {
  const comparar = (estado: EstadoDoJogo): Comparacao => {
    const definirAgua = (metros: number): void => ceu.atualizar(estado, 0, metros);
    return fotografarComparacao(desenhista, cena, definirAgua, ceu.refletir, estado.regiao);
  };
  return {
    comparar,
    async compararCidade(estado: EstadoDoJogo): Promise<ComparacaoDaRegiao[]> {
      // Carrega tudo antes: depois as fotos saem de uma vez, sem um quadro no meio.
      await Promise.all(IDS_DA_REGIAO.map((id) => regioes.preparar(id)));
      const fotos = IDS_DA_REGIAO.map((regiao) => {
        regioes.mostrar(regiao);
        const ali = { ...estado, ...estado.lugaresDaRegiao[regiao], regiao };
        regioes.atualizar(ali, 0);
        return { regiao, images: comparar(ali) };
      });
      regioes.mostrar(estado.regiao);
      return fotos;
    },
  };
}

/** Céu, luzes e água, que mudam juntos conforme a partida anda. */
export function criarCeuEAgua(
  cena: Scene,
  desenhista: WebGLRenderer,
  ajuste: AjusteDaQualidade,
  atualizarSombras: () => void,
) {
  const ceu = acrescentarCeu(cena, desenhista);
  const { ambiente, sol } = acrescentarLuzes(cena, ajuste.tamanhoDoMapaDaSombra);
  const baseDoSol = sol.color.clone();
  const solQuente = new Color(CALOR_DO_PARQUE.corDoSol);
  const corDoEstilo = new Color();
  let calor = 0;
  /** No parque, cada planta feita esquenta a luz do sol; fora dele a luz volta ao normal. */
  const aquecerParque = (estado: EstadoDoJogo, segundos: number): void => {
    const meta =
      estado.regiao === 'park' ? parteDaPlantaDoParque(estado) * CALOR_DO_PARQUE.parteMaxima : 0;
    const passo = CALOR_DO_PARQUE.acompanhamentoPorSegundo * segundos;
    calor += Math.max(-passo, Math.min(passo, meta - calor));
    sol.color.copy(baseDoSol).lerp(solQuente, calor).multiply(corDoEstilo);
  };
  const agua = criarDesenhoDaAgua(pegarAreaBaixa(BASE_DA_PRACA), ceu, desenhista, ajuste.reflexo);
  cena.add(agua.malha);
  const clima = criarDesenhoDoClima({
    cena,
    ceu,
    ambiente,
    sol,
    water: agua.cor,
    atualizarSombras,
  });
  let regiaoDaAgua: IdDaRegiao = 'plaza';
  return {
    malhaDaAgua: agua.malha,
    direcaoDoSol: ceu.direcaoDoSol,
    refletir: agua.refletir,
    /** Realista ou Cartoon: vale no próximo quadro. */
    definirEstiloDeLuz(nome: EstiloDeLuz): void {
      const estilo = AJUSTES_DO_ESTILO[nome];
      corDoEstilo.set(estilo.corDoSol);
      clima.definirEstilo(estilo);
      usarEstiloNasSuperficies(estilo);
    },
    dispose() {
      agua.dispose();
      ceu.dispose();
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number, aguaEmMetros: number): void {
      if (estado.regiao !== regiaoDaAgua) {
        regiaoDaAgua = estado.regiao;
        agua.definirArea(areaBaixaDaRegiao(regiaoDaAgua));
      }
      ceu.passo(dtEmSegundos);
      aquecerParque(estado, dtEmSegundos);
      agua.atualizar(aguaEmMetros, dtEmSegundos, ceu.direcaoDoSol);
      agua.definirRedemoinho(pegarRedemoinho(estado.finale));
      const total = pegarPecasDoTotal();
      const progresso =
        estado.regiao === 'plaza'
          ? 1 - pegarPecasDaPartida(estado) / total
          : pegarLimpoEmPorcentagem(estado) / 100;
      clima.atualizar(progresso, dtEmSegundos);
    },
  };
}
