// Mostra a tela da vez com os dados de agora.
import type { Tela } from '#aplicacao/abertura/caminhos-entre-telas';
import { type DependenciasDoFluxo, type Desenhos, jaRodou } from '#aplicacao/abertura/criar-telas';
import { pegarAparelho } from '#entrada/aparelho-em-uso';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { pegarDicaAtiva } from '#regras/pedidos/dicas';

/** As telas que o menu abre por cima dele. */
export const SOBRE_MENU: readonly Tela[] = [
  'options',
  'confirm',
  'achievements',
  'credits',
  'help',
];

function mostrarMenu(desenhos: Desenhos, dependencias: DependenciasDoFluxo, from: Tela): void {
  desenhos.menu.mostrar({
    podeContinuar: jaRodou(dependencias),
    limpoEmPorcentagem: Math.floor(pegarLimpoEmPorcentagem(dependencias.jogo.estado)),
    fresco: !SOBRE_MENU.includes(from),
  });
}

/** A tela abre na hora; os três pares entram quando as regiões terminam de carregar. */
function mostrarResultado(desenhos: Desenhos, dependencias: DependenciasDoFluxo): void {
  const { estado } = dependencias.jogo;
  desenhos.resultado.mostrar(
    estado,
    dependencias.pegarRegistro(),
    dependencias.desenho.comparar(estado),
  );
  dependencias.desenho
    .compararCidade(estado)
    .then(desenhos.resultado.fotos)
    .catch((erro: unknown) => console.error('Fotos do antes e depois falharam', erro));
}

/** A tela do fim: a da cidade ou a da praça. */
function mostrarFim(tela: Tela, desenhos: Desenhos, dependencias: DependenciasDoFluxo): void {
  const { estado } = dependencias.jogo;
  if (tela === 'result') mostrarResultado(desenhos, dependencias);
  if (tela === 'plazaResult')
    desenhos.resultadoDaPraca.mostrar(estado, dependencias.desenho.comparar(estado));
}

export function mostrarTela(
  tela: Tela,
  desenhos: Desenhos,
  dependencias: DependenciasDoFluxo,
  from: Tela,
): void {
  const { estado } = dependencias.jogo;
  if (tela === 'title') desenhos.titulo.mostrar();
  if (tela === 'menu') mostrarMenu(desenhos, dependencias, from);
  if (tela === 'paused') {
    // A dica dos raros manda apertar Esc: apertou, já cumpriu.
    if (pegarDicaAtiva(estado) === 'collection') dependencias.jogo.fazer({ type: 'abrirColecao' });
    desenhos.pausado.mostrar(estado);
  }
  mostrarFim(tela, desenhos, dependencias);
  if (tela === 'shop') desenhos.shop.abrir(estado);
  if (tela === 'collection') {
    dependencias.jogo.fazer({ type: 'abrirColecao' });
    desenhos.progresso.mostrar(estado, dependencias.pegarConquistas(), 'rares');
  }
  if (tela === 'map') desenhos.map.mostrar(estado);
  if (tela === 'missions') desenhos.caderno.mostrar(estado);
  if (tela === 'confirm') desenhos.confirmar.mostrar(Math.floor(pegarLimpoEmPorcentagem(estado)));
  if (tela === 'achievements')
    desenhos.progresso.mostrar(estado, dependencias.pegarConquistas(), 'areas');
  if (tela === 'options') desenhos.opcoes.mostrar();
  if (tela === 'credits') desenhos.creditos.mostrar();
  if (tela === 'help') desenhos.ajuda.mostrar(pegarAparelho(), estado.regioesAbertas);
}

/** A aba pedida pela foto (`?tela=Progresso-raros`), só em desenvolvimento. */
export function escutarAbasDoDesenvolvimento(desenhos: Desenhos): void {
  const abas: Record<string, () => void> = {
    raros: () => desenhos.progresso.pick('rares'),
    conquistas: () => desenhos.progresso.pick('achievements'),
    imagem: () => desenhos.opcoes.pick('video'),
    jogo: () => desenhos.opcoes.pick('game'),
    controles: () => desenhos.opcoes.pick('controls'),
    acessibilidade: () => desenhos.opcoes.pick('accessibility'),
    controle: () => desenhos.ajuda.pick('pad'),
    consertos: () => desenhos.caderno.pick('repairs'),
    lojas: () => desenhos.caderno.pick('shops'),
  };
  window.addEventListener('dev:tab', (evento) => abas[(evento as CustomEvent<string>).detail]?.());
}
