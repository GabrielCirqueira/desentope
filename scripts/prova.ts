// `node scripts/prova.ts F05` roda `scripts/provas/F05.ts` no Chrome sem janela e grava as fotos em
// `docs/progresso/provas/F05/`. No WSL, passa o trabalho ao Chrome do Windows, que usa a placa.
import { existsSync } from 'node:fs';
import { abrirPalco, type Palco } from './palco.ts';
import { onWsl, runOnWindows, startServer } from './windows.ts';

const item = process.argv[2] ?? '';

async function runHere(): Promise<number> {
  const script = (await import(`./provas/${item}.ts`)) as {
    default: (palco: Palco) => Promise<void>;
    consulta?: string;
    inicio?: string;
  };
  // `F01b` e outros com letra são ensaios: as fotos ficam fora da prova.
  const pasta = /\d$/.test(item) ? `docs/progresso/provas/${item}` : `art/ensaios/${item}`;
  const palco = await abrirPalco(pasta, script.consulta, script.inicio);
  try {
    await script.default(palco);
  } catch (error) {
    console.error(error);
    return 1;
  } finally {
    palco.fechar();
  }
  for (const error of palco.erros) console.error('erro na página:', error);
  return palco.erros.length === 0 ? 0 : 1;
}

if (!/^F\d+[a-z]?$/.test(item) || !existsSync(`scripts/provas/${item}.ts`)) {
  console.error('Uso: node scripts/prova.ts F05 (com scripts/provas/F05.ts)');
  process.exit(2);
}
const server = await startServer();
const code = onWsl ? runOnWindows('scripts/prova.ts', item) : await runHere();
server?.kill();
process.exit(code);
