// A entrada do jogo: carrega modelos e opções e começa a sessão.
import type { WebGLRenderer } from 'three';
import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import { carregarLetras } from '#aplicacao/abertura/letras';
import { modelosDaLuz, modelosPrincipais } from '#aplicacao/abertura/modelos-usados';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import { aplicarDesenhoDaDepuracao } from '#aplicacao/desenvolvimento/camera-fixa';
import type { DependenciasDoPalco } from '#aplicacao/desenvolvimento/palco';
import { criarRegistroDaPartida } from '#aplicacao/desenvolvimento/registro-de-tempo';
import { comecarVigiaDaQualidade, escolherNivelAutomatico } from '#aplicacao/ligacoes/qualidade';
import { criarAmostrador } from '#aplicacao/partida/amostras';
import { type Guardado, lerGuardado, lerOpcoes } from '#aplicacao/partida/armazenamento';
import { sanearOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { comecarSessao } from '#aplicacao/partida/sessao';
import { AJUSTES_DA_QUALIDADE } from '#configuracao/qualidade/niveis';
import { criarDesenhoDaCena, type DesenhoDaCena } from '#desenho/cena/cena';
import { criarDesenhista } from '#desenho/cena/desenhista';
import { criarAcervoDeModelos, ErroDaCargaDoModelo } from '#desenho/cena/modelos/carregador';
import { resolverNivel } from '#desenho/qualidade/escolha-do-nivel';
import { criarGravadorDoDesempenho } from '#desenho/qualidade/gravador-de-quadros';
import { criarCamadaDaDepuracao } from '#desenho/qualidade/medidor-na-tela';
import { ehDesenhistaDoPrograma, sondarNomeDaPlaca } from '#desenho/qualidade/placa-de-video';
import { criarResolucaoAjustavel } from '#desenho/qualidade/resolucao-que-se-ajusta';
import { pegarModelosDaRegiao } from '#desenho/regioes/regiao';
import { criarTelaCarregando } from '#interface/telas/entrada/carregando';
import { criarPlataformaDoWeb } from '#plataforma/navegador';
import type { Plataforma } from '#plataforma/plataforma';
import '../interface/estilos/estilos.css';

/** Atalhos de endereço: `?camera=mid`, `?water=2`, `?nolock`. Só em desenvolvimento. */
function lerParametrosDoDesenvolvimento() {
  const parametros = new URLSearchParams(import.meta.env.DEV ? window.location.search : '');
  const agua = parametros.get('water');
  return {
    camera: parametros.get('camera'),
    water: agua === null ? undefined : Number(agua),
    /** Fotos e medições: sem aviso de desempenho na frente. */
    quieto: parametros.has('soak'),
    /** O palco de provas: o relógio só anda quando o roteiro manda. */
    palco: parametros.has('palco'),
    // A foto da abertura para nela.
    pularMenu:
      parametros.get('tela') !== 'Abertura' &&
      (parametros.has('nolock') || parametros.has('camera') || parametros.has('water')),
  };
}

/** O medidor de desenvolvimento, que não entra nas fotos das telas (`?tela=`). */
function camadaDoDesenvolvimento(...args: Parameters<typeof criarCamadaDaDepuracao>) {
  if (!import.meta.env.DEV || /tela=|palco/.test(window.location.search)) return null;
  return criarCamadaDaDepuracao(...args);
}

function nivelDoDesenvolvimento(busca: string): keyof typeof AJUSTES_DA_QUALIDADE | null {
  const pedido = new URLSearchParams(busca).get('nivel');
  return pedido && pedido in AJUSTES_DA_QUALIDADE
    ? (pedido as keyof typeof AJUSTES_DA_QUALIDADE)
    : null;
}

/** A foto do carregamento, só em desenvolvimento. */
function fotoCarregandoDasSeguradas(carregando: ReturnType<typeof criarTelaCarregando>): boolean {
  if (!import.meta.env.DEV || !window.location.search.includes('tela=Carregando')) return false;
  carregando.definirProgresso(0.67);
  Object.assign(window, { __pronto: true });
  return true;
}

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

/** Só em desenvolvimento: ganchos que as fotos e as medições usam. */
function exporDepuracao(
  desenhista: WebGLRenderer,
  desenho: DesenhoDaCena,
  nivel: string,
  nomeDaPlaca: string | null | undefined,
): void {
  Object.assign(window, {
    __qualidade: { nivel, placa: nomeDaPlaca },
    __desenho: desenho,
    __programas: () => desenhista.info.programs?.length ?? 0,
    __memoria: () => ({ ...desenhista.info.memory }),
    // Ler um pixel obriga a placa a terminar o desenho: sem isto a medição conta só o pedido.
    __sync: () => {
      const gl = desenhista.getContext();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    },
  });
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

/** `?tela=<Nome>`; as `Partida*` já começam numa região de fora, que se carrega antes. */
async function abrirTelaPedida(
  tela: string,
  { desenho, jogo, telas }: { desenho: DesenhoDaCena; jogo: Jogo; telas: Telas },
): Promise<void> {
  if (tela.startsWith('Partida')) {
    await desenho.prepararRegiao('market');
    await desenho.prepararRegiao('park');
  }
  (await import('#aplicacao/desenvolvimento/telas-prontas')).abrirTelaDoDesenvolvimento(
    tela,
    jogo,
    telas,
  );
}

/** Só em desenvolvimento: os atalhos de endereço, as telas prontas e o palco de provas. */
async function abrirGanchosDoDesenvolvimento(
  dependencias: DependenciasDoPalco,
  palco: boolean,
): Promise<void> {
  const { search: busca } = window.location;
  const { aplicarPuloDoDesenvolvimento } = await import(
    '#aplicacao/desenvolvimento/atalhos-de-endereco'
  );
  aplicarPuloDoDesenvolvimento(dependencias.jogo, busca);
  // `?tela=<Nome>`: a tela já no estado da foto do design.
  const tela = new URLSearchParams(busca).get('tela');
  if (tela) await abrirTelaPedida(tela, dependencias);
  if (palco) (await import('#aplicacao/desenvolvimento/palco')).abrirPalco(dependencias);
  // Só para a partida automática de `testes/horas`.
  if (busca.includes('soak')) Object.assign(window, { __jogo: dependencias.jogo });
}

async function principal(raiz: HTMLElement): Promise<void> {
  const carregando = criarTelaCarregando(raiz);
  await carregarLetras();
  if (fotoCarregandoDasSeguradas(carregando)) return;
  const pronto = import.meta.env.DEV
    ? await (await import('#aplicacao/desenvolvimento/partidas-prontas')).abrirJogoPronto()
    : null;
  const plataforma = pronto ?? criarPlataformaDoWeb();
  // O antialias só vale na criação do desenho: o nível sai antes dele.
  const escolha = sanearOpcoes(await lerOpcoes(plataforma)).quality;
  const nomeDaPlaca = sondarNomeDaPlaca();
  const desenhistaDoPrograma = ehDesenhistaDoPrograma(nomeDaPlaca);
  const nivel = await escolherNivel(plataforma, escolha, nomeDaPlaca, desenhistaDoPrograma);
  const ajuste = AJUSTES_DA_QUALIDADE[nivel];
  const desenhista = criarDesenhista(raiz, nivel);
  const modelos = criarAcervoDeModelos(ajuste.direcaoDosModelos, ajuste.sombrasDoDetalhe);
  const guardado = await lerGuardado(plataforma);
  const adiante = modelosDaRegiaoSalva(guardado);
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
    carregando.falhar(arquivo, plataforma.sair);
    return;
  }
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
  const desempenho = import.meta.env.DEV ? criarGravadorDoDesempenho(desenhista) : null;
  if (desempenho) Object.assign(window, { __desempenho: desempenho });
  const resolucao = criarResolucaoAjustavel(desenhista, raiz, ajuste);
  const qualidadeDaVigia = comecarVigiaDaQualidade({
    raiz,
    plataforma,
    nivel,
    escolha,
    desenhistaDoPrograma,
    nomeDaPlaca,
  });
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
