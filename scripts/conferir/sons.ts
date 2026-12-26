// Confere os sons de public/audio: se existem, se começam sem silêncio, se são curtos
// e se o total cabe no limite.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { FAIXAS } from '#configuracao/som/musicas';
import { SONS } from '#configuracao/som/sons';

// 28 MB por decisão do dono; nenhum som antigo foi apagado.
const BYTES_DO_TOTAL_MAXIMO = 28 * 1024 * 1024;
const EFEITO_MAXIMO_EM_SEGUNDOS = 2.5;
const ANTECIPACAO_MAXIMA_EM_SEGUNDOS = 0.05;
const BYTES_DO_CABECALHO = 44;
/** O redemoinho do ralo dura o que dura a água: passa do limite de propósito. */
const COMPRIDO = ['drainWhirl'];

function inspect(arquivo: string): { segundos: number; antecipacaoEmSegundos: number } {
  const dados = readFileSync(arquivo);
  const channels = dados.readUInt16LE(22);
  const taxa = dados.readUInt32LE(24);
  const amostras = (dados.length - BYTES_DO_CABECALHO) / 2;
  let silencioDoComeco = 0;
  while (
    silencioDoComeco < amostras &&
    Math.abs(dados.readInt16LE(BYTES_DO_CABECALHO + silencioDoComeco * 2)) < 200
  )
    silencioDoComeco++;
  return {
    segundos: amostras / channels / taxa,
    antecipacaoEmSegundos: silencioDoComeco / channels / taxa,
  };
}

const problems: string[] = [];
const visto = new Set<string>();
let total = 0;
for (const [nome, som] of Object.entries(SONS)) {
  for (const caminho of som.arquivos) {
    const arquivo = `public/${caminho}`;
    if (!existsSync(arquivo)) {
      problems.push(`${nome}: falta ${arquivo}`);
      continue;
    }
    if (visto.has(arquivo)) continue;
    visto.add(arquivo);
    total += statSync(arquivo).size;
    // Contínuos repetem e o ambiente é de fundo: podem ser longos e começar baixo.
    if (arquivo.endsWith('.ogg') || arquivo.includes('_loop') || som.prioridade === 0) continue;
    if (COMPRIDO.includes(nome)) continue;
    const { segundos, antecipacaoEmSegundos } = inspect(arquivo);
    if (segundos > EFEITO_MAXIMO_EM_SEGUNDOS)
      problems.push(`${arquivo}: ${segundos.toFixed(2)} s é longo`);
    if (antecipacaoEmSegundos > ANTECIPACAO_MAXIMA_EM_SEGUNDOS)
      problems.push(`${arquivo}: começa com silêncio`);
  }
}
for (const { arquivo } of Object.values(FAIXAS)) {
  if (existsSync(`public/${arquivo}`)) total += statSync(`public/${arquivo}`).size;
  else problems.push(`música: falta public/${arquivo}`);
}
if (total > BYTES_DO_TOTAL_MAXIMO) problems.push(`total de ${total} bytes passa do limite`);
console.log(
  `Sons: ${(total / 1024 / 1024).toFixed(1)} MB de ${BYTES_DO_TOTAL_MAXIMO / 1024 / 1024} MB`,
);
for (const problem of problems) console.log(problem);
process.exit(problems.length ? 1 : 0);
