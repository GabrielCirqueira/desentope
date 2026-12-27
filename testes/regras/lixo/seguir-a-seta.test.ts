// Quem segue só a seta leva qualquer área de 95% a 100% em até 90 segundos.
import { describe, expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { escolherSeta } from '#interface/painel/mira/qual-seta';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { terminarAlvo } from '#regras/lixo/alvos/terminar-alvo';
import { pagarInteiro } from '#regras/lixo/alvos/tirar-pecas';
import { limpoSemRalo } from '#regras/lixo/areas/onde-esta-o-resto';
import { limpoAutomaticoEm } from '#regras/lodo/apagar-lodo';
import { apagarParte } from '#regras/lodo/limpar-de-uma-vez';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';
import { colocarEm, ficarNoAlvo } from '../../apoio/parar-diante';
import { passo } from '../../apoio/passo-vigiado';
import { andar, ehCheio, equiparEscovao, segurar, vender } from '../../robo/andar-e-vender';
import { type Corrida, criarCorrida, criarSessao, type Sessao } from '../../robo/corrida';
import { puxar } from '../../robo/puxar-alvos';

const LIMITE_EM_SEGUNDOS = 90;
const REGIOES: readonly IdDaRegiao[] = ['plaza', 'market', 'park'];
const naoCompra = (): null => null;

/** Tira alvos, em ordem embaralhada, até a área chegar a 95%, e deixa um pouco de lama. */
function deixarQuaseLimpa(estado: EstadoDoJogo, area: number, giro: number): void {
  const ordem = ({ indice }: Alvo): number => ((indice + giro) * 7919) % 1009;
  const daArea = estado.alvos
    .filter((alvo) => alvo.area === area && alvo.tipo !== 'drain')
    .sort((a, b) => ordem(a) - ordem(b));
  for (const alvo of daArea) {
    if (limpoSemRalo(estado, area) >= 95) break;
    if (alvo.pecasRestantes === 0) continue;
    pagarInteiro(estado, alvo, []);
    terminarAlvo(estado, alvo, []);
  }
  const { lodo } = estado;
  const sobra = limpoAutomaticoEm(lodo, area) / (lodo.total[area] ?? 1);
  apagarParte(lodo, area, 1 - sobra - 0.02);
}

function esfregarEm(sessao: Sessao, x: number, z: number): void {
  const { estado } = sessao;
  andar(sessao, x, z);
  equiparEscovao(sessao);
  const { limpando } = estado.ferramentaDoChao;
  if (limpando) passo(estado, [], 0);
  for (const direcao of [1, -1] as const) {
    for (let n = 0; n < 8; n++) {
      if (ehCheio(estado)) vender(sessao);
      colocarEm(estado, x + direcao * (n - 4) * 0.4, z, direcao);
      segurar(sessao, 'clean');
    }
  }
}

function seguirSeta(sessao: Sessao): void {
  const { estado } = sessao;
  const { ponto } = estado.resto;
  if (!ponto) {
    segurar(sessao, 'walk');
    return;
  }
  const { tipo, x, z } = ponto;
  const alvo: Alvo | undefined = estado.alvos.find(
    (outro) => outro.x === x && outro.z === z && (tipo === 'raro' || outro.pecasRestantes > 0),
  );
  if (tipo === 'raro' && alvo) {
    andar(sessao, x, z);
    ficarNoAlvo(estado, alvo);
    segurar(sessao, 'pile');
  } else if (alvo && tipo !== 'loose' && tipo !== 'lama' && !(tipo === 'pile' && desabou(alvo)))
    puxar(sessao, alvo);
  else esfregarEm(sessao, x, z);
}

const desabou = (alvo: Alvo): boolean => alvo.pecasRestantes <= alvo.pecas / 4;

function terminarArea(regiao: IdDaRegiao, area: number, giro: number): Corrida {
  const nivel = 4 + area;
  const estado = montarEstado({
    regiao,
    semente: giro + 1,
    niveis: { size: nivel, strength: nivel + 4, speed: 3, backpack: nivel + 2 },
    ajuste: (dele) => {
      dele.travaErguida = true;
      deixarQuaseLimpa(dele, area, giro);
    },
  });
  const [x, z] = dadosDe(estado).centrosDaArea[area] ?? [0, 0];
  Object.assign(estado.jogador, { x, z });
  passo(estado, [], 0.1);
  passo(estado, [], 0.3);
  expect(estado.resto.area).toBe(area);
  const corrida = criarCorrida(estado);
  const sessao = criarSessao(corrida, naoCompra, { reabre: false, carrinho: false });
  while (!estado.areas[area]?.done && corrida.totalEmSegundos < 300) seguirSeta(sessao);
  return corrida;
}

describe.each(REGIOES)('%s', (regiao) => {
  const areas = dadosDaRegiao(regiao).areas.map((_, area) => area);
  it.each(areas)('área %i fecha seguindo a seta', (area) => {
    for (const giro of [0, 3]) {
      const { estado, totalEmSegundos } = terminarArea(regiao, area, giro);
      expect(estado.areas[area]?.done, JSON.stringify(estado.resto)).toBe(true);
      expect(totalEmSegundos).toBeLessThanOrEqual(LIMITE_EM_SEGUNDOS);
    }
  });
});

it('resto sem acesso conta como limpo e é avisado', () => {
  const estado = montarEstado({ niveis: { size: 5 } });
  deixarQuaseLimpa(estado, 0, 0);
  const preso = estado.alvos.find((alvo) => alvo.area === 0 && alvo.pecasRestantes > 0);
  if (!preso) throw new Error('nada sobrou na área');
  Object.assign(preso, { x: 500, z: 500 });
  const [x, z] = dadosDe(estado).centrosDaArea[0] ?? [0, 0];
  Object.assign(estado.jogador, { x, z });
  const eventos = [...passo(estado, [], 0.1), ...passo(estado, [], 0.3)];
  expect(eventos.some(({ type }) => type === 'restoSemAcesso')).toBe(true);
  expect(preso.pecasRestantes).toBe(0);
});

it('ir vender não faz esquecer a área em 97%, mesmo com um pedido ativo', () => {
  const estado = montarEstado({
    regiao: 'market',
    ajuste: (dele) => {
      dele.travaErguida = true;
      deixarQuaseLimpa(dele, 0, 0);
    },
  });
  estado.backpack[0] = 5000;
  const [x, z] = dadosDe(estado).centrosDaArea[0] ?? [0, 0];
  Object.assign(estado.jogador, { x, z });
  passo(estado, [], 0.1);
  passo(estado, [], 0.3);
  expect(estado.resto.area).toBe(0);
  // Com a mochila cheia a seta é a da caçamba. Ela fica em outra área.
  expect(escolherSeta(estado, true)).toBeNull();
  const [longeX, longeZ] = dadosDe(estado).centrosDaArea[3] ?? [0, 0];
  Object.assign(estado.jogador, { x: longeX, z: longeZ });
  for (let n = 0; n < 50; n++) passo(estado, [], 0.1);
  estado.backpack.fill(0);
  Object.assign(estado.reabertura.pedido, { etapa: 'accepted', indiceDoAlvo: -1, xDoPonto: 3 });
  passo(estado, [], 0.3);
  expect(estado.missoes.aqui?.indice).not.toBe(0);
  expect(escolherSeta(estado, false)).toMatchObject({ tipo: 'resto', ponto: estado.resto.ponto });
  expect(estado.missoes.principal?.indice).toBe(0);
});
