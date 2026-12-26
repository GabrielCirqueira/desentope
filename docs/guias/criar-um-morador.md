# Criar um morador
Pôr uma pessoa nova na praça, com nome, lugar e hora de chegar.

Exemplo: **Tia Rosa**, com o código `rosa`.

## 1. O modelo
Use um dos que existem (`grandma`, `man`, `baker`, `kid`) ou cadastre um novo em `src/configuracao/cena/pastas/gente.ts`. Um modelo novo precisa das mesmas partes separadas e com os mesmos nomes, senão os braços e as pernas não se mexem.

## 2. Quem é e por onde anda
Em `src/configuracao/moradores/moradores.ts`:

- acrescente `'rosa'` em `IdDoMorador`;
- acrescente a linha dela no fim de `MORADORES`, com o modelo, a chave do nome e duas paradas na calçada;
- dê as paradas dela em `PARADAS_DA_FEIRA` e `PARADAS_DO_PARQUE`.

## 3. Quando chega
Em `src/regras/moradores/moradores.ts`, a função `chegouDoMorador` tem um caso por pessoa. O TypeScript reprova enquanto o dela não existir:

```ts
case 'rosa':
  return reabertura.shopOpen[3] === true; // quando a floricultura abre
```

## 4. O nome e o retrato
O nome vai em `src/textos/pt-BR/moradores-e-pedidos.ts`, com a chave `resident.rosa`. As cores do retrato vão em `src/configuracao/pedidos/cartao-do-pedido.ts`.

## 5. O que ela pede
Para ela pedir algo, acrescente o código também na lista de `src/regras/pedidos/pedidos.ts` e siga `docs/guias/criar-um-pedido.md`.

## 6. Conferir
Rode `npm run check`. Depois abra o jogo com `?limpo=60` no endereço, vá até as paradas dela e veja se ela não atravessa nada no caminho.

## Cuidados
A linha nova entra no **fim** da lista. A roda da festa e quem passeia usam a posição na lista para achar o lugar de cada um.
