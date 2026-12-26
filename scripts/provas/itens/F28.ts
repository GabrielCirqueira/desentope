import type { Palco } from '../../comum/palco.ts';

const OBJETOS = [
  ['1-piano', 'piano', 0.45, -0.02],
  ['2-maquina', 'vending-machine', 1.5, -0.32],
  ['3-sinuca', 'pool-table', 0.35, -0.3],
  ['4-arquivo', 'filing-cabinet', 0.6, -0.15],
  ['5-betoneira', 'concrete-mixer', 0.3, -0.22],
  ['6-fliperama', 'arcade', 0.25, -0.15],
] as const;

export default async function prova(p: Palco): Promise<void> {
  for (const [nome, modelo, espera, olhar] of OBJETOS) {
    // Semente 3 tem o piano na feira.
    await p.montar({
      regiao: 'market',
      limpo: 0,
      areas: 0,
      dinheiro: 0,
      semente: modelo === 'arcade' ? 1 : 3,
    });
    // Diante do objeto, a 4 m, olhando um pouco para baixo; o resto da volta sai da frente.
    const achou = await p.rodar(`(() => {
      const s = window.__palco.estado;
      const t = s.alvos.find((x) => x.model === '${modelo}' && x.pecasRestantes > 0);
      if (!t) return false;
      for (const o of s.alvos) {
        if (o !== t && o.tipo !== 'loose' && Math.hypot(o.x - t.x, o.z - t.z) < 4.5) o.pecasRestantes = 0;
        if (o.tipo === 'loose' && Math.hypot(o.x - t.x, o.z - t.z) < 2.5) o.pecasRestantes = 0;
      }
      t.rotationY = 0;
      if (t.model === 'pool-table') Object.assign(t, { x: 3, z: 3 });
      Object.assign(s.jogador, { x: t.x, z: t.z + 4, giro: 0, inclinacao: ${olhar} });
      Object.assign(s.jogadorAnterior, s.jogador);
      window.__alvo = t.indice;
      return true;
    })()`);
    if (!achou) {
      console.log('sem', modelo);
      continue;
    }
    await p.segundos(1);
    // Um golpe que já o solta, pelo mesmo caminho do jogo.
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
  console.log('erros', p.erros.length);
}
