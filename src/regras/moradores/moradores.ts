// Quem já chegou à cidade e onde cada um está.
import { COMPRAS } from '#configuracao/feira/fregueses';
import { DESENHO_DO_FINAL, FINAL } from '#configuracao/final/cena-final';
import { REABERTURA } from '#configuracao/lixo/area-quase-limpa';
import {
  FESTA,
  type IdDoMorador,
  MORADOR,
  MORADORES,
  PARADAS_POR_REGIAO,
  PASSANTES,
  type RegrasDoMorador,
} from '#configuracao/moradores/moradores';
import { poseDasCompras, poseDoCorredor, poseDoVendedorDoPeixe } from '#regras/feira/fregueses';
import { moradorSentado, parceiroDaGangorra, poseRodeando } from '#regras/parque/visitantes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface PoseDoMorador {
  /** Na roda da festa: vai direto para o lugar, sem vir andando. */
  party?: boolean;
  /** Passos mais ligeiros (o Léo na feira). */
  correndo?: boolean;
  sentando?: boolean;
  /** Assento mais alto que um banco comum, em metros. */
  elevacaoDoAssento?: number;
  x: number;
  z: number;
  andando: boolean;
  /** Para onde olha, em radianos (0 = para +z). */
  virado: number;
}

/** Quem já chegou à praça, pela regra de cada um. */
export function chegouDoMorador(estado: EstadoDoJogo, id: IdDoMorador): boolean {
  const { reabertura } = estado;
  // Na feira todos vêm quando a primeira barraca é montada.
  if (estado.regiao !== 'plaza') return reabertura.consertado.some(Boolean);
  switch (id) {
    case 'cida':
      return estado.segundosJogados >= MORADOR.chegadaDaCidaEmSegundos;
    case 'jorge':
      return reabertura.consertado.some(Boolean);
    case 'manoel':
      return reabertura.shopOpen[0] === true;
    case 'leo':
      return estado.areas[1]?.done === true;
  }
}

const festejando = (estado: EstadoDoJogo): boolean =>
  estado.regiao === 'plaza' && (estado.reabertura.festaEmSegundos ?? 0) > 0;

function emRoda({ x, z }: { x: number; z: number }, raio: number, assento: number): PoseDoMorador {
  const angulo = (assento / (MORADORES.length + PASSANTES.length)) * Math.PI * 2;
  const dx = Math.sin(angulo) * raio;
  const dz = Math.cos(angulo) * raio;
  return { x: x + dx, z: z + dz, andando: false, virado: Math.atan2(-dx, -dz), party: true };
}

/** Na festa, os quatro moradores e quem passeia fazem uma roda em volta da fonte. */
function naFesta(estado: EstadoDoJogo, assento: number): PoseDoMorador {
  const fonte = dadosDe(estado).consertos[FESTA.consertoDaFonte];
  return emRoda(fonte ?? REABERTURA.fountain, FESTA.raioEmMetros, assento);
}

/** Na cena do fim, um por um, todos em volta do bueiro. */
function naCenaDoFim(estado: EstadoDoJogo, assento: number): PoseDoMorador | null {
  const { chegaACadaEmSegundos, raioEmMetros } = FINAL.morador;
  if (estado.finale.segundos < (assento + 1) * chegaACadaEmSegundos) return null;
  return emRoda(DESENHO_DO_FINAL.center, raioEmMetros, assento);
}

const escoando = (estado: EstadoDoJogo): boolean =>
  estado.regiao === 'plaza' && estado.finale.etapa === 'draining';

