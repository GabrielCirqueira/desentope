// As partidas salvas por versões antigas abrem, continuam e terminam no robô (F46).
// Os arquivos de `testes/partidas-antigas/` saíram do robô de cada versão, nas marcas `antes-do-lote-*`.
import { readFileSync } from 'node:fs';
import { LIMITES } from '#aplicacao/partida/armazenamento';
import { ORDEM_DA_FERRAMENTA_DO_ROBO } from '#configuracao/partida/metas-de-ritmo';
import { interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import { restaurarEstado } from '#regras/partida/partida-salva';
import { comprarBem } from '../../testes/robo/estrategias.ts';
import { jogarPraca } from '../../testes/robo/robo.ts';

/** O que a versão antiga mostrava na hora de salvar: arquivo, dinheiro e áreas prontas. */
const SALVAMENTOS: readonly [string, number, number][] = [
  ['lote-8-comeco', 191, 1],
  ['lote-8-meio', 960, 4],
  ['lote-8-quase-fim', 28_831, 7],
  ['lote-9-comeco', 41, 1],
  ['lote-9-meio', 1819, 4],
  ['lote-9-quase-fim', 60_488, 7],
  ['lote-10-comeco', 41, 1],
  ['lote-10-meio', 1949, 4],
  ['lote-10-quase-fim', 60_236, 7],
];

let bad = 0;
console.log('partida | versão | dinheiro antes → agora | áreas antes → agora | terminou no robô');
for (const [nome, dinheiro, areas] of SALVAMENTOS) {
  const texto = readFileSync(
    new URL(`../../testes/partidas-antigas/${nome}.json`, import.meta.url),
    'utf8',
  );
  const versao = /"version":(\d+)/.exec(texto)?.[1];
  const retrato = interpretarSalvamento(texto, LIMITES);
  if (!retrato) {
    console.log(`${nome} | ${versao} | NÃO ABRIU`);
    bad++;
    continue;
  }
  const estado = restaurarEstado(retrato);
  const aberto = {
    dinheiro: estado.dinheiro,
    areas: estado.areas.filter((area) => area.done).length,
  };
  const rodar = jogarPraca(
    comprarBem,
    estado.semente,
    'easy',
    false,
    (fresco) => Object.assign(fresco, estado),
    ORDEM_DA_FERRAMENTA_DO_ROBO,
  );
  const acabou =
    rodar.estado.finale.etapa === 'done' && rodar.estado.areas.every((area) => area.done === true);
  const mesmo = aberto.dinheiro === dinheiro && aberto.areas === areas;
  if (!mesmo || !acabou) bad++;
  console.log(
    `${nome} | ${versao} | ${dinheiro} → ${aberto.dinheiro} | ${areas} → ${aberto.areas} | ${acabou ? 'sim' : 'NÃO'}, mais ${Math.round(rodar.totalEmSegundos / 60)} min`,
  );
}
console.log(bad ? `${bad} com problema` : 'as 9 certas');
process.exit(bad ? 1 : 0);
