// Os moradores e os bichos na tela.
import type { Object3D } from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { COMPRAS } from '#configuracao/feira/fregueses';
import { MORADORES, PASSANTES } from '#configuracao/moradores/moradores';
import { COMPANHIA } from '#configuracao/moradores/moradores-na-tela';
import { VISITANTES } from '#configuracao/parque/visitantes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarDesenhoDosBichos } from '#desenho/moradores/bichos';
import { criarPessoas, type Moradores } from '#desenho/moradores/gente-andando';
import { type Corpo, criarMultidao } from '#desenho/moradores/multidao';
import type { Desejado } from '#desenho/moradores/uma-pessoa';
import { criarMarcasDoPedido } from '#desenho/pedidos/marcas-no-mundo';
import { criarTomatesDoPedido } from '#desenho/pedidos/tomates';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import { poseDaFreguesa, poseDoMorador, poseDoPassante } from '#regras/moradores/moradores';
import { poseDoVisitante } from '#regras/parque/visitantes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** Os modelos de gente e de bicho, para a carga da abertura. */
export function pegarModelosDoMorador(): NomeDoModelo[] {
  return [...MORADORES.map((regras) => regras.model), 'dog', 'cat', 'shopping-trolley', 'bone'];
}

/** Onde cada um quer estar: os quatro moradores, quem passeia e quem usa os consertos. */
function desejado(estado: EstadoDoJogo, indice: number): Desejado | null {
  const regras = MORADORES[indice];
  if (regras) {
    const pose = poseDoMorador(estado, regras.id);
    // Morador não pisa em lodo: se o caminho sujou, ele para e espera.
    if (pose?.andando && estado.regiao === 'plaza' && temLodoEm(estado.lodo, pose.x, pose.z))
      return null;
    const { pedido } = estado.reabertura;
    const chamando = pedido.etapa === 'offered' && pedido.mandante === regras.id;
    return pose && { ...pose, chamando };
  }
  const extra = indice - MORADORES.length;
  const convidado = extra - PASSANTES.length - COMPRAS.fregueses.length;
  if (convidado >= 0) return poseDoVisitante(estado, convidado);
  if (extra >= PASSANTES.length) return poseDaFreguesa(estado, extra - PASSANTES.length);
  const pose = poseDoPassante(estado, extra);
  return pose?.andando && temLodoEm(estado.lodo, pose.x, pose.z) ? null : pose;
}

const CIDA = MORADORES.findIndex((regras) => regras.id === 'cida');

/** O carrinho de compras vai na frente da Dona Cida. */
function criarCarrinho(cena: Object3D, modelos: AcervoDeModelos) {
  const carrinho = modelos.pegarModeloDaLuz('shopping-trolley').clone();
  carrinho.visible = false;
  cena.add(carrinho);
  return (corpo: Corpo | null): void => {
    carrinho.visible = corpo !== null;
    if (!corpo) return;
    const adiante = COMPRAS.carrinhoAdianteEmMetros;
    const x = corpo.x + Math.sin(corpo.virado) * adiante;
    const z = corpo.z + Math.cos(corpo.virado) * adiante;
    carrinho.position.set(x, corpo.y, z);
    carrinho.rotation.y = corpo.virado;
  };
}

export interface DesenhoDosMoradores {
  atualizar(estado: EstadoDoJogo, segundos: number): void;
  reagir(evento: EventoDoJogo): void;
}

/** A gente da praça, o cachorro e o gato: só aparecem quando a regra do jogo os traz. */
export function criarMoradores(cena: Object3D, modelos: AcervoDeModelos): DesenhoDosMoradores {
  const multidao = criarMultidao(cena, modelos, ['grandma', 'man', 'baker', 'kid']);
  const andarilhos: Moradores = criarPessoas([
    ...MORADORES.map((regras) => regras.model),
    ...PASSANTES.map((regras) => regras.model),
    ...COMPRAS.fregueses.map((quem) => quem.model),
    ...VISITANTES.map((quem) => quem.model),
  ]);
  const carrinho = criarCarrinho(cena, modelos);
  const bichos = criarDesenhoDosBichos(cena, modelos);
  const marcas = criarMarcasDoPedido(cena);
  const tomates = criarTomatesDoPedido(cena);
  return {
    atualizar(estado, segundos) {
      multidao.limpar();
      andarilhos.andar(multidao, estado, (indice) => desejado(estado, indice), segundos);
      if (estado.regiao === 'plaza') andarilhos.companhia(multidao, estado, COMPANHIA, segundos);
      multidao.confirmar();
      carrinho(estado.regiao === 'market' ? andarilhos.corpoDe(CIDA) : null);
      bichos.atualizar(estado, segundos);
      marcas.atualizar(estado, segundos);
      tomates(estado);
    },
    reagir(evento) {
      if (
        evento.type === 'areaLimpa' ||
        evento.type === 'lojaAberta' ||
        evento.type === 'consertoPronto' ||
        evento.type === 'pedidoCumprido'
      )
        andarilhos.comemorar();
    },
  };
}
