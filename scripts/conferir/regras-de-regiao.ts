// Confere as regras de região sem abrir o jogo: ida e volta, salvamento, partida antiga e
// andar nas três regiões. Uso: npx vite-node scripts/conferir/regras-de-regiao.ts

import { LIMITES } from '#aplicacao/partida/armazenamento';
import { empacotarSalvamento, interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { passo } from '#regras/partida/passo';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { entrarRegiao } from '#regras/regioes/regioes';

const SEMENTE = 1;
const PASSOS_DA_CAMINHADA = 6000;
const DT = 1 / 60;
const falhar: string[] = [];
const conferir = (ok: boolean, texto: string): void => {
  console.log(`${ok ? 'ok   ' : 'FALHA'} ${texto}`);
  if (!ok) falhar.push(texto);
};
const chave = (s: EstadoDoJogo): string =>
  JSON.stringify([s.areas, s.alvos, [...s.lodo.restante], s.reabertura]);
// O que o arquivo salvo guarda de verdade: o `done` das áreas é recalculado ao abrir.
const mantido = (s: EstadoDoJogo): string =>
  JSON.stringify([
    s.alvos.map((t) => [t.pecasRestantes, t.dano]),
    [...s.lodo.restante],
    s.reabertura.consertado,
    s.reabertura.shopOpen,
  ]);

const abrir = (estado: EstadoDoJogo): void => {
  estado.dinheiro = 1e6;
  estado.regioesAbertas = ['market', 'park'];
  for (const area of estado.areas) area.done = true;
};

// 1. praça → feira → praça devolve tudo igual
const a = criarEstadoInicial(SEMENTE);
// Um pouco de lixo já saiu, para a conferência não ser sobre um estado intocado.
for (const alvo of a.alvos.slice(0, 5)) alvo.pecasRestantes = Math.max(0, alvo.pecasRestantes - 2);
abrir(a);
const antes = chave(a);
const mantidoSalvo = mantido(a);
conferir(entrarRegiao(a, 'market'), 'entra na feira');
conferir(a.areas.length === 6, 'a feira nasce com as 6 áreas');
conferir(entrarRegiao(a, 'plaza'), 'volta para a praça');
conferir(chave(a) === antes, 'areas, targets, sludge e revival voltam idênticos');

// 2. salvar na feira e reabrir volta na feira
entrarRegiao(a, 'market');
const salvo = interpretarSalvamento(empacotarSalvamento(tirarRetrato(a)), LIMITES);
conferir(salvo !== null, 'o arquivo salvo na feira passa na validação');
if (salvo) {
  const b = restaurarEstado(salvo);
  conferir(b.regiao === 'market', 'reabrir volta na feira');
  conferir(
    Math.abs(b.jogador.x - a.jogador.x) < 0.01 && Math.abs(b.jogador.z - a.jogador.z) < 0.01,
    'a pessoa fica onde estava',
  );
  entrarRegiao(b, 'plaza');
  conferir(mantido(b) === mantidoSalvo, 'a praça guardada no arquivo volta idêntica');
}

// 3. partida antiga (sem os campos novos) abre na praça
const antigo = JSON.parse(empacotarSalvamento(tirarRetrato(criarEstadoInicial(SEMENTE)))) as Record<
  string,
  unknown
>;
antigo.region = undefined;
antigo.regionProgress = undefined;
antigo.regions = undefined;
const salvamentoAntigo = interpretarSalvamento(JSON.stringify({ ...antigo, version: 10 }), LIMITES);
conferir(
  salvamentoAntigo !== null && restaurarEstado(salvamentoAntigo).regiao === 'plaza',
  'partida antiga abre na praça',
);

// 4. andar em cada região sem atravessar parede nem cair
for (const id of ['plaza', 'market', 'park'] as const) {
  const s = criarEstadoInicial(SEMENTE);
  abrir(s);
  if (id !== 'plaza') {
    s.progressoDaRegiao.market = 9;
    entrarRegiao(s, 'market');
    if (id === 'park') {
      s.areas = Array.from({ length: 3 }, () => ({ done: true }) as never);
      s.dinheiro = 1e6;
      conferir(entrarRegiao(s, 'park'), 'entra no parque');
    }
  }
  const dados = dadosDaRegiao(id);
  let bad = 0;
  let travelled = 0;
  for (let i = 0; i < PASSOS_DA_CAMINHADA; i++) {
    const from = { x: s.jogador.x, z: s.jogador.z };
    const giro = Math.sin(i / 90) * 3 + (i % 400 < 200 ? 0 : Math.PI);
    s.jogador.giro = giro;
    passo(s, [{ type: 'andar', x: 0, y: 1, run: true }], DT);
    if (
      !dados.terreno.alturaEm(s.jogador.x, s.jogador.z) &&
      dados.terreno.alturaEm(s.jogador.x, s.jogador.z) !== 0
    )
      bad++;
    travelled += Math.hypot(s.jogador.x - from.x, s.jogador.z - from.z);
  }
  conferir(
    bad === 0,
    `${id}: ${PASSOS_DA_CAMINHADA} passos sem cair (andou ${travelled.toFixed(0)} m)`,
  );
}
console.log(falhar.length === 0 ? 'TUDO OK' : `FALHAS: ${falhar.length}`);
process.exit(falhar.length === 0 ? 0 : 1);
