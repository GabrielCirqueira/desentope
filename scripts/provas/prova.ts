// `node scripts/provas/prova.ts F05` roda `scripts/provas/itens/F05.ts` no Chrome sem janela e grava as fotos em
// `docs/historico/progresso/provas/F05/`. No WSL, passa o trabalho ao Chrome do Windows, que usa a placa.
import { existsSync } from 'node:fs';
import { comecarServidor, noWsl, rodarNoWindows } from '../comum/chrome-do-windows.ts';
import { abrirPalco, type Palco } from '../comum/palco.ts';

const item = process.argv[2] ?? '';

async function rodarAqui(): Promise<number> {
  const script = (await import(`./itens/${item}.ts`)) as {
    default: (palco: Palco) => Promise<void>;
    consulta?: string;
    inicio?: string;
  };
  // `F01b` e outros com letra são ensaios: as fotos ficam fora da prova.
  const pasta = /\d$/.test(item)
    ? `docs/historico/progresso/provas/${item}`
    : `art/ensaios/${item}`;
  const palco = await abrirPalco(pasta, script.consulta, script.inicio);
  try {
    await script.default(palco);
  } catch (erro) {
    console.error(erro);
    return 1;
  } finally {
    palco.fechar();
  }
  for (const erro of palco.erros) console.error('erro na página:', erro);
  return palco.erros.length === 0 ? 0 : 1;
}

if (!/^F\d+[a-z]?$/.test(item) || !existsSync(`scripts/provas/itens/${item}.ts`)) {
  console.error('Uso: node scripts/provas/prova.ts F05 (com scripts/provas/itens/F05.ts)');
  process.exit(2);
}
const servidor = await comecarServidor();
const codigo = noWsl
  ? rodarNoWindows('scripts/provas/prova.ts', item, ['DESLOCAR_PORTAS'])
  : await rodarAqui();
servidor?.kill();
process.exit(codigo);
