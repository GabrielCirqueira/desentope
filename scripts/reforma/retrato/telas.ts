// O retrato das telas: fotografa as cenas de `cenas.ts` e compara ponto a ponto com as guardadas.
//   npm run retrato:telas                       compara todas
//   npm run retrato:telas -- moradores,mao-pa   só estas
//   npm run retrato:telas -- --gravar           guarda (uma vez só, antes da reforma)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { comecarServidor, noWsl, rodarNoWindows } from '../../comum/chrome-do-windows.ts';
import { abrirPalco, type Palco } from '../../comum/palco.ts';
import { PORTA_DO_CHROME } from '../../comum/porta.ts';

const ESTE = 'scripts/reforma/retrato/telas.ts';
const MODULO_DAS_CENAS = '/scripts/reforma/retrato/cenas.ts';
const GUARDADAS = 'docs/reforma/retrato/telas';
/** Fora do Git: as fotos de agora que saíram diferentes. */
const DIFERENTES = 'art/ensaios/retrato';
/** Várias janelas ao mesmo tempo, para a rodada inteira caber em pouco mais de um minuto. */
const NAVEGADORES = 3;
const PRIMEIRA_PORTA = PORTA_DO_CHROME;
const MAXIMO_DIFERENTE = 0.002;
/** De 0 a 255: abaixo disto é a compressão da foto, e não o jogo. */
const FOLGA_DE_COR = 12;
const QUALIDADE = 90;
const ASSENTAR_MS = 250;
/** A primeira vez que uma vista aparece, a placa ainda está recebendo os desenhos dela. */
const AQUECER_MS = 400;

/** Sem isto o Chrome escolhe na hora entre dois jeitos de suavizar a letra. */
const LETRA_IGUAL = ['--disable-lcd-text'];

/**
 * Sem transição nem animação do navegador, que andam pelo relógio de verdade, e sem as conquistas
 * que a cena anterior deixou guardadas.
 */
const PREPARAR = `localStorage.clear();
addEventListener('DOMContentLoaded', () => {
  document.head.append(Object.assign(document.createElement('style'), {
    textContent: '*, *::before, *::after { transition: none !important; animation-duration: 0s !important; animation-delay: 0s !important; caret-color: transparent !important; }' }));
});`;

/** Na página: a parte dos pontos que mudou, de 0 a 1. */
const COMPARAR = `async (antes, agora) => {
  const ler = async (dados) => {
    const foto = new Image();
    foto.src = 'data:image/webp;base64,' + dados;
    await foto.decode();
    const tela = new OffscreenCanvas(foto.width, foto.height).getContext('2d', { willReadFrequently: true });
    tela.drawImage(foto, 0, 0);
    return tela.getImageData(0, 0, foto.width, foto.height).data;
  };
  const [a, b] = await Promise.all([ler(antes), ler(agora)]);
  if (a.length !== b.length) return 1;
  let mudaram = 0;
  for (let i = 0; i < a.length; i += 4) {
    const maior = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
    if (maior > ${FOLGA_DE_COR}) mudaram++;
  }
  return mudaram / (a.length / 4);
}`;

/** Uma página nova por cena: nada da anterior sobra na tela. */
async function fotografar(palco: Palco, nome: string): Promise<string> {
  await palco.abrir();
  const cena = `(await import('${MODULO_DAS_CENAS}')).montarCena('${nome}')`;
  await palco.rodar(`(async () => { await ${cena}; })()`);
  await sleep(AQUECER_MS);
  await palco.rodar(`window.__palco.passo(0)`);
  await sleep(ASSENTAR_MS);
  return palco.capturar('webp', QUALIDADE);
}

const comparar = async (palco: Palco, antes: string, agora: string): Promise<number> =>
  Number(await palco.rodar(`(${COMPARAR})('${antes}', '${agora}')`));

const porCento = (parte: number): string => `${(parte * 100).toFixed(3)}%`;

/** Fotografa duas vezes, e só guarda se as duas forem iguais. */
async function gravar(palco: Palco, nome: string): Promise<boolean> {
  const [uma, outra] = [await fotografar(palco, nome), await fotografar(palco, nome)];
  const variou = await comparar(palco, uma, outra);
  const firme = variou <= MAXIMO_DIFERENTE;
  console.log(`${firme ? 'ok ' : 'VARIA'} ${nome} ${porCento(variou)}`);
  const pasta = firme ? GUARDADAS : DIFERENTES;
  writeFileSync(`${pasta}/${nome}.webp`, Buffer.from(outra, 'base64'));
  if (!firme) writeFileSync(`${pasta}/${nome}-antes.webp`, Buffer.from(uma, 'base64'));
  return firme;
}

async function conferir(palco: Palco, nome: string): Promise<boolean> {
  const antes = readFileSync(`${GUARDADAS}/${nome}.webp`).toString('base64');
  const agora = await fotografar(palco, nome);
  const mudou = await comparar(palco, antes, agora);
  if (mudou <= MAXIMO_DIFERENTE) return true;
  writeFileSync(`${DIFERENTES}/${nome}.webp`, Buffer.from(agora, 'base64'));
  console.log(`DIFERENTE ${nome}: ${porCento(mudou)} dos pontos; veja ${DIFERENTES}/${nome}.webp`);
  return false;
}

/** O que foi pedido por nome, ou todas. */
async function escolher(palco: Palco, pedido: string, gravando: boolean): Promise<string[]> {
  if (pedido && !gravando) return pedido.split(',');
  await palco.abrir();
  const codigo = `(async () => (await import('${MODULO_DAS_CENAS}')).NOMES)()`;
  const todas = (await palco.rodar(codigo)) as string[];
  // Quem já foi guardada não se guarda de novo.
  return gravando ? todas.filter((nome) => !existsSync(`${GUARDADAS}/${nome}.webp`)) : todas;
}

async function aqui(pedido: string): Promise<number> {
  const comeco = performance.now();
  for (const pasta of [GUARDADAS, DIFERENTES]) mkdirSync(pasta, { recursive: true });
  const palcos = await Promise.all(
    Array.from({ length: NAVEGADORES }, (_, i) =>
      abrirPalco(DIFERENTES, '', PREPARAR, { marcas: LETRA_IGUAL, port: PRIMEIRA_PORTA + i }),
    ),
  );
  const [primeiro] = palcos;
  if (!primeiro) return 1;
  let ruins = 0;
  try {
    const gravando = pedido === '--gravar';
    const fila = await escolher(primeiro, pedido, gravando);
    const total = fila.length;
    const fazer = gravando ? gravar : conferir;
    const atender = async (palco: Palco): Promise<void> => {
      for (let nome = fila.shift(); nome; nome = fila.shift())
        if (!(await fazer(palco, nome))) ruins++;
    };
    await Promise.all(palcos.map(atender));
    const segundos = Math.round((performance.now() - comeco) / 1000);
    console.log(`Retrato das telas: ${total} cenas, ${ruins} com problema, ${segundos} s.`);
  } finally {
    for (const palco of palcos) palco.fechar();
  }
  const erros = palcos.flatMap((palco) => palco.erros);
  for (const erro of erros) console.error('erro na página:', erro);
  return ruins + erros.length > 0 ? 1 : 0;
}

const pedido = process.argv[2] ?? '';
const servidor = await comecarServidor();
const codigo = noWsl ? rodarNoWindows(ESTE, pedido, ['DESLOCAR_PORTAS']) : await aqui(pedido);
servidor?.kill();
process.exit(codigo);
