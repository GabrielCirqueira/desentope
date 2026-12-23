// Confere os sons de public/audio: se existem, se começam sem silêncio, se são curtos
// e se o total cabe no limite.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { SOUNDS } from '../src/config/sounds.ts';

const MAX_TOTAL_BYTES = 25 * 1024 * 1024;
const MAX_EFFECT_SECONDS = 2.5;
const MAX_LEAD_SECONDS = 0.05;
/** Sons contínuos repetem: podem ser longos e começar baixo. */
const LOOPS = ['music', 'ambience', 'hose', 'suction', 'waterStill', 'waterDraining', 'waterWhirl'];
const HEADER_BYTES = 44;

function inspect(file: string): { seconds: number; leadSeconds: number } {
  const data = readFileSync(file);
  const rate = data.readUInt32LE(24);
  const samples = (data.length - HEADER_BYTES) / 2;
  let lead = 0;
  while (lead < samples && Math.abs(data.readInt16LE(HEADER_BYTES + lead * 2)) < 200) lead++;
  return { seconds: samples / rate, leadSeconds: lead / rate };
}

const problems: string[] = [];
let total = 0;
for (const [name, sound] of Object.entries(SOUNDS)) {
  for (const path of sound.files) {
    const file = `public/${path}`;
    if (!existsSync(file)) {
      problems.push(`${name}: falta ${file}`);
      continue;
    }
    total += statSync(file).size;
    const { seconds, leadSeconds } = inspect(file);
    if (LOOPS.includes(name)) continue;
    if (seconds > MAX_EFFECT_SECONDS) problems.push(`${file}: ${seconds.toFixed(2)} s é longo`);
    if (leadSeconds > MAX_LEAD_SECONDS) problems.push(`${file}: começa com silêncio`);
  }
}
if (total > MAX_TOTAL_BYTES) problems.push(`total de ${total} bytes passa do limite`);
console.log(`Sons: ${(total / 1024 / 1024).toFixed(1)} MB de ${MAX_TOTAL_BYTES / 1024 / 1024} MB`);
for (const problem of problems) console.log(problem);
process.exit(problems.length ? 1 : 0);
