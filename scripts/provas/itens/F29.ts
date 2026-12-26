import type { Palco } from '../../comum/palco.ts';

/** Objeto, espera até a foto e quanto se olha para baixo. */
const OBJETOS = [
  ['1-barco-arrastando', 'rowboat', 0.75, -0.25],
  ['2-piscina-murchando', 'kiddie-pool', 0.6, -0.3],
  ['3-caixa-derramando', 'water-tank', 1.1, -0.42],
] as const;

export default async function prova(p: Palco): Promise<void> {
  for (const [nome, modelo, espera, olhar] of OBJETOS) {
    // Parque sem limpar, para os três estarem lá.
    await p.montar({ regiao: 'park', limpo: 0, areas: 0, dinheiro: 0, semente: 1 });
    const achou = await p.rodar(`(() => {
      const s = window.__palco.estado;
      const t = s.targets.find((x) => x.model === '${modelo}' && x.piecesLeft > 0);
      if (!t) return false;
      for (const o of s.targets) {
        if (o !== t && Math.hypot(o.x - t.x, o.z - t.z) < 5 && o.kind !== 'loose') o.piecesLeft = 0;
      }
      t.rotationY = 0;
      Object.assign(s.player, { x: t.x, z: t.z + 5, yaw: 0, pitch: ${olhar} });
      Object.assign(s.previousPlayer, s.player);
      window.__alvo = t.index;
      return true;
    })()`);
    if (!achou) {
      console.log('sem', modelo);
      continue;
    }
    await p.segundos(1);
    await p.rodar(`(async () => {
      const { applyBigDamage } = await import('#regras/objetos-grandes/objetos-grandes');
      const s = window.__palco.estado;
      const events = [];
      applyBigDamage(s, window.__alvo, { strength: 1e9, capacity: 999, reachMeters: 2, direct: true }, events);
      for (const e of events) window.__palco.view.react(e, s);
    })()`);
    await p.rodar(
      `(() => { for (let i = 0; i < ${Math.round(espera * 60)}; i++) window.__palco.passo(1); })()`,
    );
    await p.foto(nome);
  }
  // A praça vista do alto do ponto de partida, sem sujeira.
  await p.montar({ limpo: 0, areas: 0, semente: 1 });
  await p.rodar(
    `(() => { const s = window.__palco.estado; Object.assign(s.player, { pitch: -0.18 }); Object.assign(s.previousPlayer, s.player); })()`,
  );
  await p.segundos(2);
  await p.foto('4-praca');
  console.log('erros', p.erros.length);
}
