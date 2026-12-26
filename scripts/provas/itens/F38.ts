import { setTimeout as sleep } from 'node:timers/promises';
import type { Palco } from '../../comum/palco.ts';

/** Antes do jogo: anota toda fonte de som que começa e que ainda não acabou. */
export const inicio = `(() => {
  const open = new Set();
  const contexts = new Set();
  let total = 0;
  const create = AudioContext.prototype.createBufferSource;
  AudioContext.prototype.createBufferSource = function () {
    const source = create.call(this);
    contexts.add(this);
    const start = source.start;
    source.start = (...args) => { open.add(source); total++; return start.apply(source, args); };
    source.addEventListener('ended', () => open.delete(source));
    return source;
  };
  window.__sons = () => ({
    abertas: open.size,
    emLaco: [...open].filter((s) => s.loop).length,
    criadas: total,
    contexto: [...contexts].map((c) => c.estado).join(),
  });
})();`;

const MINUTOS = 10;
/** Tempo de verdade para os toques soltos acabarem de tocar. */
const ESPERA_MS = 7000;

export default async function prova(p: Palco): Promise<void> {
  const sons = async () =>
    (await p.rodar('window.__sons()')) as {
      abertas: number;
      emLaco: number;
      criadas: number;
      contexto: string;
    };
  for (const [regiao, areas] of [
    ['plaza', 3],
    ['market', 3],
    ['park', 3],
  ] as const) {
    await p.montar({
      regiao,
      areas,
      limpo: 50,
      semente: 1,
      consertos: [0, 1, 2],
      ferramentas: { rake: 3, shovel: 3, hook: 3, hose: 3, axe: 3, sledgehammer: 3 },
    });
    await p.tecla('KeyF');
    console.log(`\n${regiao}: minuto | abertas | em laço | criadas até aqui | contexto`);
    for (let minuto = 1; minuto <= MINUTOS; minuto++) {
      // Um minuto de jogo: vai a um alvo, limpa, segura o E e anda, 12 vezes.
      await p.rodar(`(() => {
        const palco = window.__palco;
        for (let k = 0; k < 12; k++) {
          const s = palco.estado;
          const alvos = s.alvos.filter((t) => t.pecasRestantes > 0);
          const t = alvos[(${minuto} * 31 + k * 7) % Math.max(1, alvos.length)];
          if (t) {
            const x = t.x + 1.2, z = t.z + 1.2;
            Object.assign(s.jogador, { x, z, giro: Math.atan2(x - t.x, z - t.z), inclinacao: -0.7 });
            Object.assign(s.jogadorAnterior, s.jogador);
          }
          palco.tecla('Digit' + (1 + (k % 8)));
          palco.segurar('Mouse0'); palco.passo(120); palco.soltar('Mouse0');
          palco.segurar('KeyW'); palco.segurar('KeyE'); palco.passo(90);
          palco.soltar('KeyE'); palco.soltar('KeyW'); palco.passo(90);
        }
      })()`);
      await p.passo(120);
      await sleep(ESPERA_MS);
      await p.passo(2);
      const agora = await sons();
      console.log(
        `${regiao}: ${minuto} | ${agora.abertas} | ${agora.emLaco} | ${agora.criadas} | ${agora.contexto}`,
      );
    }
  }
  console.log('erros', p.erros.length, p.erros.slice(0, 3));
}
