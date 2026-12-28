// O desenho de uma região fora da praça: monta o mapa dela por inteiro e se
// solta por inteiro. Modelos e materiais comuns ficam no carregador, então soltar só libera o que
// este desenho criou: as malhas juntadas do mapa.

import { Group, Mesh, type Scene } from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { ENFEITES_DA_BARRACA } from '#configuracao/feira/vida-da-feira';
import { pegarModelosDoMapa } from '#configuracao/regioes/mapa';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { loteRepetido, manterParaForaDeReflexo } from '#desenho/cena/instancias/pecas-em-lote';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarDesenhoDasBarracas } from '#desenho/feira/barracas';
import { criarRuaDaFeira } from '#desenho/feira/rua-da-feira';
import { criarVidaDaFeira } from '#desenho/feira/vida-da-feira';
import { criarMoradores } from '#desenho/moradores/moradores';
import { criarVidaDoParque } from '#desenho/parque/vida-do-parque';
import { acrescentarMapa } from '#desenho/regioes/mapa';
import { criarPortaoDeVolta } from '#desenho/regioes/portao-de-volta';
import { pegarModelosDoPortal } from '#desenho/regioes/portoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export interface DesenhoDaRegiao {
  atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void;
  dispose(): void;
}

/** Os modelos que o mapa da região pede. */
export function pegarModelosDaRegiao(regiao: IdDaRegiao): NomeDoModelo[] {
  const dados = dadosDaRegiao(regiao);
  return [
    ...new Set([
      ...pegarModelosDoMapa(dados.mapa),
      ...pegarModelosDoPortal(),
      ...dados.consertos.map((conserto) => conserto.inteiro),
      ...(regiao === 'market'
        ? ([ENFEITES_DA_BARRACA.caixote, ENFEITES_DA_BARRACA.escala] as NomeDoModelo[])
        : []),
    ]),
  ];
}

export function criarDesenhoDaRegiao(
  cena: Scene,
  modelos: AcervoDeModelos,
  regiao: IdDaRegiao,
): DesenhoDaRegiao {
  const grupo = new Group();
  grupo.name = `regiao-${regiao}`;
  const volta = criarPortaoDeVolta(grupo, modelos, regiao);
  acrescentarMapa(grupo, modelos, dadosDaRegiao(regiao).mapa, volta.escondidos, regiao);
  const barracas = criarDesenhoDasBarracas(grupo, modelos, regiao);
  const moradores = criarMoradores(grupo, modelos);
  const vida =
    regiao === 'park'
      ? criarVidaDoParque(grupo, modelos)
      : regiao === 'market'
        ? criarVidaDaFeira(grupo, modelos)
        : null;
  cena.add(grupo);
  // Barracas, balanças, caixotes e vendedores iguais saem numa chamada só.
  const lotes = loteRepetido(grupo, [grupo]);
  const rua = regiao === 'market' ? criarRuaDaFeira(grupo, modelos) : null;
  if (!modelos.sombrasDoDetalhe) manterParaForaDeReflexo(grupo);
  return {
    atualizar(estado, dt) {
      barracas.atualizar(estado, dt);
      moradores.atualizar(estado, dt);
      vida?.atualizar(estado, dt);
      rua?.atualizar(estado, dt);
      for (const lote of lotes) lote.atualizar();
    },
    dispose() {
      vida?.dispose();
      rua?.dispose();
      barracas.dispose();
      volta.dispose();
      cena.remove(grupo);
      grupo.traverse((objeto) => {
        if (objeto instanceof Mesh) objeto.geometry.dispose();
      });
    },
  };
}
