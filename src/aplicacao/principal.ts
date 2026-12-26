// A entrada do jogo: carrega modelos e opções e começa a sessão.

import { carregarLetras } from '#aplicacao/abertura/letras';
import { modelosDaLuz, modelosPrincipais } from '#aplicacao/abertura/modelos-usados';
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
import { comecarVigiaDaQualidade, escolherNivelAutomatico } from '#aplicacao/ligacoes/qualidade';
import { criarAmostrador } from '#aplicacao/partida/amostras';
import { type Guardado, lerGuardado, lerOpcoes } from '#aplicacao/partida/armazenamento';
import { sanearOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { comecarSessao } from '#aplicacao/partida/sessao';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import { AJUSTES_DA_QUALIDADE } from '#configuracao/qualidade/niveis';
import { criarDesenhoDaCena, type DesenhoDaCena } from '#desenho/cena/cena';
import { criarDesenhista } from '#desenho/cena/desenhista';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarAcervoDeModelos, ErroDaCargaDoModelo } from '#desenho/cena/modelos/carregador';
import { resolverNivel } from '#desenho/qualidade/escolha-do-nivel';
import { criarGravadorDoDesempenho } from '#desenho/qualidade/gravador-de-quadros';
import { ehDesenhistaDoPrograma, sondarNomeDaPlaca } from '#desenho/qualidade/placa-de-video';
import { criarResolucaoAjustavel } from '#desenho/qualidade/resolucao-que-se-ajusta';
import { pegarModelosDaRegiao } from '#desenho/regioes/regiao';
import { criarTelaCarregando } from '#interface/telas/entrada/carregando';
import { criarPlataformaDoWeb } from '#plataforma/navegador';
import type { Plataforma } from '#plataforma/plataforma';
import '../interface/estilos/estilos.css';

/** O nível escolhido nas opções ou, no automático, o guardado para esta placa. */
async function escolherNivel(
  plataforma: Plataforma,
  escolha: Parameters<typeof resolverNivel>[0],
  nomeDaPlaca: string | null,
  desenhistaDoPrograma: boolean,
) {
  // `?nivel=high` força o nível nas fotos, só em desenvolvimento.
  const forcado = import.meta.env.DEV ? nivelDoDesenvolvimento(window.location.search) : null;
  if (forcado) return forcado;
  const nivelDaRegra = resolverNivel(escolha, desenhistaDoPrograma);
  return escolha === 'auto'
    ? await escolherNivelAutomatico(plataforma, nomeDaPlaca, nivelDaRegra)
    : nivelDaRegra;
}

/** Os modelos da região salva, para virem junto com os da praça. */
function modelosDaRegiaoSalva(guardado: Guardado) {
  const regiao = guardado.salvar.situacao === 'ok' ? guardado.salvar.retrato.regiao : undefined;
  return regiao && regiao !== 'plaza' ? pegarModelosDaRegiao(regiao) : [];
}

/** Uma partida salva na feira ou no parque precisa dos modelos da região antes de abrir. */
async function prepararRegiaoSalva(desenho: DesenhoDaCena, guardado: Guardado): Promise<void> {
  const regiao = guardado.salvar.situacao === 'ok' ? guardado.salvar.retrato.regiao : undefined;
  if (regiao && regiao !== 'plaza') await desenho.prepararRegiao(regiao);
}

/** Carrega os modelos e a luz, enchendo a barra. Falso se faltou um arquivo: a tela já avisou. */
async function carregarModelos(
  modelos: AcervoDeModelos,
  ajuste: AjusteDaQualidade,
  adiante: readonly NomeDoModelo[],
  carregando: ReturnType<typeof criarTelaCarregando>,
  sair: Plataforma['sair'],
): Promise<boolean> {
  try {
    const usado = modelosPrincipais();
    // No nível Leve a região salva usa a mesma pasta; nos outros, a leve, logo abaixo.
    if (ajuste.direcaoDosModelos === 'models-light') usado.push(...adiante);
    await modelos.carregar(usado, (proporcao) => carregando.definirProgresso(proporcao * 0.8));
    await modelos.carregarLuz([...modelosDaLuz(), ...adiante], (proporcao) =>
      carregando.definirProgresso(0.8 + proporcao * 0.2),
    );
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
  // O antialias só vale na criação do desenho: o nível sai antes dele.
  const escolha = sanearOpcoes(await lerOpcoes(plataforma)).quality;
  const nomeDaPlaca = sondarNomeDaPlaca();
  const desenhistaDoPrograma = ehDesenhistaDoPrograma(nomeDaPlaca);
  const nivel = await escolherNivel(plataforma, escolha, nomeDaPlaca, desenhistaDoPrograma);
  const desenhista = criarDesenhista(raiz, nivel);
  return { escolha, nomeDaPlaca, desenhistaDoPrograma, nivel, desenhista };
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
  const { escolha, nomeDaPlaca, nivel, desenhista } = qualidade;
  const ajuste = AJUSTES_DA_QUALIDADE[nivel];
  const modelos = criarAcervoDeModelos(ajuste.direcaoDosModelos, ajuste.sombrasDoDetalhe);
  const guardado = await lerGuardado(plataforma);
  const carregou = await carregarModelos(
    modelos,
    ajuste,
    modelosDaRegiaoSalva(guardado),
    carregando,
    plataforma.sair,
  );
  if (!carregou) return;
  // A foto do carregamento para nele.
  const desenho = criarDesenhoDaCena(desenhista, modelos, ajuste);
  await prepararRegiaoSalva(desenho, guardado);
  const desenvolvimento = lerParametrosDoDesenvolvimento();
  const desenhoFixo = aplicarDesenhoDaDepuracao(desenho.camera, desenvolvimento.camera);
  const camada = camadaDoDesenvolvimento(
    raiz,
    desenhista,
    `${nivel} · ${escolha} · ${nomeDaPlaca ?? '?'}`,
  );
  const desempenho = import.meta.env.DEV ? medirDesempenho(desenhista) : null;
  const resolucao = criarResolucaoAjustavel(desenhista, raiz, ajuste);
  const qualidadeDaVigia = comecarVigiaDaQualidade({ raiz, plataforma, ...qualidade });
  if (import.meta.env.DEV) exporDepuracao(desenhista, desenho, nivel, nomeDaPlaca);
  carregando.tirar();
  let registroDaPartida: ReturnType<typeof criarRegistroDaPartida> | null = null;
  const { jogo, telas, ciclo } = comecarSessao({
    qualidadeDaVigia: desenvolvimento.quieto ? () => false : qualidadeDaVigia,
    ...{ raiz, canvas: desenhista.domElement, desenho, desenhoFixo },
    ...{ plataforma, guardado },
    water: desenvolvimento.water,
    pularMenu: desenvolvimento.pularMenu,
    relogioManual: desenvolvimento.palco,
    aoQuadro(quadroEmSegundos) {
      resolucao.acrescentar(quadroEmSegundos);
      camada?.atualizar(quadroEmSegundos);
      desempenho?.acrescentar(quadroEmSegundos);
      registroDaPartida?.acrescentar(quadroEmSegundos);
    },
  });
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
