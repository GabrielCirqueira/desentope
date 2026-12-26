# Criar uma loja ou um conserto
Os dois são uma linha numa tabela. O trabalho está no modelo e no lugar.

## Um conserto
Exemplo: uma **lixeira** quebrada na praça.

1. **Modelos.** Precisa de dois, o quebrado e o inteiro, do mesmo tamanho: `trash-bin-broken` e `trash-bin`. Cadastre em `src/configuracao/cena/pastas/enfeites.ts`.
2. **A linha.** No **fim** de `CONSERTOS`, em `src/configuracao/reabertura/consertos.ts`:

```ts
{
  quebrado: 'trash-bin-broken',
  inteiro: 'trash-bin',
  chaveDoNome: 'repair.trashBin',
  x: 6,
  z: 14,
  rotationY: 0,
  precoEmDinheiro: 90,
},
```

3. **O nome**, em `src/textos/pt-BR/consertos-e-lojas.ts`: `'repair.trashBin': 'lixeira'`.
4. **A área.** Cada conserto pertence à área de mesma posição na tabela, e a praça tem 8. Um nono não tem área: veja em `src/regras/reabertura/consertos.ts` como ela é usada antes de acrescentar. O jeito mais simples é trocar um dos oito.

## Uma loja
Exemplo: uma **papelaria**.

1. **Modelo** da fachada aberta, `shop-stationery`, com os mesmos encaixes das outras. Cadastre em `src/configuracao/cena/pastas/kit.ts`.
2. **A linha** em `LOJAS`, em `src/configuracao/reabertura/lojas.ts`: modelo, nome, vantagem, posição e preço. Como nos consertos, cada loja é liberada pela área de mesma posição.
3. **O nome**, em `src/textos/pt-BR/consertos-e-lojas.ts`: `shop.stationery`.
4. **A vantagem.** Use uma das prontas ou crie outra:
   - o nome em `IdDaVantagem` e o número em `VANTAGENS`, no mesmo arquivo da loja;
   - a conta em `src/regras/reabertura/vantagens-das-lojas.ts`;
   - a frase `perk.` em `src/textos/pt-BR/consertos-e-lojas.ts`.

## Uma barraca da feira
Não precisa de linha com posição: o lugar vem do mapa. O que cada lugar vazio vira está em `src/configuracao/regioes/o-que-fazer-nos-lugares-vazios.ts`.

## O arquivo salvo
Consertos e lojas são guardados pela **posição na lista**. Nunca reordene nem apague do meio: a partida de alguém ficaria com outra loja aberta. Confira o tamanho aceito em `src/plataforma/partida-salva/conferir.ts`.

## Conferir
1. `make check` e `make balance`: preço novo muda o ritmo.
2. `npx vite-node scripts/conferir/salvar-no-meio.ts`.
3. No jogo, com `?areas=8&dinheiro=999999`, conserte e abra. Olhe se nada fica dentro da parede, e se dá para andar em volta.
