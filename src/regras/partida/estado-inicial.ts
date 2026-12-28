// Como uma partida nova começa.

import { MUNDO } from '#configuracao/agua/agua-na-tela';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { SALVAMENTO } from '#configuracao/partida/salvamento';
import { criarVenda } from '#regras/comercio/venda';
import { criarNumerosDaCorrida } from '#regras/conquistas/resumo-da-partida';
import { criarCarrinho } from '#regras/feira/carga-do-carrinho';
import { criarGesto } from '#regras/ferramentas/comum/gestos';
import { criarFerramentas } from '#regras/ferramentas/comum/posse-e-troca';
import { criarSugestao } from '#regras/ferramentas/comum/sugestao';
import { criarGancho } from '#regras/ferramentas/gancho/gancho';
import { criarJato } from '#regras/ferramentas/mangueira/jato';
import { criarCargaDoRastelo } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import { semFinal } from '#regras/final/final';
import { criarMovimento } from '#regras/jogador/estado-do-movimento';
import { criarPoseDoJogador } from '#regras/jogador/jogador';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { criarAlvos } from '#regras/lixo/alvos/criar-alvos';
import { semMira } from '#regras/lixo/alvos/mirar';
import { criarAreas } from '#regras/lixo/areas/areas';
import { criarResto } from '#regras/lixo/areas/onde-esta-o-resto';
import { colocarAlvos } from '#regras/lixo/espalhamento/espalhar';
import { criarLodo } from '#regras/lodo/criar-lodo';
import { criarFerramentaDoChao } from '#regras/lodo/escovao/estado-do-escovao';
import { criarMissoes } from '#regras/missoes/estado-das-missoes';
import { criarBichos } from '#regras/moradores/estado-dos-bichos';
import { trocarGrandeRepetido } from '#regras/objetos-grandes/troca-de-repetidos';
import { criarBrinquedos } from '#regras/parque/brinquedos';
import { criarRega } from '#regras/parque/rega';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarReabertura } from '#regras/reabertura/reabertura';
import { type DadosDaRegiao, dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** Os alvos onde a semente os põe, antes de qualquer jogada. */
export function criarAlvosColocados(semente: number, versaoDoMapa: number): Alvo[] {
  const praca = dadosDaRegiao('plaza', versaoDoMapa);
  const alvos = criarAlvos(praca);
  colocarAlvos(praca, alvos, semente);
  return alvos;
}

/** O que a pessoa já aprendeu a fazer: nada ainda. As dicas param quando aprende. */
const nadaFeito = (): EstadoDoJogo['done'] => ({
  wipe: false,
  pull: false,
  sell: false,
  buy: false,
  collection: false,
  run: false,
  pile: false,
  big: false,
  drain: false,
});

const bolsoVazio = () => ({
  dinheiro: 0,
  niveis: { size: 0, strength: 0, speed: 0, backpack: 0 },
  backpack: MATERIAIS.map(() => 0),
});

/** O que o jogo aponta para a pessoa: o resto da área e a ferramenta melhor. */
const semConselho = () => ({
  resto: criarResto(),
  sugestao: criarSugestao(),
  vistoNaBarraca: null,
});

const partesDoMapa = (praca: DadosDaRegiao, alvos: Alvo[]) => ({
  areas: criarAreas(praca, alvos),
  alvos,
  lodo: criarLodo(praca, alvos),
});

export function criarEstadoInicial(
  semente: number,
  versaoDoMapa: number = SALVAMENTO.versaoDoMapa,
): EstadoDoJogo {
  const praca = dadosDaRegiao('plaza', versaoDoMapa);
  const alvos = criarAlvosColocados(semente, versaoDoMapa);
  trocarGrandeRepetido(alvos, versaoDoMapa);
  return {
    grandeTrocado: true,
    semente,
    versaoDoMapa,
    quantidadeDeAreas: MATERIAIS.length,
    indiceDaArea: 0,
    pecasRestantes: MATERIAIS[0].pecas,
    dano: 0,
    esperaDaPuxadaEmSegundos: 0,
    ...bolsoVazio(),
    terminado: false,
    rarosAchados: [],
    rarosAnunciados: [],
    ...semFinal(),
    numeros: criarNumerosDaCorrida(),
    segundosJogados: 0,
    novidade: { quantidade: 0, instanteEmSegundos: 0 },
    done: nadaFeito(),
    aguaEmMetros: MUNDO.aguaInicialEmMetros,
    ...partesDoMapa(praca, alvos),
    ferramentaDoChao: criarFerramentaDoChao(),
    venda: criarVenda(),
    carrinho: criarCarrinho(MATERIAIS.length),
    gesto: criarGesto(),
    hook: criarGancho(),
    jato: criarJato(),
    cargaDoRastelo: criarCargaDoRastelo(),
    ferramentas: criarFerramentas(),
    reabertura: criarReabertura(praca),
    regiao: 'plaza',
    progressoDaRegiao: {},
    cidadePerfeita: false,
    brinquedos: criarBrinquedos(),
    missoes: criarMissoes(),
    ...semConselho(),
    bichos: criarBichos(),
    rega: criarRega(),
    regioesAbertas: [],
    lugaresDaRegiao: {},
    ...semMira(),
    travaErguida: false,
    jogador: criarPoseDoJogador(),
    correndo: false,
    jogadorAnterior: criarPoseDoJogador(),
    movimento: criarMovimento(),
  };
}
