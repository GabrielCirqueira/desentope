// A entrada do jogo: carrega modelos e opções e começa a sessão.

import { carregarModelosDoNivel } from '#aplicacao/abertura/carregar-modelos';
import { carregarLetras } from '#aplicacao/abertura/letras';
import { aplicarDesenhoDaDepuracao } from '#aplicacao/desenvolvimento/camera-fixa';
import {
  abrirGanchosDoDesenvolvimento,
  camadaDoDesenvolvimento,
  exporDepuracao,
  fotoCarregandoDasSeguradas,
  lerParametrosDoDesenvolvimento,
  nivelDoDesenvolvimento,
} from '#aplicacao/desenvolvimento/ganchos-do-desenvolvimento';
import { criarRegistroDaPartida } from '#aplicacao/desenvolvimento/registro-de-tempo';
import { criarCenaTrocavel } from '#aplicacao/ligacoes/cena-trocavel';
import { avisarSemPlaca, escolherNivel } from '#aplicacao/ligacoes/qualidade';
import { criarTrocaDeQualidade } from '#aplicacao/ligacoes/trocar-qualidade';
import { criarAmostrador } from '#aplicacao/partida/amostras';
import { type Guardado, lerGuardado, lerOpcoes } from '#aplicacao/partida/armazenamento';
import { sanearOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { comecarSessao } from '#aplicacao/partida/sessao';
import { AJUSTES_DA_QUALIDADE, type NivelDaQualidade } from '#configuracao/qualidade/niveis';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarDesenhoDaCena } from '#desenho/cena/cena';
import { criarDesenhista } from '#desenho/cena/desenhista';
import { ErroDaCargaDoModelo } from '#desenho/cena/modelos/baixar-modelos';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarAcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarGravadorDoDesempenho } from '#desenho/qualidade/gravador-de-quadros';
import { ehDesenhistaDoPrograma, sondarNomeDaPlaca } from '#desenho/qualidade/placa-de-video';
import { criarTelaCarregando } from '#interface/telas/entrada/carregando';
import { criarPlataformaDoWeb } from '#plataforma/navegador';
import type { Plataforma } from '#plataforma/plataforma';
import { t } from '#textos/textos';
import '../interface/estilos/estilos.css';

/** Uma partida salva na feira ou no parque precisa dos modelos da região antes de abrir. */
function regioesSalvas({ salvar }: Guardado): IdDaRegiao[] {
  const regiao = salvar.situacao === 'ok' ? salvar.retrato.regiao : undefined;
  return regiao && regiao !== 'plaza' ? [regiao] : [];
}

/** Carrega os modelos e a luz, enchendo a barra. Falso se faltou um arquivo: a tela já avisou. */
async function carregarModelos(
  modelos: AcervoDeModelos,
  regioes: readonly IdDaRegiao[],
  carregando: ReturnType<typeof criarTelaCarregando>,
  sair: Plataforma['sair'],
): Promise<boolean> {
  try {
    await carregarModelosDoNivel(modelos, regioes, carregando.definirProgresso);
  } catch (erro) {
    console.error(erro);
    const arquivo = erro instanceof ErroDaCargaDoModelo ? erro.arquivo : String(erro);
    carregando.falhar(arquivo, sair);
    return false;
  }
  return true;
}

/** Guarda o tempo de cada quadro, para os roteiros de medida. */
function medirDesempenho(desenhista: Parameters<typeof criarGravadorDoDesempenho>[0]) {
  const desempenho = criarGravadorDoDesempenho(desenhista);
  Object.assign(window, { __desempenho: desempenho });
  return desempenho;
}

/** O nível de qualidade desta máquina e o desenhista dele. */
async function prepararQualidade(raiz: HTMLElement, plataforma: Plataforma) {
  const escolha = sanearOpcoes(await lerOpcoes(plataforma)).quality;
  const nomeDaPlaca = sondarNomeDaPlaca();
  const placa = { nomeDaPlaca, desenhistaDoPrograma: ehDesenhistaDoPrograma(nomeDaPlaca) };
  // `?nivel=high` força o nível nas fotos, só em desenvolvimento.
  const forcado = import.meta.env.DEV ? nivelDoDesenvolvimento(window.location.search) : null;
  const nivel = forcado ?? (await escolherNivel(plataforma, escolha, placa));
  return { escolha, placa, nivel, desenhista: criarDesenhista(raiz, nivel) };
}

