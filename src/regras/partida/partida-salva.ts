// O que vai para o arquivo salvo e como a partida volta dele.

import type { NiveisDaMelhoria } from '#configuracao/comercio/melhorias';
import { FINAL } from '#configuracao/final/cena-final';
import type { IdDoRaro } from '#configuracao/raros/raros';
import { pegarNivelDaAgua } from '#regras/agua/agua';
import type { NumerosDaCorrida } from '#regras/conquistas/resumo-da-partida';
import type { EstadoDoCarrinho } from '#regras/feira/carga-do-carrinho';
import type { EstadoDasFerramentas } from '#regras/ferramentas/comum/posse-e-troca';
import type { CargaDoRastelo } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import { lembrarAsLimpas } from '#regras/final/cena-da-regiao';
import { comecarFinal, type EtapaDoFinal } from '#regras/final/final';
import { criarPoseDoJogador, type PoseDoJogador } from '#regras/jogador/jogador';
import { tirarDaParede } from '#regras/jogador/paredes-que-mudam';
import { foiMexido } from '#regras/lixo/areas/area-presa';
import { ehAreaPronta, todasAreasProntas } from '#regras/lixo/areas/area-pronta';
import { criarAreas } from '#regras/lixo/areas/areas';
import { seguirFoco } from '#regras/lixo/usar/avisar-por-area';
import { codificarLodo, decodificarLodo } from '#regras/lodo/lodo-compactado';
import type { ObjetivosDoCapitulo } from '#regras/missoes/estado-das-missoes';
import { darPorPagos } from '#regras/missoes/missoes';
import {
  type AlvoDoMoveu,
  type AlvoSalvo,
  arredondar,
  salvarAlvo,
  salvarCarrinho,
} from '#regras/partida/alvos-e-carrinho-salvos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarAlvosColocados, criarEstadoInicial } from '#regras/partida/estado-inicial';
import type { EstadoDaReabertura } from '#regras/reabertura/reabertura';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { lugarDe, type RegioesSalvas } from '#regras/regioes/guardar-regioes';
import { carregarRegioes, salvarRegioes } from '#regras/regioes/regioes';

/** Só o necessário para retomar a partida. O que é calculado ou sorteado pela semente não entra. */
export interface Retrato {
  semente: number;
  grandeTrocado?: boolean;
  /** As mudas regadas, pelo índice do conserto do parque. */
  regado?: number[];
  /** Mapa em que a semente vale; outro mapa sorteia alvos em outros lugares. */
  versaoDoMapa: number;
  alvos: AlvoSalvo[];
  /** A grade do lodo, comprimida; vazio: praça toda suja. */
  lodo: string;
  moveu: AlvoDoMoveu[];
  dinheiro: number;
  niveis: NiveisDaMelhoria;
  /** As ferramentas de gari: nível de cada uma e a que está na mão. */
  ferramentas: EstadoDasFerramentas;
  /** Consertos, lojas, chamado em andamento e Caramelo. */
  reabertura: EstadoDaReabertura;
  backpack: number[];
  /** As folhas presas no rastelo; partida antiga não tem. */
  cargaDoRastelo?: CargaDoRastelo;
  /** O carrinho da feira com o que leva; partida antiga não tem. */
  carrinho?: Pick<EstadoDoCarrinho, 'x' | 'z' | 'giro' | 'carga'>;
  rarosAchados: IdDoRaro[];
  /** Só a etapa: fechar no meio volta ao começo dela. */
  etapaDoFinal: EtapaDoFinal;
  numeros: NumerosDaCorrida;
  jogador: PoseDoJogador;
  segundosJogados: number;
  done: EstadoDoJogo['done'];
  /** A região de agora e as outras; partida antiga não tem e abre na praça. */
  regiao?: RegioesSalvas['regiao'];
  progressoDaRegiao?: RegioesSalvas['progressoDaRegiao'];
  regioesAbertas?: RegioesSalvas['regioesAbertas'];
  regioes?: RegioesSalvas['regioes'];
  /** A missão marcada e os capítulos já pagos; partida antiga não tem. */
  missaoMarcada?: string | null;
  capitulosPagos?: string[];
  objetivos?: Record<string, ObjetivosDoCapitulo>;
}

