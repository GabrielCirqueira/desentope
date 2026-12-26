// Cinco ordens de compra das ferramentas, e a rota cara.
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import type { Corrida } from '../../testes/robo/corrida.ts';
import { comprarBem } from '../../testes/robo/estrategias.ts';
import { formatarTempo } from '../../testes/robo/relatorio.ts';
import { jogarPraca } from '../../testes/robo/robo.ts';

const ORDERS: Record<string, readonly IdDaFerramentaDeGari[]> = {
  'mais barata primeiro': ['rake', 'grabber', 'shovel', 'hook', 'hose', 'axe', 'sledgehammer'],
  'pá antes de tudo': ['shovel', 'hook', 'hose', 'rake', 'grabber', 'axe', 'sledgehammer'],
  'mais cara primeiro': ['sledgehammer', 'axe', 'hose', 'hook', 'shovel', 'grabber', 'rake'],
  'gancho antes da pá': ['hook', 'shovel', 'rake', 'hose', 'grabber', 'sledgehammer', 'axe'],
  'sem machado nem marreta até o fim': [
    'hose',
    'rake',
    'hook',
    'grabber',
    'shovel',
    'axe',
    'sledgehammer',
  ],
};

let bad = 0;
const relatar = (nome: string, rodar: Corrida): void => {
  const pronto = rodar.estado.finale.etapa === 'done';
  if (!pronto) bad++;
  const areas = rodar.estado.areas.filter((area) => area.done).length;
  console.log(
    `${nome}: ${formatarTempo(rodar.totalEmSegundos)}${pronto ? '' : ` (NÃO TERMINOU, ${areas} áreas, $${Math.round(rodar.estado.dinheiro)})`} | ferramentas ${Object.keys(rodar.estado.ferramentas.niveis).join(' ')}`,
  );
};

for (const [nome, ordem] of Object.entries(ORDERS)) {
  relatar(nome, jogarPraca(comprarBem, 1, 'easy', false, undefined, ordem));
}
const caro = jogarPraca(comprarBem, 1, 'expensive');
relatar('rota expensive (ferramentas já dadas)', caro);
if (caro.totalEmSegundos < 100 * 60) bad++;
process.exit(bad ? 1 : 0);
