// Espalha os lixos soltos.

import { MODELOS_DO_SOLTO_DA_FEIRA } from '#configuracao/feira/areas-da-feira';
import { COMECO_DO_JOGADOR } from '#configuracao/jogador/corpo';
import { CAMINHO_DO_COMECO, COLOCACAO, MODELOS_DO_SOLTO } from '#configuracao/lixo/espalhamento';
import type { AlvosDaArea, Contexto } from '#regras/lixo/espalhamento/contexto-da-area';
import { escolha, escolherModelo } from '#regras/lixo/espalhamento/escolher-modelo';
import { colocarLuz, pontosUtilizaveis } from '#regras/lixo/espalhamento/lugar-livre';
import type { Lugar, Ponto } from '#regras/lixo/espalhamento/lugares';
import { definirAlvo } from '#regras/lixo/espalhamento/por-no-lugar';

/** O ponto `i` da fila à frente de quem começa (olhando para -z com o giro de partida). */
function comecarPontoDoCaminho(i: number, sorteio: () => number): Ponto {
  const { quantidade, inicioEmMetros, fimEmMetros, variacaoEmMetros } = CAMINHO_DO_COMECO;
  const adiante =
    inicioEmMetros + ((fimEmMetros - inicioEmMetros) * i) / Math.max(1, quantidade - 1);
  const lado = (sorteio() - 0.5) * 2 * variacaoEmMetros;
  return { x: COMECO_DO_JOGADOR.x + lado, z: COMECO_DO_JOGADOR.z - adiante };
}

/** Soltos: um quinto nos lugares de propósito, o resto espalhado. */
export function colocarSolto(
  contexto: Contexto,
  grupo: AlvosDaArea,
  area: number,
  pontos: readonly Lugar[],
): void {
  const aoPontos = pontosUtilizaveis(contexto.dados, pontos, 'loose');
  const comPonto =
    aoPontos.length > 0 ? Math.floor(grupo.loose.length * COLOCACAO.parteDoPonto) : 0;
  const quantidadeDeCaminhos =
    !contexto.dados.gate && area === CAMINHO_DO_COMECO.area ? CAMINHO_DO_COMECO.quantidade : 0;
  const solta = contexto.dados.id === 'market' ? MODELOS_DO_SOLTO_DA_FEIRA : MODELOS_DO_SOLTO;
  for (const [i, alvo] of grupo.loose.entries()) {
    if (i < quantidadeDeCaminhos) {
      const p = comecarPontoDoCaminho(i, contexto.sorteio);
      contexto.colocado.push(p);
      definirAlvo(contexto.dados, alvo, p, escolherModelo(solta, contexto, alvo), contexto.sorteio);
      continue;
    }
    const ponto = i < comPonto ? escolha(aoPontos, contexto.sorteio) : null;
    // Vários no mesmo lugar ficam espalhados em volta dele.
    const p = ponto
      ? {
          x: ponto.x + (contexto.sorteio() - 0.5) * 0.8,
          z: ponto.z + (contexto.sorteio() - 0.5) * 0.8,
        }
      : colocarLuz(contexto, 'loose');
    contexto.colocado.push(p);
    const modelo = escolherModelo(solta, contexto, alvo);
    definirAlvo(contexto.dados, alvo, p, modelo, contexto.sorteio, ponto ? { y: ponto.y } : {});
  }
}
