// Usar e não tirar nada diz por quê: mochila cheia, ferramenta que falta ou lama em volta.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { motivoDaRecusa } from '#regras/lixo/alvos/recusa-do-uso';
import { porEmMochila } from '#regras/lixo/mochila/mochila';

/** As mãos num monte que elas não tiram. */
function mirarOQueAsMaosNaoTiram() {
  const estado = montarEstado({ dinheiro: 0 });
  estado.ferramentas.segurado = 'hands';
  estado.alvoDaMira = estado.alvos.findIndex(
    (alvo) => alvo.tipo === 'pile' && !tiraDaFerramenta(estado, 'hands', alvo),
  );
  return estado;
}

it('a ferramenta errada é dita pelo nome, e a mochila cheia vem antes dela', () => {
  const estado = mirarOQueAsMaosNaoTiram();
  expect(motivoDaRecusa(estado)).not.toBeNull();
  expect(['full', 'mud', 'areas']).not.toContain(motivoDaRecusa(estado));
  porEmMochila(estado, 0, 10_000);
  expect(motivoDaRecusa(estado)).toBe('full');
});

it('o ralo com lama em volta pede para limpar', () => {
  const estado = montarEstado({ dinheiro: 0 });
  estado.alvoDaMira = estado.alvos.findIndex((alvo) => alvo.tipo === 'drain');
  estado.ferramentas.segurado = 'hands';
  expect(motivoDaRecusa(estado)).toBe('mud');
});
