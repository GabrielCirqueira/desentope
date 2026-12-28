// Na partida nova as ferramentas liberam por fase, e ninguém fica preso em nenhuma ordem.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { IDS_DA_REGIAO, type IdDaRegiao } from '#configuracao/regioes/regioes';
import { comprarFerramenta, estaLiberada, quemTira } from '#regras/ferramentas/comum/posse-e-troca';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { sorteioEm } from '#regras/partida/sorteio';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { entrarRegiao } from '#regras/regioes/regioes';

/** A área se termina com o que já está liberado? O lodo é do Escovão, e o solto, das mãos. */
function daParaTerminar(estado: EstadoDoJogo, area: number): boolean {
  if (area === 7 && estado.regiao === 'plaza') {
    if (estado.areas.filter((outra) => outra.done).length < 4) return false;
  }
  return estado.alvos
    .filter((alvo) => alvo.area === area && alvo.tipo !== 'loose')
    .every((alvo) => quemTira(estado, alvo).some((id) => estaLiberada(estado, id)));
}

/** Limpa área por área na ordem pedida, pulando a que ainda não dá; falha se travar. */
function limparRegiao(estado: EstadoDoJogo, ordem: readonly number[]): void {
  const faltam = [...ordem];
  while (faltam.length > 0) {
    const vez = faltam.findIndex((area) => daParaTerminar(estado, area));
    expect(vez, `${estado.regiao}: preso em ${faltam.join(',')}`).toBeGreaterThanOrEqual(0);
    const [area = 0] = faltam.splice(vez, 1);
    const alvo = estado.areas[area];
    if (alvo) alvo.done = true;
  }
}

const embaralhar = (quantidade: number, semente: number): number[] =>
  Array.from({ length: quantidade }, (_, i) => i).sort(
    (a, b) => sorteioEm(semente, a) - sorteioEm(semente, b),
  );

it.each([0, 1, 2, 3, 4, 5])('ordem %i: sempre há uma área que dá para terminar', (semente) => {
  const estado = criarEstadoInicial(1);
  for (const regiao of IDS_DA_REGIAO as readonly IdDaRegiao[]) {
    if (regiao !== 'plaza') {
      estado.regioesAbertas.push(regiao);
      entrarRegiao(estado, regiao);
    }
    const quantidade = dadosDe(estado).areas.length;
    const ordem = embaralhar(quantidade, semente);
    limparRegiao(estado, semente === 0 ? [...ordem].sort((a, b) => a - b) : ordem);
  }
  expect(IDS_DAS_FERRAMENTAS_DE_GARI.every((id) => estaLiberada(estado, id))).toBe(true);
});

it('a compra é recusada antes da hora, e a partida antiga compra a marreta na praça', () => {
  const nova = montarEstado({ dinheiro: 100_000 });
  comprarFerramenta(nova, 'sledgehammer', []);
  expect(nova.ferramentas.niveis.sledgehammer).toBeUndefined();
  const antiga = montarEstado({ versaoDoMapa: 1, dinheiro: 100_000 });
  comprarFerramenta(antiga, 'sledgehammer', []);
  expect(antiga.ferramentas.niveis.sledgehammer).toBe(1);
});
