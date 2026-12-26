// Prova de que pasta cada nível de imagem carrega cada modelo que o jogo usa. Falha se um nível pedir
// modelo de outro conjunto, se faltar o arquivo ou se a pasta `models`, que saiu de uso, for pedida.
// Uso: npm run pastas:check
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';
import type { NivelDaQualidade } from '#configuracao/qualidade/niveis';

const PUBLIC = join(import.meta.dirname, '..', '..', 'public');
/** Quantos modelos o jogo usa: mudou, confira se foi de propósito. */
const EM_USO = 226;
/** Escrito aqui de novo, de propósito: é o que os ajustes do jogo têm de dizer. */
const PAR_CERTO: Record<NivelDaQualidade, readonly [perto: string, longe: string]> = {
  light: ['models-light', 'models-light'],
  normal: ['models-detail', 'models-detail-far'],
  ultra: ['models-ultra', 'models-ultra-far'],
};
const existe = (arquivo: string): boolean => existsSync(join(PUBLIC, arquivo));

/** O jogo importa os mapas em JSON, que só o montador sabe ler. */
async function lerDoJogo() {
  const servidor = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const usados = (await servidor.ssrLoadModule(
      '/src/aplicacao/abertura/modelos-usados.ts',
    )) as typeof import('#aplicacao/abertura/modelos-usados');
    const { AJUSTES_DA_QUALIDADE } = (await servidor.ssrLoadModule(
      '/src/configuracao/qualidade/niveis.ts',
    )) as typeof import('#configuracao/qualidade/niveis');
    const { pastaDoModelo } = (await servidor.ssrLoadModule(
      '/src/configuracao/qualidade/pastas-dos-modelos.ts',
    )) as typeof import('#configuracao/qualidade/pastas-dos-modelos');
    return { arquivos: usados.arquivosUsados(), ajustes: AJUSTES_DA_QUALIDADE, pastaDoModelo };
  } finally {
    await servidor.close();
  }
}

const { arquivos, ajustes, pastaDoModelo } = await lerDoJogo();
const modelos = arquivos.filter((arquivo) => arquivo.endsWith('.glb'));
const caminhos = new Set(modelos.map((arquivo) => arquivo.slice(arquivo.indexOf('/') + 1)));
const problemas: string[] = [];

if (caminhos.size !== EM_USO)
  problemas.push(`o jogo usa ${caminhos.size} modelos, esperados ${EM_USO}`);
const permitidas = new Set(Object.values(PAR_CERTO).flat());
for (const arquivo of modelos) {
  if (!permitidas.has(arquivo.slice(0, arquivo.indexOf('/'))))
    problemas.push(`${arquivo}: pasta fora de uso`);
  if (!existe(arquivo)) problemas.push(`${arquivo}: não existe`);
}
for (const [nivel, [perto, longe]] of Object.entries(PAR_CERTO)) {
  const ajuste = ajustes[nivel as NivelDaQualidade];
  let semLonge = 0;
  for (const caminho of caminhos) {
    const temLonge = existe(`${longe}/${caminho}`);
    if (!temLonge) semLonge += 1;
    const pedidos = [
      [pastaDoModelo(ajuste.direcaoDosModelos, caminho), perto],
      [pastaDoModelo(ajuste.direcaoDeLonge, caminho), temLonge ? longe : perto],
    ] as const;
    for (const [pasta, certa] of pedidos)
      if (pasta !== certa) problemas.push(`${nivel}: ${pasta}/${caminho} devia vir de ${certa}`);
  }
  const resumo = perto === longe ? `tudo de ${perto}` : `${perto}, e de longe ${longe}`;
  const sobra = semLonge > 0 ? ` (${semLonge} sem versão de longe usam a de perto)` : '';
  console.log(`${nivel}: ${caminhos.size} modelos, ${resumo}${sobra}.`);
}

if (problemas.length > 0) {
  console.error(`Problemas (${problemas.length}):\n  - ${problemas.slice(0, 20).join('\n  - ')}`);
  process.exitCode = 1;
} else {
  console.log('Cada nível carrega da pasta certa.');
}
