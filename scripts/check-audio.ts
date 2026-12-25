// Confere os sons de public/audio: se existem, se começam sem silêncio, se são curtos
// e se o total cabe no limite.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { TRACKS } from '../src/config/music.ts';
import { SOUNDS } from '../src/config/sounds.ts';

// Subiu de 25 para 27 MB com os sons dos lotes 9 e 10 (tópico 198); nenhum som antigo foi apagado.
const MAX_TOTAL_BYTES = 27 * 1024 * 1024;
const MAX_EFFECT_SECONDS = 2.5;
const MAX_LEAD_SECONDS = 0.05;
const HEADER_BYTES = 44;
/** O redemoinho do ralo dura o que dura a água: passa do limite de propósito. */
const LONG = ['drainWhirl'];

function inspect(file: string): { seconds: number; leadSeconds: number } {
  const data = readFileSync(file);
  const channels = data.readUInt16LE(22);
  const rate = data.readUInt32LE(24);
  const samples = (data.length - HEADER_BYTES) / 2;
  let lead = 0;
  while (lead < samples && Math.abs(data.readInt16LE(HEADER_BYTES + lead * 2)) < 200) lead++;
  return { seconds: samples / channels / rate, leadSeconds: lead / channels / rate };
}

const problems: string[] = [];
const seen = new Set<string>();
let total = 0;
for (const [name, sound] of Object.entries(SOUNDS)) {
  for (const path of sound.files) {
    const file = `public/${path}`;
    if (!existsSync(file)) {
      problems.push(`${name}: falta ${file}`);
      continue;
    }
    if (seen.has(file)) continue;
    seen.add(file);
    total += statSync(file).size;
    // Contínuos repetem e o ambiente é de fundo: podem ser longos e começar baixo.
    if (file.endsWith('.ogg') || file.includes('_loop') || sound.priority === 0) continue;
    if (LONG.includes(name)) continue;
    const { seconds, leadSeconds } = inspect(file);
    if (seconds > MAX_EFFECT_SECONDS) problems.push(`${file}: ${seconds.toFixed(2)} s é longo`);
    if (leadSeconds > MAX_LEAD_SECONDS) problems.push(`${file}: começa com silêncio`);
  }
}
for (const { file } of Object.values(TRACKS)) {
  if (existsSync(`public/${file}`)) total += statSync(`public/${file}`).size;
  else problems.push(`música: falta public/${file}`);
}
if (total > MAX_TOTAL_BYTES) problems.push(`total de ${total} bytes passa do limite`);
console.log(`Sons: ${(total / 1024 / 1024).toFixed(1)} MB de ${MAX_TOTAL_BYTES / 1024 / 1024} MB`);
for (const problem of problems) console.log(problem);
process.exit(problems.length ? 1 : 0);
