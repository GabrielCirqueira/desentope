// As paredes que dependem da partida: barraca montada e portão fechado. E a saída de quem ficou dentro de uma.
import { BARRACAS_VELHAS } from '#configuracao/feira/rua-da-feira';
import {
  BARRACA,
  GRADE_FECHADA,
  PAREDES_MONTADAS,
  PROCURA_DE_PONTO_LIVRE as PROCURA,
} from '#configuracao/jogador/paredes';
import { PORTAIS_DA_PRACA } from '#configuracao/regioes/portoes';
import { bateNoObstaculo, colocarRastro, type Obstaculo } from '#regras/jogador/obstaculos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { type DadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';

const GRADES = PORTAIS_DA_PRACA.map((portal) => ({
  to: portal.to,
  obstaculo: colocarRastro(GRADE_FECHADA, portal.x, portal.z, portal.rotationY),
}));

/** As barracas velhas da feira barram sempre. Ficam aqui, e não no mapa, para a lama salva não mudar. */
const VELHAS = BARRACAS_VELHAS.map(({ x, z, giro }) => colocarRastro(BARRACA, x, z, giro));

const barracas = new WeakMap<DadosDaRegiao, readonly (Obstaculo | null)[]>();

function barracasDe(dados: DadosDaRegiao): readonly (Obstaculo | null)[] {
  let lista = barracas.get(dados);
  if (!lista) {
    lista = dados.consertos.map((regras) => {
      const rastro = regras.montar ? PAREDES_MONTADAS[regras.inteiro] : undefined;
      return rastro ? colocarRastro(rastro, regras.x, regras.z, regras.rotationY ?? 0) : null;
    });
    barracas.set(dados, lista);
  }
  return lista;
}

export function dentroDeParedeQueMuda(estado: EstadoDoJogo, x: number, z: number): boolean {
  const lista = barracasDe(dadosDe(estado));
  for (let i = 0; i < lista.length; i++) {
    const barraca = lista[i];
    if (barraca && estado.reabertura.consertado[i] && bateNoObstaculo(barraca, x, z)) return true;
  }
  if (estado.regiao === 'market') {
    for (const velha of VELHAS) if (bateNoObstaculo(velha, x, z)) return true;
    return false;
  }
  if (estado.regiao !== 'plaza') return false;
  for (const grade of GRADES)
    if (!estado.regioesAbertas.includes(grade.to) && bateNoObstaculo(grade.obstaculo, x, z))
      return true;
  return false;
}

/** Barra a entrada. Quem já está dentro (a barraca subiu em volta) pode sair andando. */
export const barradoPorParedeQueMuda = (estado: EstadoDoJogo, x: number, z: number): boolean =>
  dentroDeParedeQueMuda(estado, x, z) &&
  !dentroDeParedeQueMuda(estado, estado.jogador.x, estado.jogador.z);

/** O ponto não está em parede nenhuma, nem nas que mudam. */
export function livreDeParede(estado: EstadoDoJogo, x: number, z: number): boolean {
  const { terreno, obstaculos, paredes } = dadosDe(estado);
  return (
    terreno.alturaEm(x, z) !== null &&
    !obstaculos.batidas(x, z) &&
    !paredes.batidas(x, z) &&
    !dentroDeParedeQueMuda(estado, x, z)
  );
}

/** Leva quem abriu a partida dentro de uma parede ao ponto livre mais próximo. Falso: não há. */
export function tirarDaParede(estado: EstadoDoJogo): boolean {
  const { x, z } = estado.jogador;
  if (livreDeParede(estado, x, z)) return true;
  for (
    let raio = PROCURA.passoEmMetros;
    raio <= PROCURA.raioEmMetros;
    raio += PROCURA.passoEmMetros
  ) {
    for (let i = 0; i < PROCURA.direcoes; i++) {
      const angulo = (i / PROCURA.direcoes) * Math.PI * 2;
      const px = x + Math.sin(angulo) * raio;
      const pz = z + Math.cos(angulo) * raio;
      if (!livreDeParede(estado, px, pz)) continue;
      const y = dadosDe(estado).terreno.alturaEm(px, pz) ?? 0;
      Object.assign(estado.jogador, { x: px, y, z: pz });
      return true;
    }
  }
  return false;
}
