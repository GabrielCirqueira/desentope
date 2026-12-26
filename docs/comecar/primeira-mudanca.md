# Sua primeira mudança
Mudar o preço do rastelo, ver no jogo e enviar. Leva uns dez minutos e passa por tudo que uma mudança maior usa.

## 1. Crie um ramo
```bash
git switch -c rastelo-mais-barato
```

## 2. Mude o número
Todo número do jogo mora em `src/configuracao/`. Abra `src/configuracao/ferramentas/comum/ferramentas.ts` e procure `CUSTO_DAS_FERRAMENTAS_DE_GARI`:

```ts
rake: { custoDaBase: 60, crescimentoDoCusto: 1.9 },
```

Troque `60` por `40` e salve. O código `rake` está em inglês porque também está no arquivo salvo de quem joga. O porquê está em `docs/arquitetura/codigos-em-ingles.md`.

## 3. Veja no jogo
```bash
make dev-navegador
```

Abra com `?dinheiro=50` no fim do endereço, vá até a barraca e aperte E. O rastelo custa $40, e dá para comprar.

## 4. Confira
```bash
make check
make balance
```

O primeiro confere a escrita e os tipos. O segundo faz um robô jogar tudo e reprova se a partida ficar curta ou longa demais.

## 5. Atualize o documento
O preço aparece em algum documento? Procure:

```bash
grep -rn "rastelo" docs/funcionalidades
```

## 6. Envie
```bash
git add -p
git commit -m "balance: rastelo mais barato"
git push -u origin rastelo-mais-barato
```

O começo da mensagem diz o tipo da mudança: `feat` para algo novo, `fix` para conserto, `balance` para número, `docs` para documento, `refactor` para arrumação.

## Desistiu?
```bash
git switch main
git branch -D rastelo-mais-barato
```

## E agora
Para criar algo novo, escolha um guia em `docs/guias/`. Para entender o caminho inteiro de um clique, leia `docs/arquitetura/visao-geral.md`.
