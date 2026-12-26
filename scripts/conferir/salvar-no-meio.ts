// Salva e abre no meio de dez coisas: nada some e nada duplica.
// Cada caso compara a partida que seguiu sem fechar com a que foi salva e aberta.

import { LIMITES } from '#aplicacao/partida/armazenamento';
import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { empacotarSalvamento, interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import { pularPara } from '#regras/desenvolvimento/pular-para';
import { capacidadeDoCarrinho, estacionarCarrinhoNaPessoa } from '#regras/feira/carga-do-carrinho';
import { ferramentaNecessaria } from '#regras/ferramentas/comum/posse-e-troca';
import { assentarAreas } from '#regras/lixo/areas/area-pronta';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { passo } from '#regras/partida/passo';
import { pegarRarosVisiveis } from '#regras/raros/raros';
import { pontoDaPorta } from '#regras/reabertura/lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { recolherMoedasDaTodaRegiaoVisivel } from '#regras/regioes/moedas-antigas';
import { entrarRegiao } from '#regras/regioes/regioes';
import { colocarEm, ficarNoAlvo } from '../../testes/apoio/parar-diante.ts';
import { aceitarPedido } from '../../testes/robo/reabertura.ts';

const PASSO = 1 / 60;
const SEGURAR_E: Acao[] = [{ type: 'segurarE' }];
const USO: Acao[] = [{ type: 'usar' }];

const total = (lista: readonly (number | undefined)[]): number =>
  lista.reduce<number>((todos, valor) => todos + (valor ?? 0), 0);

/** Tudo que é da pessoa e da cidade, para comparar de uma vez. */
function facts(estado: EstadoDoJogo): Record<string, unknown> {
  const { reabertura } = estado;
  const { pedido } = reabertura;
  return {
    regiao: estado.regiao,
    dinheiro: estado.dinheiro,
    noChao: total(estado.alvos.map((alvo) => alvo.pecasRestantes)),
    mochila: total(estado.backpack),
    rastelo: total(estado.cargaDoRastelo.pecas),
    carrinho: total(estado.carrinho.carga),
    lodo: total(Array.from(estado.lodo.casas, (celula) => (celula > 0 ? 1 : 0))),
    areas: estado.areas.map((area) => Number(area.done)).join(''),
    tabuas: total(reabertura.tabuasDaLoja),
    lojas: reabertura.shopOpen.filter(Boolean).length,
    consertos: reabertura.consertado.filter(Boolean).length,
    aluguel: Math.round(total(reabertura.aluguelEmSegundos)),
    pedido: `${pedido.etapa} ${pedido.regra} ${pedido.progresso}`,
    cachorro: reabertura.cachorroAchado,
    adubo: reabertura.adubo ?? 0,
    abertas: estado.regioesAbertas.join('+'),
    raros: estado.rarosAchados.length,
  };
}

function rodar(estado: EstadoDoJogo, acoes: Acao[], pronto: () => boolean, segundos = 20): void {
  for (let lugar = 0; lugar < segundos && !pronto(); lugar += PASSO) passo(estado, acoes, PASSO);
}

function comecar(regiao: EstadoDoJogo['regiao'] = 'plaza', limpoEmPorcentagem = 0): EstadoDoJogo {
  const estado = criarEstadoInicial(3);
  for (const id of IDS_DAS_FERRAMENTAS_DE_GARI) estado.ferramentas.niveis[id] = 3;
  estado.dinheiro = 50_000;
  estado.segundosJogados = 600;
  if (regiao !== 'plaza') {
    pularPara(estado, { limpoEmPorcentagem: 100 });
    estado.dinheiro = 50_000;
    estado.regioesAbertas.push('market', 'park');
    estado.progressoDaRegiao.market = 6;
    entrarRegiao(estado, regiao);
  }
  if (limpoEmPorcentagem) pularPara(estado, { limpoEmPorcentagem, dinheiro: 50_000 });
  // Quem limpou também catou os raros e as moedas; sem isso a área não fica pronta.
  estado.rarosAchados.push(...pegarRarosVisiveis(estado));
  recolherMoedasDaTodaRegiaoVisivel(estado);
  assentarAreas(estado, []);
  if (estado.areas.every((area) => area.done)) estado.finale = { etapa: 'done', segundos: 0 };
  return estado;
}

/** Diante do primeiro alvo que pede esta ferramenta, com ela na mão. */
function virado(ferramenta: 'rake' | 'shovel' | 'hook'): EstadoDoJogo {
  const estado = comecar('plaza');
  const alvo = estado.alvos.find(
    (item) =>
      item.pecasRestantes > 5 &&
      item.tipo === 'pile' &&
      ferramentaNecessaria(item, estado.ferramentas) === ferramenta,
  );
  estado.ferramentas.segurado = ferramenta;
  if (alvo) ficarNoAlvo(estado, alvo);
  return estado;
}

interface Case {
  nome: string;
  fazer(): EstadoDoJogo;
  /** O que prova que a partida estava mesmo no meio daquilo. */
  meio(estado: EstadoDoJogo): boolean;
  /** O que tem de aparecer igual ao abrir. */
  shows(estado: EstadoDoJogo): string;
}

const CASES: Case[] = [
  {
    nome: 'rastelo carregado',
    fazer() {
      const estado = virado('rake');
      rodar(estado, USO, () => total(estado.cargaDoRastelo.pecas) >= 5);
      return estado;
    },
    meio: (estado) => total(estado.cargaDoRastelo.pecas) >= 5,
    shows: (estado) => `${total(estado.cargaDoRastelo.pecas)} folhas`,
  },
  {
    nome: 'pá cheia',
    fazer() {
      const estado = virado('shovel');
      rodar(estado, USO, () => estado.gesto.cargaDaPa > 0.6);
      return estado;
    },
    meio: (estado) => estado.gesto.cargaDaPa > 0.6,
    shows: (estado) => `${facts(estado).noChao} peças no chão`,
  },
  {
    nome: 'gancho preso',
    fazer() {
      const estado = virado('hook');
      rodar(estado, USO, () => estado.hook.etapa === 'stuck');
      return estado;
    },
    meio: (estado) => estado.hook.etapa === 'stuck',
    shows: (estado) => `${facts(estado).noChao} peças no chão`,
  },
  {
    nome: 'tábuas pela metade',
    fazer() {
      const estado = comecar('plaza', 100);
      const porta = pontoDaPorta(dadosDe(estado), 0);
      colocarEm(estado, porta.x, porta.z, 1);
      passo(estado, [], PASSO);
      rodar(estado, SEGURAR_E, () => (estado.reabertura.tabuasDaLoja[0] ?? 0) >= 2);
      return estado;
    },
    meio: (estado) => estado.reabertura.tabuasDaLoja[0] === 2,
    shows: (estado) =>
      `${estado.reabertura.tabuasDaLoja[0]} tábuas soltas, paga: ${estado.reabertura.lojaPaga[0]}`,
  },
  {
    nome: 'pedido aceito',
    fazer() {
      const estado = comecar('plaza', 60);
      const spender = { estado, gastar: () => undefined, reaberturaGasta: { valor: 0 } };
      estado.segundosJogados = 3600;
      for (let i = 0; i < 600 && estado.reabertura.pedido.etapa !== 'accepted'; i++) {
        passo(estado, [], 1);
        aceitarPedido(spender);
      }
      return estado;
    },
    meio: (estado) => estado.reabertura.pedido.etapa === 'accepted',
    shows: ({ reabertura: { pedido } }) =>
      `${pedido.etapa}, regra ${pedido.regra}, de ${pedido.mandante}`,
  },
  {
    nome: 'Caramelo seguindo',
    fazer() {
      const estado = comecar('plaza', 60);
      estado.reabertura.cachorroAchado = true;
      rodar(estado, [], () => false, 2);
      return estado;
    },
    meio: (estado) => estado.bichos.dog.mostrado,
    shows: (estado) =>
      `achado: ${estado.reabertura.cachorroAchado}, a ${Math.hypot(estado.bichos.dog.x - estado.jogador.x, estado.bichos.dog.z - estado.jogador.z) < 4 ? 'menos' : 'MAIS'} de 4 m`,
  },
  {
    nome: 'aluguel guardado',
    fazer() {
      const estado = comecar('plaza', 100);
      estado.reabertura.lojaPaga[0] = estado.reabertura.shopOpen[0] = true;
      estado.reabertura.tabuasDaLoja[0] = 3;
      for (let i = 0; i < 90; i++) passo(estado, [], 1);
      return estado;
    },
    meio: (estado) => (estado.reabertura.aluguelEmSegundos[0] ?? 0) > 30,
    shows: (estado) => `${Math.round(estado.reabertura.aluguelEmSegundos[0] ?? 0)} s de aluguel`,
  },
  {
    nome: 'carrinho cheio',
    fazer() {
      const estado = comecar('market');
      estacionarCarrinhoNaPessoa(estado);
      estado.carrinho.carga[0] = capacidadeDoCarrinho(estado);
      return estado;
    },
    meio: (estado) => total(estado.carrinho.carga) === capacidadeDoCarrinho(estado),
    shows: (estado) => `${total(estado.carrinho.carga)} peças no carrinho`,
  },
  {
    nome: 'plantando',
    fazer() {
      const estado = comecar('park', 99);
      estado.reabertura.adubo = 50;
      const planta = dadosDe(estado).consertos.findIndex((regra) => regra.plant);
      const ponto = dadosDe(estado).consertos[planta];
      if (ponto) colocarEm(estado, ponto.x, ponto.z - 0.8, 1);
      passo(estado, [], PASSO);
      rodar(estado, SEGURAR_E, () => estado.reabertura.seguradaEmSegundos > 0.5, 5);
      return estado;
    },
    meio: (estado) =>
      estado.reabertura.tipoDaSegurada === 'repair' && estado.reabertura.seguradaEmSegundos > 0.5,
    shows: (estado) =>
      `${estado.reabertura.adubo} de adubo, ${estado.reabertura.consertado.filter(Boolean).length} plantadas`,
  },
  {
    nome: 'na feira',
    fazer: () => comecar('market', 60),
    meio: (estado) => estado.regiao === 'market' && estado.areas.some((area) => area.done),
    shows: (estado) =>
      `${estado.regiao}, áreas ${estado.areas.map((area) => Number(area.done)).join('')}`,
  },
];

/** Os nomes do que ficou diferente entre as duas partidas. */
function differences(um: EstadoDoJogo, outro: EstadoDoJogo): string[] {
  const a = facts(um);
  const b = facts(outro);
  return Object.keys(a)
    .filter((chave) => a[chave] !== b[chave])
    .map((chave) => `${chave} ${a[chave]} → ${b[chave]}`);
}

let bad = 0;
console.log('caso | antes | depois de abrir | diferenças ao abrir | diferenças 3 s depois');
for (const { nome, fazer, meio, shows } of CASES) {
  const vivo = fazer();
  const pronto = meio(vivo);
  const antes = shows(vivo);
  const salvo = interpretarSalvamento(empacotarSalvamento(tirarRetrato(vivo)), LIMITES);
  if (!pronto || !salvo) {
    bad++;
    console.log(`${nome} | ${pronto ? 'NÃO ABRIU' : 'A CENA NÃO CHEGOU NO MEIO'} (${antes})`);
    continue;
  }
  const aberto = restaurarEstado(salvo);
  // Um passo nas duas: o cachorro reaparece ao lado da pessoa.
  for (const estado of [vivo, aberto]) passo(estado, [], PASSO);
  const depois = shows(aberto);
  const emUmaVez = differences(vivo, aberto);
  // Solta tudo nas duas e deixa andar: o que estava na mão cai uma vez só.
  for (const estado of [vivo, aberto]) rodar(estado, [], () => false, 3);
  const later = differences(vivo, aberto);
  if (emUmaVez.length || later.length) bad++;
  console.log(
    `${nome} | ${antes} | ${depois} | ${emUmaVez.join(', ') || 'nenhuma'} | ${later.join(', ') || 'nenhuma'}`,
  );
}
console.log(bad ? `${bad} com problema` : 'os 10 certos');
process.exit(bad ? 1 : 0);
