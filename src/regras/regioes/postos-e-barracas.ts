// Os postos e as barracas das regiões de fora, lidos do mapa de cada uma.
import { USO_DOS_POSTOS } from '#configuracao/jogador/pontos-de-uso';
import type { RegrasDoConserto } from '#configuracao/reabertura/consertos';
import { type Mapa, modeloDeCaminho } from '#configuracao/regioes/mapa';
import type { MapaDaRegiao } from '#configuracao/regioes/mapa-da-regiao';
import { ACOES_DO_LUGAR } from '#configuracao/regioes/o-que-fazer-nos-lugares-vazios';
import type { Posto } from '#regras/regioes/dados-da-regiao';

/** Caçamba e barraca do mapa de uma região de fora, com o ponto onde a pessoa fica de frente. */
export function postosDe(mapa: Mapa): Posto[] {
  const saida: Posto[] = [];
  for (const item of mapa.items) {
    const nome: string = item.model;
    const tipo = nome.endsWith('dumpster') ? 'dumpster' : nome.endsWith('shop') ? 'shop' : null;
    if (tipo === null) continue;
    saida.push({
      tipo,
      x: item.position[0] + Math.sin(item.rotationY) * USO_DOS_POSTOS.posicaoEmMetros,
      z: item.position[2] + Math.cos(item.rotationY) * USO_DOS_POSTOS.posicaoEmMetros,
      raioEmMetros:
        tipo === 'dumpster'
          ? USO_DOS_POSTOS.raioDaCacambaEmMetros
          : USO_DOS_POSTOS.raioDaLojaEmMetros,
    });
  }
  return saida;
}

/** Os lugares vazios do mapa com ação `assemble` viram consertos sem peça quebrada. */
export function barracasDe(mapa: MapaDaRegiao): RegrasDoConserto[] {
  const saida: RegrasDoConserto[] = [];
  for (const lugar of mapa.slots) {
    const acao = ACOES_DO_LUGAR[lugar.id];
    if (!acao) continue;
    const inteiro = modeloDeCaminho(lugar.model) ?? 'stall-fruit';
    saida.push({
      quebrado: inteiro,
      inteiro,
      chaveDoNome: acao.chaveDoNome,
      x: lugar.position[0],
      z: lugar.position[2],
      rotationY: lugar.rotationY,
      precoEmDinheiro: acao.precoEmDinheiro,
      montar: true,
      plant: acao.plant === true,
      idDoLugar: lugar.id,
    });
  }
  return saida;
}
