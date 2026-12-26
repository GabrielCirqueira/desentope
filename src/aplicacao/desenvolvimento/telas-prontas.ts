// `?tela=<Nome>` abre qualquer tela do design já no estado da foto (ver art/design/LEIA.md).
// Só em desenvolvimento: main.ts importa este arquivo dentro de `import.meta.env.DEV`.

import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import {
  andando,
  colocar,
  miraEm,
  segurar,
  tocar,
} from '#aplicacao/desenvolvimento/colocar-na-frente';
import {
  corridaCheia,
  corridaDoMeio,
  corridaPronta,
} from '#aplicacao/desenvolvimento/partidas-prontas';
import { INTERACOES } from '#configuracao/jogador/pontos-de-uso';
import { criarAviso } from '#interface/painel/avisos/aviso-de-qualidade';
import { raloRestanteParaLimpo } from '#regras/agua/ralos';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { t } from '#textos/textos';

export interface Contexto {
  jogo: Jogo;
  telas: Telas;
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
      const camada = document.querySelector<HTMLElement>('.clique-para-jogar');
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
