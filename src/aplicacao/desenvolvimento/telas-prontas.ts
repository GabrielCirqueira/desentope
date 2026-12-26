// `?tela=<Nome>` abre qualquer tela do design já no estado da foto (ver art/design/LEIA.md).
// Só em desenvolvimento: main.ts importa este arquivo dentro de `import.meta.env.DEV`.

import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import { montarEstado } from '#aplicacao/desenvolvimento/palco';
import { INTERACOES } from '#configuracao/jogador/pontos-de-uso';
import { criarAviso } from '#interface/painel/avisos/aviso-de-qualidade';
import { raloRestanteParaLimpo } from '#regras/agua/ralos';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { pularPara } from '#regras/desenvolvimento/pular-para';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { entrarRegiao } from '#regras/regioes/regioes';
import { t } from '#textos/textos';

interface Contexto {
  jogo: Jogo;
  telas: Telas;
}

/** Uma partida do meio: os números das fotos. */
function corridaDoMeio(dinheiro = 1284, saco = 31, limpoEmPorcentagem = 34): EstadoDoJogo {
  const estado = criarEstadoInicial(1);
  pularPara(estado, {
    limpoEmPorcentagem,
    dinheiro,
    niveis: { size: 5, strength: 3, speed: 4, backpack: 3 },
  });
  estado.backpack[0] = saco;
  estado.segundosJogados = 42 * 60;
  for (const marca of Object.keys(estado.done) as (keyof EstadoDoJogo['done'])[])
    estado.done[marca] = true;
  estado.done.wipe = false;
  return estado;
}

function colocar(
  estado: EstadoDoJogo,
  x: number,
  z: number,
  giro: number,
  inclinacao: number,
): void {
  Object.assign(estado.jogador, { x, z, giro, inclinacao });
  Object.assign(estado.jogadorAnterior, estado.jogador);
}

/** A `back` metros do primeiro alvo do tipo, olhando para ele. */
function miraEm(
  estado: EstadoDoJogo,
  tipo: Alvo['tipo'],
  fundo: number,
  altura: number,
  desejado: (alvo: Alvo) => boolean = () => true,
): void {
  const alvo = estado.alvos.find((t) => t.tipo === tipo && t.pecasRestantes > 0 && desejado(t));
  if (!alvo) return;
  estado.jogador.y = alvo.y;
  colocar(estado, alvo.x, alvo.z + fundo, 0, Math.atan2(altura - 1.6, fundo));
}

/** Segura o botão em todo passo das regras, como quem não solta o clique. */
function segurar(jogo: Jogo): void {
  const passo = jogo.passo;
  jogo.passo = (dt) => {
    jogo.enviar({ type: 'usar' });
    passo(dt);
  };
}

/** No meio da praça, olhando um pouco para o lado: a caçamba fica atrás. */
const andando = (estado: EstadoDoJogo): void => {
  const { x, z } = INTERACOES.dumpster;
  colocar(estado, x + 3, z - 16, 0.7, -0.25);
};

function tocar(
  { jogo }: Contexto,
  estado: EstadoDoJogo,
  ajustar: (s: EstadoDoJogo) => void = andando,
): void {
  ajustar(estado);
  jogo.carregar(estado);
}

function menu({ jogo, telas }: Contexto, estado: EstadoDoJogo): void {
  jogo.carregar(estado);
  telas.ir('paused');
  telas.ir('menu');
}

const sobreMenu = (
  contexto: Contexto,
  tela: 'confirm' | 'credits' | 'achievements' | 'options',
) => {
  menu(contexto, corridaDoMeio());
  contexto.telas.ir(tela);
};

const pausado = (contexto: Contexto) => {
  tocar(contexto, corridaDoMeio());
  contexto.telas.ir('paused');
};

