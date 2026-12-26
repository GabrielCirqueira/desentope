// O ritmo em várias sementes: uma linha por semente, com o que o D1 pede.
// Uso: vite-node scripts/robo/ritmo.ts 1 2 3 (uma ou mais sementes).
import { ORDEM_DA_FERRAMENTA_DO_ROBO } from '#configuracao/partida/metas-de-ritmo';
import { pegarMaiorEspera, pegarMaiorPausa } from '../../testes/robo/corrida.ts';
import { comprarBem } from '../../testes/robo/estrategias.ts';
import { jogarCidade, jogarPraca } from '../../testes/robo/robo.ts';

const marcar = (marcas: string[], nome: string): number =>
  Number(
    marcas
      .find((m) => m.startsWith(`${nome} `))
      ?.split(' ')
      .at(-1) ?? Number.NaN,
  );

for (const semente of process.argv.slice(2).map(Number).filter(Boolean)) {
  const limpo = jogarCidade(comprarBem, semente, false, ORDEM_DA_FERRAMENTA_DO_ROBO);
  const todos = jogarCidade(comprarBem, semente, true, ORDEM_DA_FERRAMENTA_DO_ROBO);
  const caro = jogarPraca(
    comprarBem,
    semente,
    'expensive',
    false,
    undefined,
    ORDEM_DA_FERRAMENTA_DO_ROBO,
  );
  const linha = {
    semente,
    pracaLimpa: marcar(limpo.marcas, 'praça'),
    pracaToda: marcar(todos.marcas, 'praça'),
    cityClean: limpo.totalEmSegundos,
    cidadeToda: todos.totalEmSegundos,
    parado: Math.max(pegarMaiorPausa(limpo), pegarMaiorPausa(todos)),
    espera: Math.max(pegarMaiorEspera(limpo), pegarMaiorEspera(todos)),
    caro: caro.totalEmSegundos,
  };
  console.log(JSON.stringify(linha));
}
