// De nenhum ponto em que se pisa dá para ver o fim do mapa: todo olhar reto encontra um prédio.
import { describe, expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import type { ItemDoMapa } from '#configuracao/regioes/mapa';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { livreDeParede } from '#regras/jogador/paredes-que-mudam';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { dadosDaRegiao, idsDaRegiao } from '#regras/regioes/dados-da-regiao';

const PONTOS = 200;
const RAIOS = 16;
const ALCANCE_EM_METROS = 80;
/** Metade de uma peça de 4 m, com 5 cm de folga na emenda. */
const MEIA_PECA_EM_METROS = 2.05;

/** A distância até a peça em pé, ou infinito quando o olhar passa ao lado dela. */
function distanciaAte(item: ItemDoMapa, x: number, z: number, dx: number, dz: number): number {
  const [cos, sin] = [Math.cos(item.rotationY), Math.sin(item.rotationY)];
  const [ox, oz] = [x - item.position[0], z - item.position[2]];
  const avanco = sin * dx + cos * dz;
  if (Math.abs(avanco) < 1e-6) return Number.POSITIVE_INFINITY;
  const t = -(sin * ox + cos * oz) / avanco;
  const lado = cos * (ox + dx * t) - sin * (oz + dz * t);
  return t > 0 && Math.abs(lado) <= MEIA_PECA_EM_METROS ? t : Number.POSITIVE_INFINITY;
}

/** Os pontos em que se pisa, espalhados por igual na região. */
function escolherPontos(regiao: IdDaRegiao): (readonly [number, number])[] {
  const estado = montarEstado({ regiao, areas: 0 });
  const livres: (readonly [number, number])[] = [];
  for (let x = -26; x <= 26; x += 0.5)
    for (let z = -26; z <= 26; z += 0.5) if (livreDeParede(estado, x, z)) livres.push([x, z]);
  expect(livres.length).toBeGreaterThan(PONTOS);
  const passo = livres.length / PONTOS;
  return Array.from({ length: PONTOS }, (_, n) => livres[Math.floor(n * passo)] ?? [0, 0]);
}

/** As direções, de 0 a 15, em que do ponto não se acha prédio nenhum. */
function acharFuros(predios: readonly ItemDoMapa[], x: number, z: number): string[] {
  return Array.from({ length: RAIOS }, (_, r) => (r * 2 * Math.PI) / RAIOS)
    .filter((giro) => {
      const [dx, dz] = [Math.sin(giro), Math.cos(giro)];
      return predios.every((p) => distanciaAte(p, x, z, dx, dz) > ALCANCE_EM_METROS);
    })
    .map((giro) => `${x},${z} a ${((giro * 180) / Math.PI).toFixed(0)} graus`);
}

describe.each(idsDaRegiao)('mapa fechado: %s', (regiao) => {
  it('200 pontos, 16 direções: sempre há um prédio antes de 80 m', () => {
    const { mapa } = dadosDaRegiao(regiao);
    const predios = mapa.items.filter((item) => /^building-(door|shop|a-blank)/.test(item.model));
    expect(escolherPontos(regiao).flatMap(([x, z]) => acharFuros(predios, x, z))).toEqual([]);
  });
});

it('partida salva no meio da feira abre no mesmo lugar', () => {
  const estado = montarEstado({ regiao: 'market', areas: 2 });
  Object.assign(estado.jogador, { x: 4, z: 9 });
  const aberta = restaurarEstado(tirarRetrato(estado));
  expect([aberta.regiao, aberta.jogador.x, aberta.jogador.z]).toEqual(['market', 4, 9]);
  expect(aberta.alvos.map((alvo) => alvo.pecasRestantes)).toEqual(
    estado.alvos.map((alvo) => alvo.pecasRestantes),
  );
});
