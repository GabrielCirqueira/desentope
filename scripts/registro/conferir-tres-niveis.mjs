// Confere se todo modelo tem as três versões (Leve, Normal e Ultra) com os mesmos nomes e encaixes.
// Uso: node scripts/registro/conferir-tres-niveis.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const PASTAS = {
  leve: 'public/models-light',
  normal: 'public/models-detail',
  ultra: 'public/models-ultra',
};
const FOLGA = 0.02;

function listar(pasta, base = pasta) {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return listar(caminho, base);
    return nome.endsWith('.glb') ? [relative(base, caminho).replaceAll('\\', '/')] : [];
  });
}

function abrir(caminho) {
  const bytes = readFileSync(caminho);
  return JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
}

const encaixes = (glb) => new Map(glb.nodes.map((no) => [no.name, no.translation ?? [0, 0, 0]]));
const nomes = [...new Set(Object.values(PASTAS).flatMap((pasta) => listar(pasta)))].sort();
const erros = [];

for (const nome of nomes) {
  const versoes = {};
  for (const [nivel, pasta] of Object.entries(PASTAS)) {
    try {
      versoes[nivel] = abrir(join(pasta, nome));
    } catch {
      erros.push(`${nome}: falta no ${nivel}`);
    }
  }
  if (!versoes.normal || !versoes.ultra) continue;
  const normal = encaixes(versoes.normal),
    ultra = encaixes(versoes.ultra);
  for (const [parte, lugar] of normal) {
    const outro = ultra.get(parte);
    if (!outro) erros.push(`${nome}: o ultra não tem a parte "${parte}"`);
    else if (lugar.some((valor, i) => Math.abs(valor - outro[i]) > FOLGA))
      erros.push(`${nome}: "${parte}" mudou de lugar no ultra`);
  }
  const semTextura = versoes.ultra.meshes.some((malha) =>
    malha.primitives.some((p) => !('_DETALHE' in p.attributes)),
  );
  if (semTextura) erros.push(`${nome}: o ultra está sem o atributo _DETALHE`);
}

// De longe, o Ultra tem de cobrir os mesmos modelos que o Normal.
const longe = (pasta) => new Set(listar(pasta));
const longeNormal = longe('public/models-detail-far'),
  longeUltra = longe('public/models-ultra-far');
for (const nome of longeNormal)
  if (!longeUltra.has(nome)) erros.push(`${nome}: falta a versão de longe do ultra`);

console.log(`${nomes.length} modelos conferidos nos 3 níveis.`);
if (erros.length) {
  console.error(erros.join('\n'));
  process.exit(1);
}
console.log('Tudo certo.');
