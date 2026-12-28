// Ninguém atravessa fachada, barraca montada ou portão fechado, e tudo o que se usa continua alcançável a pé.
import { describe, expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { JOGADOR } from '#configuracao/jogador/corpo';
import { PORTAIS_DA_PRACA, PORTAL } from '#configuracao/regioes/portoes';
import { livreDeParede } from '#regras/jogador/paredes-que-mudam';
import { atualizarJogador } from '#regras/jogador/passo-do-jogador';
import { blocosEm } from '#regras/objetos-grandes/grandes-no-caminho';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { dadosDe, idsDaRegiao } from '#regras/regioes/dados-da-regiao';

const PASSO = 1 / 60;

function preparar(regiao: (typeof idsDaRegiao)[number], aberto: boolean): EstadoDoJogo {
  const estado = montarEstado({ regiao, areas: 0 });
  for (const alvo of estado.alvos) alvo.pecasRestantes = 0;
  estado.reabertura.consertado = estado.reabertura.consertado.map(() => aberto);
  estado.regioesAbertas = aberto ? ['market', 'park'] : regiao === 'plaza' ? [] : [regiao];
  return estado;
}

/** A pessoa sai de 1,5 m da parede e insiste contra ela, reto e de lado. */
function empurrar(
  estado: EstadoDoJogo,
  x: number,
  z: number,
  giro: number,
  correndo: boolean,
): void {
  const y = dadosDe(estado).terreno.alturaEm(x, z) ?? 0;
  Object.assign(estado.jogador, { x, y, z, giro, inclinacao: 0 });
  Object.assign(estado.movimento, { vx: 0, vz: 0, vy: 0, noChao: true, deslizeEmSegundos: 0 });
  for (let i = 0; i < 40; i++)
    atualizarJogador(estado, [{ type: 'andar', x: 0, y: 1, run: correndo }], PASSO, []);
}

type Item = ReturnType<typeof dadosDe>['mapa']['items'][number];

const JEITOS = [false, true].flatMap((correndo) => [0, 0.7].map((torto) => ({ correndo, torto })));

/** Empurra a pessoa contra uma peça, de 20 em 20 cm. Devolve quantas provas fez e onde passou. */
function provarFachada(estado: EstadoDoJogo, item: Item, furos: string[]): number {
  const [cos, sin] = [Math.cos(item.rotationY), Math.sin(item.rotationY)];
  let provas = 0;
  for (let lado = -2; lado <= 2; lado += 0.2) {
    const x = item.position[0] + cos * lado + sin * 1.5;
    const z = item.position[2] - sin * lado + cos * 1.5;
    if (!livreDeParede(estado, x, z)) continue;
    for (const { correndo, torto } of JEITOS) {
      empurrar(estado, x, z, item.rotationY + torto, correndo);
      const dx = estado.jogador.x - item.position[0];
      const dz = estado.jogador.z - item.position[2];
      provas++;
      // Ao olho têm de sobrar 25 cm até o plano da fachada.
      if (sin * dx + cos * dz < 0.25) furos.push(`${item.model} ${x.toFixed(1)},${z.toFixed(1)}`);
    }
  }
  return provas;
}

describe.each(idsDaRegiao)('fachadas: %s', (regiao) => {
  it.each([false, true])('não se atravessa nenhuma fachada (tudo aberto: %s)', (aberto) => {
    const estado = preparar(regiao, aberto);
    const furos: string[] = [];
    const fachadas = dadosDe(estado).mapa.items.filter((i) =>
      /^building-(door|shop|a-blank)/.test(i.model),
    );
    const provas = fachadas.reduce((soma, item) => soma + provarFachada(estado, item, furos), 0);
    expect(provas).toBeGreaterThan(500);
    expect(furos).toEqual([]);
  });
});

const VIZINHOS = [
  [0.25, 0],
  [-0.25, 0],
  [0, 0.25],
  [0, -0.25],
] as const;

/** Todos os pontos, de 25 em 25 cm, a que se chega andando desde a entrada. */
function andarPorTudo(estado: EstadoDoJogo): (readonly [number, number])[] {
  const { gate: portao, terreno } = dadosDe(estado);
  const chave = (x: number, z: number) => `${Math.round(x / 0.25)},${Math.round(z / 0.25)}`;
  const altura = (x: number, z: number) => terreno.alturaEm(x, z) ?? Number.NaN;
  const inicio = portao
    ? ([portao.position[0] + 1.5, portao.position[2]] as const)
    : ([-2.5, 17.5] as const);
  const vistos = new Map([[chave(...inicio), inicio as readonly [number, number]]]);
  for (const [x, z] of vistos.values())
    for (const [dx, dz] of VIZINHOS) {
      const [nx, nz] = [x + dx, z + dz];
      if (vistos.has(chave(nx, nz)) || !livreDeParede(estado, nx, nz)) continue;
      if (altura(nx, nz) - altura(x, z) <= JOGADOR.degrauMaximoEmMetros)
        vistos.set(chave(nx, nz), [nx, nz]);
    }
  return [...vistos.values()];
}

/** O que se usa na região, e a que distância o pé precisa chegar. */
function pontosDeUso(estado: EstadoDoJogo): { nome: string; x: number; z: number; ate: number }[] {
  const dados = dadosDe(estado);
  const portais = estado.regiao === 'plaza' ? PORTAIS_DA_PRACA : [];
  return [
    ...dados.postos.map((p) => ({ nome: p.tipo, x: p.x, z: p.z, ate: p.raioEmMetros - 0.3 })),
    ...dados.lojas.map((p) => ({ nome: 'loja', x: p.x, z: p.z, ate: 2 })),
    ...dados.consertos.map((p) => ({ nome: 'conserto', x: p.x, z: p.z, ate: 2 })),
    ...dados.centrosDaArea.map(([x, z]) => ({ nome: 'area', x, z, ate: 4 })),
    ...estado.alvos.map((p) => ({ nome: p.tipo, x: p.x, z: p.z, ate: 1.6 })),
    ...portais.map((p) => ({ nome: p.to, x: p.x, z: p.z, ate: PORTAL.alcanceEmMetros - 0.5 })),
  ];
}

describe.each(idsDaRegiao)('a pé: %s', (regiao) => {
  it('todo ponto de uso é alcançável', () => {
    const estado = preparar(regiao, true);
    const chao = andarPorTudo(estado);
    const fora = pontosDeUso(estado).filter(
      (p) => !chao.some(([x, z]) => Math.hypot(x - p.x, z - p.z) <= p.ate),
    );
    expect(fora).toEqual([]);
  });
});

describe.each(idsDaRegiao)('partida salva: %s', (regiao) => {
  it('partida salva dentro de uma parede abre do lado de fora', () => {
    const estado = preparar(regiao, true);
    const parede = dadosDe(estado).mapa.items.find((item) =>
      item.model.startsWith('building-shop'),
    );
    const [x = 0, , z = 0] = parede?.position ?? [];
    Object.assign(estado.jogador, { x, z });
    const aberta = restaurarEstado(tirarRetrato(estado));
    expect(livreDeParede(aberta, aberta.jogador.x, aberta.jogador.z)).toBe(true);
    expect(Math.hypot(aberta.jogador.x - x, aberta.jogador.z - z)).toBeLessThan(1.5);
  });
});

it('não se atravessa barraca montada nem portão fechado', () => {
  const feira = preparar('market', true);
  for (const barraca of dadosDe(feira).consertos) {
    empurrar(feira, barraca.x, barraca.z + 1.6, 0, true);
    expect(feira.jogador.z - barraca.z).toBeGreaterThan(0.9);
  }
  const praca = preparar('plaza', false);
  const grandes = blocosEm(praca);
  for (const portal of PORTAIS_DA_PRACA) {
    const lado = Math.sign(portal.x);
    expect(grandes(portal.x, portal.z)).toBe(false);
    empurrar(praca, portal.x - lado * 1.5, portal.z, -lado * (Math.PI / 2), true);
    expect(Math.abs(praca.jogador.x)).toBeLessThan(Math.abs(portal.x) - 0.25);
  }
});
