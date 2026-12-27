// Compara o número que a barraca mostra com o medido jogando pelas regras, nos níveis 1, 5 e 10.
// Passa de 6% de diferença, reprova. Uso: npx vite-node scripts/medir/rendimento.ts
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import {
  forcaDoPuxao,
  monteDeExemplo,
  passoNaLamaDaArea,
  pecasPorSegundo,
  segundosPorMancha,
} from '#regras/comercio/rendimento-das-ferramentas';
import { potenciaDoGesto } from '#regras/ferramentas/comum/gestos';
import { limiteDoRasteloEm } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { passo } from '#regras/partida/passo';
import { ficarNoAlvo } from '../../testes/apoio/parar-diante.ts';
import { ehHoraDeSoltar } from '../../testes/apoio/soltar-na-faixa.ts';

const PASSO = 1 / 60;
const SEGUNDOS = 20;
const TOLERANCIA = 0.06;
let falhas = 0;

function preparar(ferramenta: IdDaFerramentaDeGari, nivel: number, areas: number): EstadoDoJogo {
  const estado = montarEstado({
    areas,
    niveis: { size: 8, strength: 11, speed: 5, backpack: 9 },
    ferramentas: { scrubber: 1, [ferramenta]: nivel },
    mao: ferramenta,
  });
  estado.travaErguida = true;
  return estado;
}

function conferir(nome: string, mostrado: number, medido: number, folga = 0): void {
  const bate = Math.abs(mostrado - medido) <= TOLERANCIA * medido + folga;
  if (!bate) falhas += 1;
  console.log(
    `${bate ? 'ok  ' : 'NAO '} ${nome}: mostrado ${mostrado.toFixed(2)}, medido ${medido.toFixed(2)}`,
  );
}

function usar(estado: EstadoDoJogo, alvo: Alvo, solta: boolean, recuando: boolean): void {
  ficarNoAlvo(estado, alvo);
  const acoes: Acao[] = [];
  if (!solta || !ehHoraDeSoltar(estado)) acoes.push({ type: 'usar' });
  if (recuando) acoes.push({ type: 'andar', x: 0, y: -1 });
  passo(estado, acoes, PASSO);
}

function medirMonte(estado: EstadoDoJogo, alvo: Alvo, solta: boolean, recuando: boolean): number {
  const cheio = alvo.pecas;
  let pecas = 0;
  for (let t = 0; t < SEGUNDOS; t += PASSO) {
    usar(estado, alvo, solta, recuando);
    pecas += cheio - alvo.pecasRestantes;
    alvo.pecasRestantes = cheio;
    estado.backpack.fill(0);
  }
  return pecas / SEGUNDOS;
}

for (const [ferramenta, areas] of [
  ['shovel', 7],
  ['axe', 4],
  ['sledgehammer', 7],
  ['grabber', 2],
  ['hook', 4],
] as const) {
  for (const nivel of [1, 5, 10]) {
    for (const naFaixa of ferramenta === 'shovel' ? [false, true] : [false]) {
      const estado = preparar(ferramenta, nivel, areas);
      const alvo = monteDeExemplo(estado, ferramenta);
      if (!alvo) throw new Error(`sem monte para ${ferramenta}`);
      alvo.pecasRestantes = alvo.pecas;
      const mostrado = pecasPorSegundo(estado, ferramenta, nivel, alvo, naFaixa);
      const solta = naFaixa || ferramenta === 'sledgehammer';
      const medido = medirMonte(estado, alvo, solta, ferramenta === 'hook');
      conferir(`${ferramenta} ${nivel}${naFaixa ? ' na faixa' : ''}`, mostrado, medido);
    }
  }
}

for (const nivel of [1, 5, 10]) {
  const estado = preparar('hook', nivel, 5);
  const puxao = potenciaDoGesto(estado, { strength: 1, capacidade: 1, alcanceEmMetros: 1 });
  conferir(
    `força do gancho ${nivel}`,
    forcaDoPuxao(nivel),
    puxao.strength / 0.4 / (puxao.emUmaVez ?? 1),
  );

  const lavando = preparar('hose', nivel, 0);
  const mancha = lavando.alvos.find(
    (item) => item.tipo === 'dirt' && item.area === lavando.indiceDaArea,
  );
  const espera = segundosPorMancha(lavando, nivel);
  if (mancha && espera) {
    let t = 0;
    for (; t < 30 && mancha.pecasRestantes > 0; t += PASSO) usar(lavando, mancha, false, false);
    conferir(`mangueira ${nivel}, segundos`, espera, t, PASSO);
  } else throw new Error('sem mancha');

  const varrendo = preparar('rake', nivel, 0);
  const folhas = monteDeExemplo(varrendo, 'rake');
  if (!folhas) throw new Error('sem folhas');
  for (let t = 0; t < 8; t += PASSO) {
    folhas.pecasRestantes = folhas.pecas;
    usar(varrendo, folhas, false, false);
  }
  const presas = varrendo.cargaDoRastelo.pecas.reduce((soma, quantas) => soma + (quantas ?? 0), 0);
  conferir(`rastelo ${nivel}, folhas`, limiteDoRasteloEm(nivel), presas);
}
for (const areas of [0, 3, 6]) {
  const estado = preparar('hook', 1, areas);
  estado.indiceDaArea = areas;
  console.log(
    `área ${estado.indiceDaArea}: ${Math.round(passoNaLamaDaArea(estado) * 100)}% do passo`,
  );
}
console.log(falhas === 0 ? 'tudo bate' : `${falhas} não batem`);
if (falhas > 0) process.exitCode = 1;
