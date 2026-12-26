// Confere de que pasta cada nível de imagem carrega os modelos. Falha se o Normal, o Alto ou o Ultra
// pedir um modelo antigo que tenha versão detalhada, se o Leve pedir um detalhado ou se faltar o arquivo.
// Uso: npm run pastas:check
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { MODELOS } from '#configuracao/cena/modelos';
import { AJUSTES_DA_QUALIDADE, NIVEIS_DA_QUALIDADE } from '#configuracao/qualidade/niveis';
import { type DirecaoDosModelos, pastaDoModelo } from '#configuracao/qualidade/pastas-dos-modelos';

const PUBLIC = join(import.meta.dirname, '..', '..', 'public');
const existe = (pasta: DirecaoDosModelos, caminho: string): boolean =>
  existsSync(join(PUBLIC, pasta, caminho));

const problemas: string[] = [];

/** De onde este modelo devia vir, pelo que existe no disco. */
function pastaCerta(antigo: boolean, perto: boolean, caminho: string): DirecaoDosModelos {
  if (antigo) return perto ? 'models' : 'models-light';
  if (!perto && existe('models-detail-far', caminho)) return 'models-detail-far';
  if (existe('models-detail', caminho)) return 'models-detail';
  return perto ? 'models' : 'models-light';
}

for (const nivel of NIVEIS_DA_QUALIDADE) {
  const { direcaoDosModelos, direcaoDeLonge, desenhoDoNormalEmMetros } =
    AJUSTES_DA_QUALIDADE[nivel];
  const antigo = nivel === 'light';
  for (const [pedida, perto] of [
    [direcaoDosModelos, true],
    [direcaoDeLonge, false],
  ] as const) {
    for (const { caminho } of MODELOS) {
      const pasta = pastaDoModelo(pedida, caminho);
      const certa = pastaCerta(antigo, perto, caminho);
      if (pasta !== certa) problemas.push(`${nivel}: ${pasta}/${caminho} devia vir de ${certa}`);
      if (!existe(pasta, caminho)) problemas.push(`${nivel}: não existe ${pasta}/${caminho}`);
    }
  }
  console.log(
    `${nivel}: ${direcaoDosModelos} até ${desenhoDoNormalEmMetros} m, depois ${direcaoDeLonge}`,
  );
}

if (problemas.length > 0) {
  console.error(`Problemas (${problemas.length}):\n  - ${problemas.slice(0, 20).join('\n  - ')}`);
  process.exitCode = 1;
} else {
  console.log('Cada nível carrega da pasta certa.');
}
