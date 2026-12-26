// Gera as capas da loja a partir de art/design/telas, já com as fotos de `make fotos-ui`.
// Uso: make capas
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';

const OUT = 'docs/loja/imagens';
const SETTLE_MS = 2500;
const COVERS = [
  { screen: 'CapaBiblioteca', file: 'biblioteca-600x900.png', width: 600, height: 900, scale: 1 },
  { screen: 'CapaCabecalho', file: 'cabecalho-920x430.png', width: 920, height: 430, scale: 1 },
  { screen: 'CapaPequena', file: 'pequena-462x174.png', width: 462, height: 174, scale: 1 },
  { screen: 'CapaPrincipal', file: 'principal-1232x706.png', width: 1232, height: 706, scale: 1 },
  { screen: 'CapaVertical', file: 'vertical-748x896.png', width: 748, height: 896, scale: 1 },
  { screen: 'Compartilhar', file: 'link-1200x630.png', width: 1200, height: 630, scale: 1 },
  { screen: 'Heroi', file: 'heroi-3840x1240.png', width: 1920, height: 620, scale: 2 },
];

const page = await openBrowser('about:blank');
try {
  await page.send('Page.enable');
  for (const { screen, file, width, height, scale } of COVERS) {
    await page.send('Emulation.setDeviceMetricsOverride', {
      ...{ width, height },
      deviceScaleFactor: scale,
      mobile: false,
    });
    const url = pathToFileURL(resolve(`art/design/telas/${screen}.html`)).href;
    await page.send('Page.navigate', { url });
    await sleep(SETTLE_MS);
    const reply = (await page.send('Page.captureScreenshot', { format: 'png' })) as {
      data: string;
    };
    writeFileSync(`${OUT}/${file}`, Buffer.from(reply.data, 'base64'));
    console.log(file);
  }
  console.log(`erros no console: ${page.errors.length}`, page.errors.slice(0, 3));
} finally {
  page.close();
}
