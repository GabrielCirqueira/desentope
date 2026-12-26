import type { Palco } from '../../comum/palco.ts';

/** As quatro partidas prontas, abertas como a pessoa abre pelo F8, e o próprio menu. */
export default async function prova(p: Palco): Promise<void> {
  for (const [i, nome] of ['comeco', 'praca', 'feira', 'parque'].entries()) {
    await p.abrir(`&partida=${nome}`);
    await p.segundos(3);
    await p.foto(`${i + 1}-${nome}`);
    const resumo = await p.estado(
      "[s.regiao, s.areas.filter((a) => a.done).length + ' áreas', '$' + Math.round(s.dinheiro), s.regioesAbertas.join(' ') || 'só a praça'].join(', ')",
    );
    console.log(`${nome}: ${resumo}`);
  }
  await p.rodar("window.dispatchEvent(new KeyboardEvent('keydown', { code: 'F8' }))");
  await p.foto('5-menu-f8');
}
