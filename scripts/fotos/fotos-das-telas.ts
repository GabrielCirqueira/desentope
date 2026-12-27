// Tira as fotos do menu, da ajuda e das capas da praça de verdade, no nível Ultra, sem interface
// e sem ferramenta na mão. Uso: make fotos-ui [SO=menu,ajuda]

import { statSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';
import { comecarServidor, noWsl, rodarNoWindows } from '../comum/chrome-do-windows.ts';
import { AJUDA, FOTOS, type Foto } from './lista-de-fotos.ts';

const BASE = 'http://localhost:5280/?nolock&soak&camera=top&nivel=ultra';

const PARA_FORA = 'public/ui';

const PASTA_DAS_TELAS_DESENHADAS = 'art/design/telas/img';

const TENTATIVAS_DA_ABERTURA = 120;

const ASSENTAMENTO_EM_MS = 7000;

/** As que enchem a tela pesam mais: comprimidas demais, mancham. */
const BYTES_MAXIMOS = { full: 900_000, pequeno: 200_000 };

/** Roda dentro da página: monta a partida, põe a câmera e devolve a foto em WebP. */
const lancar = (foto: Foto) => `(async () => {
  const foto = ${JSON.stringify(foto)};
  const g = window.__jogo;
  const view = window.__desenho;
  const { pularPara } = await import('/src/regras/desenvolvimento/pular-para.ts');
  const { criarEstadoInicial } = await import('/src/regras/partida/estado-inicial.ts');
  const { pegarNivelDaAgua } = await import('/src/regras/agua/agua.ts');
  const { montarEstado } = await import('/src/aplicacao/desenvolvimento/receita-do-palco.ts');
  const { recontar } = await import('/src/regras/lodo/grade-do-lodo.ts');
  // Pronta é seca, com tudo consertado e as lojas abertas, como depois do final.
  const todos = [0, 1, 2, 3, 4, 5, 6, 7];
  const pronta = foto.porcentagem === 100;
  const state = pronta
    ? montarEstado({ limpo: 100, consertos: todos, lojas: todos, ajuste: (s) => {
        s.finale = { etapa: 'done', segundos: 0 };
        s.reabertura.pedido.proximaOfertaEmSegundos = 1e9;
      } })
    : criarEstadoInicial(1);
  if (pronta) state.aguaEmMetros = pegarNivelDaAgua(state);
  else pularPara(state, { limpoEmPorcentagem: foto.porcentagem });
  // Uma faixa limpa do sul para o norte, levemente torta.
  if (foto.lodo === 'lane') {
    const { LODO } = await import('/src/configuracao/lodo/lodo.ts');
    const { xDaCelula, zDaCelula } = await import('/src/regras/lodo/lodo-que-conta.ts');
    for (let j = 0; j < LODO.tamanhoDaGrade; j++) for (let i = 0; i < LODO.tamanhoDaGrade; i++) {
      const middle = -6 - 0.12 * (zDaCelula(j) - 4);
      if (Math.abs(xDaCelula(i) - middle) < 1.4 && zDaCelula(j) < 24 && zDaCelula(j) > -9) {
        state.lodo.casas[j * LODO.tamanhoDaGrade + i] = 0;
      }
    }
    recontar(state.lodo);
    state.lodo.versao += 1000;
  }
  view.definirFerramentaVisivel(false);
  view.definirFerramentaVisivel = () => {};
  g.carregar(state);
  await new Promise((done) => setTimeout(done, 2500));
  // Sem alvo pedido, a câmera vai até o primeiro monte (ajuda 2) ou ralo (ajuda 4).
  let { from, to } = foto.desenho;
  const kind = { 'ajuda-2': 'pile', 'ajuda-4': 'drain' }[foto.nome];
  if (kind) {
    const t = g.estado.alvos.find((x) => x.tipo === kind && x.pecasRestantes > 0);
    const back = kind === 'pile' ? 3 : 2.4;
    from = [t.x + 0.8, t.y + 2, t.z + back];
    to = [t.x, t.y + (kind === 'pile' ? 0.4 : 0), t.z];
  }
  const camera = view.camera;
  camera.position.set(...from);
  camera.lookAt(...to);
  camera.fov = foto.desenho.fov;
  camera.updateProjectionMatrix();
  // De alto, a névoa lavaria a foto.
  const fog = view.cena.fog;
  if (from[1] > 20 && fog) Object.assign(fog, { near: 1e4, far: 2e4 });
  if (foto.lodo === 'dirty' || foto.lodo === 'clean') {
    const { lodoDaPrevia } = await import('/src/desenho/lodo/lodo.ts');
    lodoDaPrevia(foto.lodo === 'dirty');
  }
  await new Promise((done) => setTimeout(done, 1500));
  view.desenhar();
  // Lido na mesma tarefa do desenho: depois dela a placa pode apagar a tela.
  const source = document.querySelector('#app canvas');
  const canvas = document.createElement('canvas');
  canvas.width = foto.largura;
  canvas.height = foto.altura;
  const scale = Math.max(foto.largura / source.width, foto.altura / source.height);
  const width = source.width * scale;
  const height = source.height * scale;
  canvas.getContext('2d').drawImage(
    source, (foto.largura - width) / 2, (foto.altura - height) / 2, width, height);
  let data = '';
  for (let quality = ${foto.largura > AJUDA.largura ? 0.94 : 0.86}; quality > 0.3; quality -= 0.06) {
    data = canvas.toDataURL('image/webp', quality);
    if (data.length * 0.75 < ${foto.largura > AJUDA.largura ? BYTES_MAXIMOS.full : BYTES_MAXIMOS.pequeno}) break;
  }
  return data;
})()`;

type Pagina = Awaited<ReturnType<typeof abrirNavegador>>;

/** Uma página nova por foto: a câmera e o lodo não herdam nada da anterior. */
async function tirar(pagina: Pagina, foto: Foto): Promise<void> {
  await pagina.rodar('delete window.__desenho');
  await pagina.enviar('Page.navigate', { url: `${BASE}&foto=${foto.nome}` });
  for (let i = 0; i < TENTATIVAS_DA_ABERTURA && !(await pagina.rodar('!!window.__desenho')); i++)
    await sleep(300);
  await sleep(ASSENTAMENTO_EM_MS);
  const dados = await pagina.rodar(lancar(foto));
  if (typeof dados !== 'string') throw new Error(`${foto.nome}: ${JSON.stringify(dados)}`);
  const bytes = Buffer.from(dados.split(',')[1] ?? '', 'base64');
  const arquivos = [`${PASTA_DAS_TELAS_DESENHADAS}/${foto.nome}.webp`];
  if (!foto.desenhoSo) arquivos.push(`${PARA_FORA}/${foto.nome}.webp`);
  for (const arquivo of arquivos) writeFileSync(arquivo, bytes);
  console.log(foto.nome, `${Math.round(statSync(arquivos[0] ?? '').size / 1000)} KB`);
}

async function lancarTudo(): Promise<number> {
  const pagina = await abrirNavegador(BASE);
  const so = process.env.SO?.split(',');
  try {
    await pagina.enviar('Page.enable');
    await pagina.enviar('Emulation.setDeviceMetricsOverride', {
      width: 2560,
      height: 1440,
      deviceScaleFactor: 1,
      mobile: false,
    });
    for (const foto of FOTOS) {
      if (!so || so.some((nome) => foto.nome.startsWith(nome))) await tirar(pagina, foto);
    }
    console.log(`erros no console: ${pagina.erros.length}`, pagina.erros.slice(0, 3));
  } finally {
    pagina.fechar();
  }
  return 0;
}

const servidor = await comecarServidor();

const codigo = noWsl
  ? rodarNoWindows('scripts/fotos/fotos-das-telas.ts', '', ['SO'])
  : await lancarTudo();

servidor?.kill();

process.exit(codigo);
