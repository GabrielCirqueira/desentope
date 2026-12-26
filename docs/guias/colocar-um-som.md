# Colocar um som
Do arquivo ao momento em que ele toca.

Exemplo: um apito quando a loja abre.

## 1. O arquivo
Ponha em `public/audio/sfx/`, em `.ogg`, curto e sem silêncio no começo. Com mais de uma gravação, numere: `apito_1.ogg`, `apito_2.ogg`.

Som de fora só entra com a licença anotada.

## 2. O cadastro
Em `src/configuracao/som/sons.ts`, acrescente uma linha. A forma depende do tipo:

```ts
whistle: simples('cidade/apito', 0.8, PREMIO),   // um arquivo, sem variar o tom
whistle: fresco('cidade/apito', 2, 0.8, PREMIO), // dois arquivos, variando
```

O caminho é a partir de `public/audio/sfx/`, sem a extensão. O último valor é a prioridade: com muitos sons ao mesmo tempo, `AMBIENTE` cede primeiro, depois `PUXADA`, `VENDA` e `PREMIO`. As formas estão em `src/configuracao/som/tipos-de-som.ts`.

## 3. Quando toca
Se um acontecimento sempre toca o mesmo som, acrescente uma linha na tabela `SIMPLES` de `src/som/reacoes/reacoes.ts`:

```ts
lojaAberta: 'whistle',
```

Se depende de algo, como do tipo do conserto, use `src/som/reacoes/reacoes-da-cidade.ts`.

Atualize também a descrição em `src/som/reacoes/som-de-cada-evento.ts`.

## 4. Uma fanfarra
Para esperar a vez na fila e baixar a música, ponha o nome em `FANFARRAS`, em `src/configuracao/som/volumes-e-canais.ts`.

## 5. Conferir
1. `make audio`: o arquivo existe, é curto e o total cabe no limite.
2. `npm run check`.
3. Abra o jogo e ouça no volume normal, com a música ligada. Um som que parece bom sozinho costuma ficar alto demais junto dos outros.

## Cuidados
Um som contínuo, como o jato, precisa de quem o desligue. Veja como `src/som/lugar/carrinho.ts` faz.
