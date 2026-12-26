// O robô joga a cidade inteira fazendo tudo, e diz o que ficou sem fazer e por quê.

import { CONSERTO } from '#configuracao/reabertura/consertos';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { passo } from '#regras/partida/passo';
import { etapaDoConserto, podePagar } from '#regras/reabertura/consertos';
import { etapaDaLoja, pontoDaPorta } from '#regras/reabertura/lojas';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { portalProximoDaqui } from '#regras/regioes/portoes';
import { entrarRegiao } from '#regras/regioes/regioes';
import { colocarEm } from '../../testes/apoio/parar-diante.ts';
import { comprarBem } from '../../testes/robo/estrategias.ts';
import { jogarCidade } from '../../testes/robo/robo.ts';

/** Segura o E diante de cada um que falta e conta quem ficou com ele. */
function porque(estado: EstadoDoJogo): void {
  for (const regiao of ['plaza', 'market', 'park'] as const) {
    entrarRegiao(estado, regiao);
    const dados = dadosDaRegiao(regiao);
    const pontos = [
      ...dados.consertos.map((regra, indice) => ({
        nome: `conserto ${indice}`,
        done: () => estado.reabertura.consertado[indice] === true,
        x: regra.x,
        z: regra.z - CONSERTO.alcanceEmMetros / 2,
      })),
      ...dados.lojas.map((_, indice) => ({
        nome: `loja ${indice}`,
        done: () => estado.reabertura.shopOpen[indice] === true,
        ...pontoDaPorta(dados, indice),
      })),
    ];
    for (const ponto of pontos) {
      if (ponto.done()) continue;
      colocarEm(estado, ponto.x, ponto.z, 1);
      passo(estado, [], 0.1);
      for (let i = 0; i < 80 && !ponto.done(); i++) passo(estado, [{ type: 'segurarE' }], 0.1);
      console.log(
        `  ${regiao} ${ponto.nome}: ${ponto.done() ? 'saiu' : 'não saiu'} | perto: ${pegarInteracaoProximoDaqui(estado)} | portão: ${portalProximoDaqui(estado)} | segurando: ${estado.reabertura.tipoDaSegurada} ${estado.reabertura.indiceDaSegurada} | em ${estado.jogador.x.toFixed(1)},${estado.jogador.z.toFixed(1)}`,
      );
    }
  }
}

const seeds = process.argv.filter((arg) => /^\d+$/.test(arg)).map(Number);
let bad = 0;
const relogio = (segundos: number): string =>
  `${Math.floor(segundos / 3600)}h${String(Math.floor(segundos / 60) % 60).padStart(2, '0')}`;

for (const semente of seeds.length ? seeds : [1, 2, 3]) {
  const rodar = jogarCidade(comprarBem, semente, true);
  const { estado } = rodar;
  const marcas = rodar.marcas.map((marca) =>
    marca.replace(/ (\d+)$/, (_, s) => ` ${relogio(Number(s))}`),
  );
  console.log(`\nsemente ${semente}: ${marcas.join(' | ')}`);
  console.log(
    `tempo ${relogio(rodar.totalEmSegundos)} | dinheiro $${Math.round(estado.dinheiro)} | Cidade 100%: ${estado.cidadePerfeita}`,
  );
  for (const regiao of ['plaza', 'market', 'park'] as const) {
    entrarRegiao(estado, regiao);
    if (estado.regiao !== regiao) continue;
    const dados = dadosDaRegiao(regiao);
    const faltando = dados.consertos.flatMap((regra, indice) =>
      estado.reabertura.consertado[indice]
        ? []
        : [
            `${indice} ${regra.idDoLugar ?? ''} (${etapaDoConserto(estado, indice)}${podePagar(estado, indice) ? '' : ', sem dinheiro ou adubo'}, adubo ${estado.reabertura.adubo ?? 0})`,
          ],
    );
    const lojas = dados.lojas.flatMap((_, indice) =>
      estado.reabertura.shopOpen[indice] ? [] : [`${indice} (${etapaDaLoja(estado, indice)})`],
    );
    const pronto = estado.areas.filter((area) => area.done).length;
    console.log(
      `${regiao}: áreas ${pronto}/${estado.areas.length} | consertos ${dados.consertos.length - faltando.length}/${dados.consertos.length} | lojas ${dados.lojas.length - lojas.length}/${dados.lojas.length}`,
    );
    if (faltando.length) console.log(`  falta consertar: ${faltando.join('; ')}`);
    if (lojas.length) console.log(`  falta reabrir: ${lojas.join('; ')}`);
  }
  if (process.argv.includes('porque')) porque(estado);
  if (!estado.cidadePerfeita) bad++;
}
process.exit(bad ? 1 : 0);
