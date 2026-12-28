// Os nomes das áreas e a porcentagem de cada região, na lista de missões.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { IDS_DA_REGIAO } from '#configuracao/regioes/regioes';
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import { limpoDaRegiao } from '#regras/missoes/ver-da-regiao';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

it.each(IDS_DA_REGIAO)('%s: nenhuma área repete o nome de outra', (regiao) => {
  const nomes = dadosDaRegiao(regiao).areas.map((_, indice) => nomeDaArea(2, regiao, indice));
  expect(new Set(nomes).size).toBe(nomes.length);
  expect(nomes).not.toContain('');
});

it('a feira diz os dois materiais', () => {
  expect(nomeDaArea(2, 'market', 4)).toBe('Madeira e metal');
});

it('região que ninguém visitou está em 0%, mesmo com a praça limpa', () => {
  const estado = montarEstado({ limpo: 100 });
  expect(limpoDaRegiao(estado, 'plaza')).toBe(100);
  expect(limpoDaRegiao(estado, 'market')).toBe(0);
});
