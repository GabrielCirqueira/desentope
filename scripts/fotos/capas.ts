// Gera as capas da loja a partir de art/design/telas, já com as fotos de `make fotos-ui`.
// Uso: make capas
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';

const PARA_FORA = 'docs/loja/imagens';
const ASSENTAMENTO_EM_MS = 2500;
const COVERS = [
  {
    tela: 'CapaBiblioteca',
    arquivo: 'biblioteca-600x900.png',
    largura: 600,
    altura: 900,
    escala: 1,
  },
  { tela: 'CapaCabecalho', arquivo: 'cabecalho-920x430.png', largura: 920, altura: 430, escala: 1 },
  { tela: 'CapaPequena', arquivo: 'pequena-462x174.png', largura: 462, altura: 174, escala: 1 },
  {
    tela: 'CapaPrincipal',
    arquivo: 'principal-1232x706.png',
    largura: 1232,
    altura: 706,
    escala: 1,
  },
  { tela: 'CapaVertical', arquivo: 'vertical-748x896.png', largura: 748, altura: 896, escala: 1 },
  { tela: 'Compartilhar', arquivo: 'link-1200x630.png', largura: 1200, altura: 630, escala: 1 },
  { tela: 'Heroi', arquivo: 'heroi-3840x1240.png', largura: 1920, altura: 620, escala: 2 },
];

const pagina = await abrirNavegador('about:blank');
try {
  await pagina.enviar('Page.enable');
  for (const { tela, arquivo, largura, altura, escala } of COVERS) {
    await pagina.enviar('Emulation.setDeviceMetricsOverride', {
      width: largura,
      height: altura,
      deviceScaleFactor: escala,
      mobile: false,
    });
    const url = pathToFileURL(resolve(`art/design/telas/${tela}.html`)).href;
    await pagina.enviar('Page.navigate', { url });
    await sleep(ASSENTAMENTO_EM_MS);
    const reply = (await pagina.enviar('Page.captureScreenshot', { format: 'png' })) as {
      data: string;
    };
    writeFileSync(`${PARA_FORA}/${arquivo}`, Buffer.from(reply.data, 'base64'));
    console.log(arquivo);
  }
  console.log(`erros no console: ${pagina.erros.length}`, pagina.erros.slice(0, 3));
} finally {
  pagina.fechar();
}
