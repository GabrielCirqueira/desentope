// Mostra, nível por nível, o que a barraca diz e o que sai de verdade, em peças por segundo.
// Quem reprova a diferença é testes/regras/loja. Uso: npx vite-node scripts/medir/rendimento.ts
import { medirPecas, POR_PECA } from '../../testes/apoio/medir-ferramenta.ts';

const NIVEIS = Array.from({ length: 20 }, (_, i) => i + 1);

for (const [ferramenta, areas, forca] of POR_PECA) {
  console.log(`\n${ferramenta}, área ${areas + 1}, Força ${forca + 1}`);
  console.log('| Nível | Loja | Medido | A mais que o anterior |\n|---|---|---|---|');
  let antes = 0;
  for (const nivel of NIVEIS) {
    const { mostrado, medido } = medirPecas(ferramenta, nivel, areas, forca);
    const mais = antes ? `${Math.round((medido / antes - 1) * 100)}%` : '—';
    console.log(`| ${nivel} | ${mostrado.toFixed(1)} | ${medido.toFixed(1)} | ${mais} |`);
    antes = medido;
  }
}
