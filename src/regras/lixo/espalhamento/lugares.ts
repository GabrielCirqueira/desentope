// Os lugares livres e alcançáveis onde um lixo pode ficar.
import { COMECO_DO_JOGADOR } from '#configuracao/jogador/corpo';
import {
  COLOCACAO,
  MARGEM_DA_BORDA_EM_METROS,
  PONTOS_DO_ENFEITE,
} from '#configuracao/lixo/espalhamento';
import { ENTRADA_DA_REGIAO } from '#configuracao/regioes/aparencia-das-regioes';
import { LADEIRAS } from '#configuracao/regioes/espaco-ocupado';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { alturaDoPasso } from '#regras/jogador/jogador';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export interface Ponto {
  x: number;
  z: number;
}

export interface Lugar extends Ponto {
  tipo: 'loose' | 'dirt';
  y: number;
  /** Só a sujeira em pé. */
  rotationY: number | null;
}

const CELULA_EM_METROS = 0.25;
const chave = (i: number, j: number): string => `${i},${j}`;

/** Pontos onde se chega andando a partir do começo, em casas de 25 cm. Feito uma vez por região. */
const alcancavel = new Map<IdDaRegiao, Set<string>>();

/** De onde se começa a andar: o começo da praça ou, nas outras, a chegada pelo portão. */
export function pontoDaEntrada(dados: DadosDaRegiao): Ponto & { y: number } {
  if (!dados.gate)
    return { x: COMECO_DO_JOGADOR.x, z: COMECO_DO_JOGADOR.z, y: COMECO_DO_JOGADOR.y };
  const giro = -dados.gate.rotationY;
  return {
    x: dados.gate.position[0] - Math.sin(giro) * ENTRADA_DA_REGIAO.passoEmMetros,
    z: dados.gate.position[2] - Math.cos(giro) * ENTRADA_DA_REGIAO.passoEmMetros,
    y: dados.gate.position[1],
  };
}

function alagamentoAlcancavel(dados: DadosDaRegiao): Set<string> {
  const achado = new Set<string>();
  const entrada = pontoDaEntrada(dados);
  const comeco: [number, number] = [
    Math.round(entrada.x / CELULA_EM_METROS),
    Math.round(entrada.z / CELULA_EM_METROS),
  ];
  const alturas = new Map([[chave(...comeco), entrada.y as number]]);
  const fila = [comeco];
  for (let lugar = fila.pop(); lugar; lugar = fila.pop()) {
    achado.add(chave(...lugar));
    const from = alturas.get(chave(...lugar)) ?? 0;
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const proximo: [number, number] = [lugar[0] + di, lugar[1] + dj];
      if (alturas.has(chave(...proximo))) continue;
      const altura = alturaDoPasso(
        dados,
        proximo[0] * CELULA_EM_METROS,
        proximo[1] * CELULA_EM_METROS,
        from,
      );
      if (altura === null) continue;
      alturas.set(chave(...proximo), altura);
      fila.push(proximo);
    }
  }
  return achado;
}

/** Há, a menos de 1,8 m, um ponto onde a pessoa chega andando? */
export function ehAlcancavel(dados: DadosDaRegiao, { x, z }: Ponto): boolean {
  let casas = alcancavel.get(dados.id);
  if (!casas) {
    casas = alagamentoAlcancavel(dados);
    alcancavel.set(dados.id, casas);
  }
  const vao = Math.ceil(COLOCACAO.alcanceEmMetros / CELULA_EM_METROS);
  const ci = Math.round(x / CELULA_EM_METROS);
  const cj = Math.round(z / CELULA_EM_METROS);
  for (let i = -vao; i <= vao; i++) {
    for (let j = -vao; j <= vao; j++) {
      const perto = Math.hypot(i, j) * CELULA_EM_METROS <= COLOCACAO.alcanceEmMetros;
      if (perto && casas.has(chave(ci + i, cj + j))) return true;
    }
  }
  return false;
}

/** Em que área o ponto cai, com folga da borda? -1 se em nenhuma. */
function areaDe(dados: DadosDaRegiao, x: number, z: number): number {
  const limite = dados.meiaAreaEmMetros - MARGEM_DA_BORDA_EM_METROS.loose;
  return dados.centrosDaArea.findIndex(
    ([cx, cz]) => Math.abs(x - cx) <= limite && Math.abs(z - cz) <= limite,
  );
}

/** Lugares de propósito junto dos enfeites do mapa, por área. */
export function acharPontos(dados: DadosDaRegiao): Lugar[][] {
  const pontos: Lugar[][] = dados.centrosDaArea.map(() => []);
  for (const item of dados.mapa.items) {
    const [px, , pz] = item.position;
    const cos = Math.cos(item.rotationY);
    const sin = Math.sin(item.rotationY);
    for (const ponto of PONTOS_DO_ENFEITE) {
      if (ponto.enfeite !== item.model) continue;
      const x = px + cos * ponto.x + sin * ponto.z;
      const z = pz - sin * ponto.x + cos * ponto.z;
      // O ponto, não o enfeite, decide a área: um enfeite na quina tem pontos nas duas.
      pontos[areaDe(dados, x, z)]?.push({
        tipo: ponto.tipo,
        x,
        z,
        y: ponto.y,
        rotationY: ponto.virado === undefined ? null : item.rotationY + ponto.virado,
      });
    }
  }
  return pontos;
}

/** Onde cada escada e rampa deixa a pessoa na praça baixa. */
export function pontosDoAcesso(dados: DadosDaRegiao): Ponto[] {
  return dados.mapa.items.flatMap((item): Ponto[] => {
    const ladeira = LADEIRAS[item.model];
    if (!ladeira) return [];
    const [x, , z] = item.position;
    const alcance = ladeira.profundidadeEmMetros + 0.5;
    return [
      { x: x + Math.sin(item.rotationY) * alcance, z: z + Math.cos(item.rotationY) * alcance },
    ];
  });
}