/** O vaivém entre duas paradas, esperando em cada uma. `t` é o tempo dentro do ciclo. */
function ritmo(paradas: RegrasDoMorador['paradas'], t: number): PoseDoMorador {
  const [[ax, az], [bx, bz]] = paradas;
  const caminhada =
    Math.max(0.1, Math.hypot(bx - ax, bz - az)) / MORADOR.caminhadaEmMetrosPorSegundo;
  const momento = t % (2 * (MORADOR.pausaEmSegundos + caminhada));
  const fundo = momento >= MORADOR.pausaEmSegundos + caminhada;
  const esticar = momento - (fundo ? MORADOR.pausaEmSegundos + caminhada : 0);
  const andando = esticar >= MORADOR.pausaEmSegundos;
  const parte = andando ? (esticar - MORADOR.pausaEmSegundos) / caminhada : 0;
  const aoLongo = fundo ? 1 - parte : parte;
  const direcao = Math.atan2(bx - ax, bz - az);
  return {
    x: ax + (bx - ax) * aoLongo,
    z: az + (bz - az) * aoLongo,
    andando,
    virado: fundo ? direcao + Math.PI : direcao,
  };
}

/** Na feira quem compra, atende ou corre não fica no vaivém. `null` = segue o vaivém. */
function naFeira(estado: EstadoDoJogo, id: IdDoMorador, congelado: boolean): PoseDoMorador | null {
  if (estado.regiao !== 'market') return null;
  const segundos = congelado ? 0 : estado.segundosJogados;
  if (id === 'cida') return poseDasCompras(estado, COMPRAS.cida, segundos);
  if (id === 'jorge') return poseDoVendedorDoPeixe(estado);
  if (id === 'leo')
    return congelado ? { ...poseDoCorredor(0), andando: false } : poseDoCorredor(segundos);
  return null;
}

/** No parque o Seu Jorge e a Dona Cida sentam, e o Léo corre. */
function noParque(estado: EstadoDoJogo, id: IdDoMorador, congelado: boolean): PoseDoMorador | null {
  if (estado.regiao !== 'park') return null;
  if (id !== 'leo') return moradorSentado(estado, id);
  if (congelado) return { ...poseRodeando(0), andando: false };
  return parceiroDaGangorra(estado) ?? poseRodeando(estado.segundosJogados);
}

/** Os dois fregueses da feira. */
export function poseDaFreguesa(estado: EstadoDoJogo, indice: number): PoseDoMorador | null {
  const quem = COMPRAS.fregueses[indice];
  return quem && estado.regiao === 'market' ? poseDasCompras(estado, quem) : null;
}

/** Onde o morador está agora: anda entre as duas paradas e espera em cada uma. */
export function poseDoMorador(estado: EstadoDoJogo, id: IdDoMorador): PoseDoMorador | null {
  // Cidade limpa: todos ficam na roda, mesmo depois que a festa acaba.
  if ((estado.terminado && estado.regiao === 'plaza') || festejando(estado))
    return naFesta(
      estado,
      MORADORES.findIndex((regras) => regras.id === id),
    );
  if (escoando(estado))
    return naCenaDoFim(
      estado,
      MORADORES.findIndex((regras) => regras.id === id),
    );
  if (!chegouDoMorador(estado, id)) return null;
  const indice = MORADORES.findIndex((regras) => regras.id === id);
  const regras = MORADORES[indice];
  if (!regras) return null;
  const paradas =
    estado.regiao === 'plaza' ? regras.paradas : PARADAS_POR_REGIAO[estado.regiao][regras.id];
  const { pedido } = estado.reabertura;
  const congelado = pedido.etapa !== 'none' && pedido.mandante === id;
  const especial = naFeira(estado, id, congelado) ?? noParque(estado, id, congelado);
  return especial ?? ritmo(paradas, congelado ? 0 : estado.segundosJogados + indice * 17);
}

/** Quem veio passear na praça, se já há lojas abertas para isso. */
export function poseDoPassante(estado: EstadoDoJogo, indice: number): PoseDoMorador | null {
  const regras = PASSANTES[indice];
  if (!regras || estado.regiao !== 'plaza') return null;
  if (festejando(estado)) return naFesta(estado, MORADORES.length + indice);
  if (escoando(estado)) return naCenaDoFim(estado, MORADORES.length + indice);
  // Praça pronta chama gente mesmo com as lojas fechadas.
  const abertas = estado.reabertura.shopOpen.filter(Boolean).length;
  if (estado.finale.etapa !== 'done' && abertas < regras.lojas) return null;
  return ritmo(regras.paradas, estado.segundosJogados + indice * 29 + 11);
}