export function tirarRetrato(estado: EstadoDoJogo): Retrato {
  const comeco = criarAlvosColocados(estado.semente, estado.versaoDoMapa);
  const moveu: AlvoDoMoveu[] = [];
  // A praça vai nos campos de sempre, esteja a pessoa nela ou em outra região.
  const praca = lugarDe(estado, 'plaza') ?? {
    alvos: estado.alvos,
    lodo: estado.lodo,
    reabertura: estado.reabertura,
  };
  for (const alvo of praca.alvos) {
    const origem = comeco[alvo.indice];
    if (alvo.tipo !== 'loose' || !origem) continue;
    if (origem.x !== alvo.x || origem.z !== alvo.z) {
      moveu.push([
        alvo.indice,
        arredondar(alvo.x, 2),
        arredondar(alvo.y, 2),
        arredondar(alvo.z, 2),
      ]);
    }
  }
  return {
    semente: estado.semente,
    grandeTrocado: estado.grandeTrocado === true,
    regado: Object.keys(estado.rega.regado).map(Number),
    versaoDoMapa: estado.versaoDoMapa,
    alvos: praca.alvos.map(salvarAlvo),
    moveu,
    lodo: codificarLodo(praca.lodo),
    dinheiro: estado.dinheiro,
    niveis: { ...estado.niveis },
    ferramentas: structuredClone(estado.ferramentas),
    reabertura: structuredClone(praca.reabertura),
    backpack: [...estado.backpack],
    cargaDoRastelo: structuredClone(estado.cargaDoRastelo),
    carrinho: salvarCarrinho(estado.carrinho),
    rarosAchados: [...estado.rarosAchados],
    etapaDoFinal: estado.finale.etapa,
    numeros: structuredClone(estado.numeros),
    jogador: { ...estado.jogador },
    segundosJogados: estado.segundosJogados,
    done: { ...estado.done },
    missaoMarcada: estado.missoes.marcada,
    capitulosPagos: [...estado.missoes.capitulosPagos],
    objetivos: structuredClone(estado.missoes.objetivos),
    ...salvarRegioes(estado),
  };
}

/** Tudo limpo e sem etapa: partida salva antes de o final começar, que ganha a cena. */
function retomarFinal(estado: EstadoDoJogo, naPraca: boolean): void {
  for (const [indice, area] of estado.areas.entries()) area.done = ehAreaPronta(estado, indice);
  // Salvo na Feira ou no Parque, as áreas são de lá: o bueiro da praça continua como estava.
  if (naPraca && todasAreasProntas(estado) && estado.finale.etapa === 'none') comecarFinal(estado);
  estado.terminado = false;
}

function aplicarAlvos(estado: EstadoDoJogo, retrato: Retrato): void {
  for (const [indice, [pecasRestantes, dano, lavagem = 0]] of retrato.alvos.entries()) {
    const alvo = estado.alvos[indice];
    if (alvo) Object.assign(alvo, { pecasRestantes, dano, lavagem });
  }
  for (const [indice, x, y, z] of retrato.moveu) {
    const alvo = estado.alvos[indice];
    if (alvo) Object.assign(alvo, { x, y, z });
  }
  estado.areas = criarAreas(dadosDe(estado), estado.alvos);
  estado.travaErguida = foiMexido(estado.alvos);
}

export function restaurarEstado(retrato: Retrato): EstadoDoJogo {
  const estado = criarEstadoInicial(retrato.semente, retrato.versaoDoMapa);
  for (const indice of retrato.regado ?? []) estado.rega.regado[indice] = true;
  // Partida de antes da troca continua com os objetos que tinha.
  if (!retrato.grandeTrocado) {
    const antes = criarAlvosColocados(retrato.semente, retrato.versaoDoMapa);
    for (const alvo of estado.alvos) alvo.model = antes[alvo.indice]?.model ?? alvo.model;
    estado.grandeTrocado = false;
  }
  const {
    etapaDoFinal,
    done: pronto,
    alvos: _alvos,
    moveu: _moveu,
    lodo,
    regado: _regado,
    regiao,
    progressoDaRegiao,
    regioesAbertas,
    regioes,
    carrinho,
    missaoMarcada,
    capitulosPagos,
    objetivos,
    ...salvo
  } = structuredClone(retrato);
  Object.assign(estado, salvo);
  Object.assign(estado.carrinho, carrinho);
  estado.done = { ...estado.done, ...pronto };
  // Fechou o jogo no meio da cena: abre já no fim dela.
  const segundos = etapaDoFinal === 'draining' ? FINAL.raloEmSegundos : 0;
  estado.finale = { etapa: etapaDoFinal, segundos };
  aplicarAlvos(estado, retrato);
  estado.lodo = decodificarLodo(dadosDe(estado), lodo, estado.alvos);
  const primeiro = Math.max(
    0,
    estado.areas.findIndex((area) => !area.done),
  );
  seguirFoco(estado, primeiro, 0);
  retomarFinal(estado, (regiao ?? 'plaza') === 'plaza');
  estado.aguaEmMetros = pegarNivelDaAgua(estado);
  carregarRegioes(estado, { regiao, progressoDaRegiao, regioesAbertas, regioes });
  lembrarAsLimpas(estado);
  estado.missoes.marcada = missaoMarcada ?? null;
  if (capitulosPagos) estado.missoes.capitulosPagos = capitulosPagos;
  else darPorPagos(estado);
  if (objetivos) estado.missoes.objetivos = objetivos;
  // Quem salvou dentro de uma parede sai no ponto livre mais próximo; sem nenhum, volta ao começo.
  if (!tirarDaParede(estado)) estado.jogador = criarPoseDoJogador();
  estado.jogadorAnterior = { ...estado.jogador };
  return estado;
}
