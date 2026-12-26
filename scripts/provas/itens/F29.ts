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
      const t = s.alvos.find((x) => x.model === '${modelo}' && x.pecasRestantes > 0);
      if (!t) return false;
      for (const o of s.alvos) {
        if (o !== t && Math.hypot(o.x - t.x, o.z - t.z) < 5 && o.tipo !== 'loose') o.pecasRestantes = 0;
      }
      t.rotationY = 0;
      Object.assign(s.jogador, { x: t.x, z: t.z + 5, giro: 0, inclinacao: ${olhar} });
      Object.assign(s.jogadorAnterior, s.jogador);
      window.__alvo = t.indice;
      return true;
    })()`);
    if (!achou) {
      console.log('sem', modelo);
      continue;
    }
    await p.segundos(1);
    await p.rodar(`(async () => {
      const { aplicarDanoDoGrande } = await import('#regras/objetos-grandes/objetos-grandes');
      const s = window.__palco.estado;
      const events = [];
      aplicarDanoDoGrande(s, window.__alvo, { strength: 1e9, capacidade: 999, alcanceEmMetros: 2, direto: true }, events);
      for (const e of events) window.__palco.desenho.reagir(e, s);
    })()`);
    await p.rodar(
      `(() => { for (let i = 0; i < ${Math.round(espera * 60)}; i++) window.__palco.passo(1); })()`,
    );
    await p.foto(nome);
  }
  // A praça vista do alto do ponto de partida, sem sujeira.
  await p.montar({ limpo: 0, areas: 0, semente: 1 });
  await p.rodar(
    `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { inclinacao: -0.18 }); Object.assign(s.jogadorAnterior, s.jogador); })()`,
  );
  await p.segundos(2);
  await p.foto('4-praca');
  console.log('erros', p.erros.length);
}
