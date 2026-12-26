// As paredes: o que impede de passar.
import { JOGADOR } from '#configuracao/jogador/corpo';
import { RASTROS } from '#configuracao/regioes/espaco-ocupado';
import type { Mapa } from '#configuracao/regioes/mapa';

interface Circulo {
  tipo: 'circle';
  x: number;
  z: number;
  raio: number;
}

interface Caixa {
  tipo: 'box';
  x: number;
  z: number;
  cos: number;
  sin: number;
  meioX: number;
  meioZ: number;
}

type Obstaculo = Circulo | Caixa;

export interface Obstaculos {
  /** A pessoa, no ponto, encostaria em algum obstáculo? */
  batidas(x: number, z: number): boolean;
}

const margem = JOGADOR.raioEmMetros;

function batidasDoCirculo(circulo: Circulo, x: number, z: number): boolean {
  return Math.hypot(x - circulo.x, z - circulo.z) < circulo.raio + margem;
}

function batidasDaCaixa(caixa: Caixa, x: number, z: number): boolean {
  const dx = x - caixa.x;
  const dz = z - caixa.z;
  const deLado = Math.abs(caixa.cos * dx - caixa.sin * dz) - caixa.meioX;
  const aoLongo = Math.abs(caixa.sin * dx + caixa.cos * dz) - caixa.meioZ;
  // Os cantos são arredondados pela folga da pessoa.
  return Math.hypot(Math.max(deLado, 0), Math.max(aoLongo, 0)) < margem;
}

const bateNoObstaculo = (obstaculo: Obstaculo, x: number, z: number): boolean =>
  obstaculo.tipo === 'circle' ? batidasDoCirculo(obstaculo, x, z) : batidasDaCaixa(obstaculo, x, z);

/** Do centro do obstáculo, o quanto ele alcança, folga da pessoa incluída. */
const alcanceDe = (obstaculo: Obstaculo): number =>
  (obstaculo.tipo === 'circle' ? obstaculo.raio : Math.hypot(obstaculo.meioX, obstaculo.meioZ)) +
  margem;

function montarObstaculos(mapa: Mapa): Obstaculo[] {
  return mapa.items.flatMap((item): Obstaculo[] => {
    const rastro = RASTROS[item.model];
    if (!rastro) return [];
    const [px, , pz] = item.position;
    const cos = Math.cos(item.rotationY);
    const sin = Math.sin(item.rotationY);
    // O centro da pegada, no eixo do modelo, vai para o mundo com o giro do mapa.
    const x = px + cos * rastro.x + sin * rastro.z;
    const z = pz - sin * rastro.x + cos * rastro.z;
    if (rastro.tipo === 'circle') return [{ tipo: 'circle', x, z, raio: rastro.raio }];
    return [{ tipo: 'box', x, z, cos, sin, meioX: rastro.meioX, meioZ: rastro.meioZ }];
  });
}

export function criarObstaculos(mapa: Mapa): Obstaculos {
  const grade = mapa.gridMeters;
  const casas = new Map<string, Obstaculo[]>();
  const chave = (coluna: number, linha: number) => `${coluna},${linha}`;
  for (const obstaculo of montarObstaculos(mapa)) {
    const alcance = alcanceDe(obstaculo);
    // Cada obstáculo entra em todas as casas da grade que ele alcança.
    for (
      let coluna = Math.floor((obstaculo.x - alcance) / grade);
      coluna <= Math.floor((obstaculo.x + alcance) / grade);
      coluna++
    ) {
      for (
        let linha = Math.floor((obstaculo.z - alcance) / grade);
        linha <= Math.floor((obstaculo.z + alcance) / grade);
        linha++
      ) {
        const lista = casas.get(chave(coluna, linha));
        if (lista) lista.push(obstaculo);
        else casas.set(chave(coluna, linha), [obstaculo]);
      }
    }
  }
  return {
    batidas(x, z) {
      const lista = casas.get(chave(Math.floor(x / grade), Math.floor(z / grade)));
      return lista?.some((obstaculo) => bateNoObstaculo(obstaculo, x, z)) ?? false;
    },
  };
}