const mirarFoto = (contexto: Contexto, tipo: Alvo['tipo'], altura: number) => {
  tocar(contexto, corridaDoMeio(1284, 20, tipo === 'drain' ? 97 : 18), (s) =>
    miraEm(s, tipo, 2.2, altura),
  );
  if (tipo !== 'pile') segurar(contexto.jogo);
};

const perto = (contexto: Contexto, ponto: 'shop' | 'shelf') => {
  tocar(contexto, corridaDoMeio(1284, 9), (s) => {
    const { x, z } = INTERACOES[ponto];
    colocar(s, x, z + 2.3, 0, -0.25);
  });
};

const progresso: typeof pausado = (contexto) => {
  pausado(contexto);
  contexto.telas.ir('achievements');
};

const ajuda: typeof pausado = (contexto) => {
  pausado(contexto);
  contexto.telas.ir('help');
};

/** As 4 partidas prontas: `?tela=PartidaComeco`, `PartidaPraca`, `PartidaFeira`, `PartidaParque`. */
function corridaPronta(regiao: 'market' | 'park'): EstadoDoJogo {
  const estado = corridaDoMeio(40_000, 31, 80);
  estado.niveis = { size: 6, strength: 12, speed: 6, backpack: 8 };
  estado.regioesAbertas = regiao === 'park' ? ['market', 'park'] : ['market'];
  if (regiao === 'park') estado.progressoDaRegiao.market = 5;
  entrarRegiao(estado, regiao);
  return estado;
}

/** Tudo consertado, aberto e plantado: o pior caso de desenho de cada região. */
function corridaCheia(regiao: 'plaza' | 'market' | 'park'): EstadoDoJogo {
  const todos = (quantidade: number) => Array.from({ length: quantidade }, (_, indice) => indice);
  return montarEstado({
    regiao: regiao,
    // Um resto de sujeira: a última região limpa abre a tela do fim por cima do jogo.
    limpo: regiao === 'plaza' ? 100 : 99,
    dinheiro: 40_000,
    consertos: todos(dadosDaRegiao(regiao).consertos.length),
    lojas: todos(dadosDaRegiao(regiao).lojas.length),
    // A festa leva a pessoa para a praça: só a partida dela pode ter terminado.
    ajuste: (estado) => {
      estado.finale = { etapa: 'done', segundos: 0 };
      estado.terminado = regiao === 'plaza';
    },
  });
}

