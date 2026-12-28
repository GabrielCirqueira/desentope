// As regiões nas regras: em que região a pessoa está e quando as outras abrem.
// Por enquanto só a praça existe como lugar jogável; as outras duas têm mapa e regras de abertura,
// mas o estado delas (lodo, alvos, áreas) ainda não nasce.

import { COMECO_DO_JOGADOR } from '#configuracao/jogador/corpo';
import { ENTRADA_DA_REGIAO } from '#configuracao/regioes/aparencia-das-regioes';
import { type IdDaRegiao, REGIOES } from '#configuracao/regioes/regioes';
import { carrinhoDisponivel, estacionarCarrinhoNaPessoa } from '#regras/feira/carga-do-carrinho';
import { deitarManchas } from '#regras/lixo/espalhamento/deitar-manchas';
import { codificarLodo, decodificarLodo } from '#regras/lodo/lodo-compactado';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import {
  criarLugar,
  lugarDe,
  type RegiaoSalva,
  type RegioesSalvas,
  tirarLugar,
} from '#regras/regioes/guardar-regioes';
import { areasProntas, ehRegiaoAberta } from '#regras/regioes/portoes';

/**
 * Guarda a região de agora e põe a outra no lugar. Devolve falso se a região não está aberta ou
 * é a mesma. O resto do jogo (dinheiro, mochila, ferramentas, níveis) não muda de lugar.
 */
/** O portão da região onde se entra; a praça não tem portão ainda, então volta ao começo. */
function colocarNoPortao(estado: EstadoDoJogo, id: IdDaRegiao): void {
  const { gate: portao } = dadosDaRegiao(id);
  const jogador = estado.jogador;
  if (portao) {
    // O portão olha para dentro do mapa; a pessoa nasce um pouco à frente dele, olhando para lá.
    const giro = -portao.rotationY;
    const [x, y, z] = portao.position;
    const passo = ENTRADA_DA_REGIAO.passoEmMetros;
    Object.assign(jogador, {
      x: x - Math.sin(giro) * passo,
      y,
      z: z - Math.cos(giro) * passo,
      giro,
      inclinacao: 0,
    });
  } else {
    Object.assign(jogador, { ...COMECO_DO_JOGADOR, inclinacao: 0 });
  }
  estado.jogadorAnterior = { ...jogador };
}

/** A região de agora e as outras, para o arquivo salvo. A praça vai nos campos de sempre. */
export function salvarRegioes(estado: EstadoDoJogo): RegioesSalvas {
  const regioes: RegioesSalvas['regioes'] = {};
  for (const { id } of REGIOES) {
    const lugar = id === 'plaza' ? undefined : lugarDe(estado, id);
    if (!lugar) continue;
    regioes[id] = {
      areas: structuredClone(lugar.areas),
      alvos: structuredClone(lugar.alvos),
      lodo: codificarLodo(lugar.lodo),
      reabertura: structuredClone(lugar.reabertura),
    };
  }
  return {
    regiao: estado.regiao,
    progressoDaRegiao: { ...estado.progressoDaRegiao },
    regioesAbertas: [...estado.regioesAbertas],
    regioes,
  };
}

/** Devolve ao estado as regiões do arquivo e põe a pessoa de volta onde estava. */
export function carregarRegioes(
  estado: EstadoDoJogo,
  salvo: { [K in keyof RegioesSalvas]?: RegioesSalvas[K] | undefined },
): void {
  estado.progressoDaRegiao = { ...salvo.progressoDaRegiao };
  estado.regioesAbertas = [...(salvo.regioesAbertas ?? [])];
  for (const [id, regiao] of Object.entries(salvo.regioes ?? {}) as [IdDaRegiao, RegiaoSalva][]) {
    // Partida antiga não tem `wash` nem `material`: o material volta do mesmo sorteio.
    const fresco = criarLugar(id, estado.semente, estado.versaoDoMapa).alvos;
    const alvos = regiao.alvos.map((alvo) => ({
      ...alvo,
      lavagem: alvo.lavagem ?? 0,
      material: alvo.material ?? fresco[alvo.indice]?.material ?? 'leaves',
    }));
    // Partida antiga tem mancha em banco e carro.
    const dados = dadosDaRegiao(id, estado.versaoDoMapa);
    deitarManchas(dados, alvos);
    estado.lugaresDaRegiao[id] = {
      areas: structuredClone(regiao.areas),
      alvos,
      lodo: decodificarLodo(dados, regiao.lodo, alvos),
      reabertura: structuredClone(regiao.reabertura),
    };
  }
  if (salvo.regiao && salvo.regiao !== 'plaza') entrarRegiao(estado, salvo.regiao, true);
}

export function entrarRegiao(estado: EstadoDoJogo, id: IdDaRegiao, restaurando = false): boolean {
  if (id === estado.regiao || !(restaurando || ehRegiaoAberta(estado, id))) return false;
  const taxaAnterior = estado.reabertura.taxaDaRenda;
  estado.progressoDaRegiao[estado.regiao] = areasProntas(estado, estado.regiao);
  estado.lugaresDaRegiao[estado.regiao] = tirarLugar(estado);
  Object.assign(
    estado,
    estado.lugaresDaRegiao[id] ?? criarLugar(id, estado.semente, estado.versaoDoMapa),
  );
  delete estado.lugaresDaRegiao[id];
  estado.regiao = id;
  if (!restaurando) {
    estado.reabertura.ultimoDinheiro = estado.dinheiro;
    if (estado.reabertura.taxaDaRenda === 0) estado.reabertura.taxaDaRenda = taxaAnterior;
  }
  // Ao reabrir o jogo a pessoa fica onde o arquivo diz, não no portão.
  if (!restaurando) colocarNoPortao(estado, id);
  if (carrinhoDisponivel(estado)) estacionarCarrinhoNaPessoa(estado);
  else estado.carrinho.segurado = false;
  estado.alvoDaMira = -1;
  estado.miraEmSegundos = 0;
  return true;
}
