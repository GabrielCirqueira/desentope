# Defeitos achados durante a reforma

Não foram corrigidos aqui: a reforma não muda o jogo.

- **`npx vite-node scripts/conferir/regras-de-regiao.ts` termina com 1 falha:** "areas, targets, sludge e revival voltam idênticos". A mesma falha, com a mesma saída, aparece na marca `antes-da-reforma-do-codigo`. Achado no R07.
- **`public/layouts/plaza-base.json` não é lido pelo jogo.** O mapa usado é o de `src/configuracao/regioes/mapas/`. Só um protótipo antigo de `art/` lê a cópia. Ela não vai no pacote final. Achado no R49.
- **O pedido do piano da feira** não aparece em 2 de cada 10 partidas, porque nelas não há piano. Já era assim antes.