const TELAS: Record<string, (contexto: Contexto) => void> = {
  PartidaPracaCheia: (contexto) => tocar(contexto, corridaCheia('plaza'), () => {}),
  PartidaFeiraCheia: (contexto) => tocar(contexto, corridaCheia('market'), () => {}),
  PartidaParqueCheio: (contexto) => tocar(contexto, corridaCheia('park'), () => {}),
  PartidaComeco: (contexto) => tocar(contexto, criarEstadoInicial(1), () => {}),
  PartidaPraca: (contexto) => tocar(contexto, corridaDoMeio(1284, 31, 50)),
  PartidaFeira: (contexto) => tocar(contexto, corridaPronta('market'), () => {}),
  PartidaParque: (contexto) => tocar(contexto, corridaPronta('park'), () => {}),
  Jogo: (contexto) => tocar(contexto, corridaDoMeio()),
  Ajuda: ajuda,
  Abertura: () => {},
  Clique: (contexto) => {
    tocar(contexto, corridaDoMeio());
    setTimeout(() => {
      const camada = document.querySelector<HTMLElement>('.click-to-play');
      if (camada) camada.hidden = false;
    }, 800);
  },
  HudInicio: (contexto) => tocar(contexto, criarEstadoInicial(1)),
  HudMonte: (contexto) => mirarFoto(contexto, 'pile', 0.6),
  HudGrande: (contexto) => mirarFoto(contexto, 'big', 0.6),
  HudRalo: (contexto) => mirarFoto(contexto, 'drain', 0.05),
  HudCheia: (contexto) => {
    const estado = corridaDoMeio(1284, 0, 18);
    estado.backpack[0] = pegarNumerosDe(estado).capacidade;
    // Cheia há tempo, para a seta já aparecer, e mirando um monte, para a mira da mochila.
    tocar(contexto, estado, (s) => miraEm(s, 'pile', 2.2, 0.6));
    setTimeout(() => {
      contexto.jogo.estado.segundosJogados += 60;
    }, 500);
  },
  HudCadeado: (contexto) => {
    tocar(contexto, corridaDoMeio(1284, 20, 18), (s) =>
      miraEm(s, 'drain', 2.2, 0.05, (t) => raloRestanteParaLimpo(s, t.area) > 0),
    );
  },
  HudTampao: (contexto) => {
    tocar(contexto, corridaDoMeio(1284, 0, 100), (s) => {
      andando(s);
      s.finale = { etapa: 'plug', segundos: 0 };
    });
  },
  HudBanca: (contexto) => perto(contexto, 'shop'),
  HudPrateleira: (contexto) => perto(contexto, 'shelf'),
  HudVenda: (contexto) =>
    tocar(contexto, corridaDoMeio(1284, 9), (s) => {
      const { x, z } = INTERACOES.dumpster;
      colocar(s, x, z + 3.2, 0, -0.35);
    }),
  HudCartoes: (contexto) => {
    tocar(contexto, corridaDoMeio(1541));
    // A mesma tecla que a pessoa apertaria.
    setTimeout(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' })), 500);
  },
  HudRaro: (contexto) => {
    tocar(contexto, corridaDoMeio(1284, 33));
    setTimeout(() => {
      contexto.jogo.estado.rarosAchados.push('garden-gnome');
      contexto.jogo.canal.publicar([{ type: 'raroColetado', id: 'garden-gnome', dinheiro: 120 }]);
    }, 500);
  },
  HudArea: (contexto) => {
    tocar(contexto, corridaDoMeio(2310, 18, 50));
    setTimeout(() => {
      contexto.jogo.estado.numeros.fimDaAreaEmSegundos.push(
        contexto.jogo.estado.segundosJogados - 450,
      );
      contexto.jogo.estado.numeros.fimDaAreaEmSegundos.push(contexto.jogo.estado.segundosJogados);
      contexto.jogo.canal.publicar([{ type: 'areaEsvaziada', indiceDaArea: 1 }]);
    }, 1800);
  },
  Main: (contexto) => menu(contexto, corridaDoMeio()),
  MenuPrimeira: (contexto) => menu(contexto, criarEstadoInicial(1)),
  NovaFaxina: (contexto) => sobreMenu(contexto, 'confirm'),
  Creditos: (contexto) => sobreMenu(contexto, 'credits'),
  Avisos: (contexto) => {
    menu(contexto, corridaDoMeio());
    setTimeout(() => {
      criarAviso(document.body, {
        titulo: 'notice.broken.title',
        texto: t('notice.broken.text'),
        botoes: [{ rotulo: 'menu.newGame' }, { rotulo: 'result.menu' }],
      });
    }, 500);
  },
  Opcoes: (contexto) => sobreMenu(contexto, 'options'),
  Pausa: pausado,
  Progresso: progresso,
  Melhorias: (contexto) => {
    tocar(contexto, corridaDoMeio());
    contexto.telas.ir('shop');
  },
  Final: (contexto) => {
    tocar(contexto, corridaDoMeio(1284, 0, 100));
    contexto.telas.ir('result');
  },
};

export function abrirTelaDoDesenvolvimento(nome: string, jogo: Jogo, telas: Telas): void {
  // `Opcoes-imagem` abre a tela e depois a aba, que a própria tela escuta.
  const [base = '', aba] = nome.split('-');
  TELAS[base]?.({ jogo, telas });
  if (aba) window.dispatchEvent(new CustomEvent('dev:tab', { detail: aba }));
  Object.assign(window, { __pronto: true });
}