/** Onde a partida é guardada. Em desenvolvimento, pode ser uma partida pronta, sem mexer na de verdade. */
async function escolherPlataforma(): Promise<Plataforma> {
  const pronto = import.meta.env.DEV
    ? await (await import('#aplicacao/desenvolvimento/partidas-prontas')).abrirJogoPronto()
    : null;
  return pronto ?? criarPlataformaDoWeb();
}

async function principal(raiz: HTMLElement): Promise<void> {
  const carregando = criarTelaCarregando(raiz);
  await carregarLetras();
  if (fotoCarregandoDasSeguradas(carregando)) return;
  const plataforma = await escolherPlataforma();
  const qualidade = await prepararQualidade(raiz, plataforma);
  const { placa, nivel, desenhista } = qualidade;
  const modelos = criarAcervoDeModelos(AJUSTES_DA_QUALIDADE[nivel]);
  const guardado = await lerGuardado(plataforma);
  const regioes = regioesSalvas(guardado);
  // A foto do carregamento para nele.
  if (!(await carregarModelos(modelos, regioes, carregando, plataforma.sair))) return;
  const cena = criarCenaTrocavel(
    criarDesenhoDaCena(desenhista, modelos, AJUSTES_DA_QUALIDADE[nivel]),
  );
  const { desenho } = cena;
  for (const regiao of regioes) await desenho.prepararRegiao(regiao);
  const desenvolvimento = lerParametrosDoDesenvolvimento();
  const desenhoFixo = aplicarDesenhoDaDepuracao(desenho.camera, desenvolvimento.camera);
  const camada = camadaDoDesenvolvimento(raiz, desenhista);
  const desempenho = import.meta.env.DEV ? medirDesempenho(desenhista) : null;
  const aoTrocar = (atual: NivelDaQualidade, escolha: string): void => {
    camada?.definirRotulo(
      `${t(`options.quality.${atual}`)} · ${escolha} · ${placa.nomeDaPlaca ?? '?'}`,
    );
    if (import.meta.env.DEV) exporDepuracao(desenhista, desenho, atual, placa.nomeDaPlaca);
  };
  aoTrocar(nivel, qualidade.escolha);
  if (placa.desenhistaDoPrograma) avisarSemPlaca(raiz);
  const troca = criarTrocaDeQualidade({
    ...{ raiz, plataforma, modelos, cena, aoTrocar },
    ...qualidade,
  });
  carregando.tirar();
  let registroDaPartida: ReturnType<typeof criarRegistroDaPartida> | null = null;
  const { jogo, telas, ciclo, guardador } = comecarSessao({
    qualidadeDaVigia: desenvolvimento.quieto ? () => false : troca.vigia,
    ...{ raiz, canvas: desenhista.domElement, desenho, desenhoFixo },
    ...{ plataforma, guardado },
    water: desenvolvimento.water,
    pularMenu: desenvolvimento.pularMenu,
    relogioManual: desenvolvimento.palco,
    aoQuadro(quadroEmSegundos) {
      troca.acrescentar(quadroEmSegundos);
      camada?.atualizar(quadroEmSegundos);
      desempenho?.acrescentar(quadroEmSegundos);
      registroDaPartida?.acrescentar(quadroEmSegundos);
    },
  });
  troca.ligar(guardador);
  criarAmostrador(plataforma, jogo);
  if (import.meta.env.DEV)
    await abrirGanchosDoDesenvolvimento(
      { desenho, jogo, telas, ciclo, plataforma },
      desenvolvimento.palco,
    );
  // Só em desenvolvimento: o que a pessoa fez, para o relatório (`window.__registro`).
  if (import.meta.env.DEV) registroDaPartida = criarRegistroDaPartida(jogo);
}

const raiz = document.querySelector<HTMLElement>('#app');

if (!raiz) throw new Error('Elemento #app não encontrado no index.html');

void principal(raiz);
