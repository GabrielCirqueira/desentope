# Criar um pedido
Fazer um morador pedir algo novo.

## O jeito fácil: usar uma meta que já existe
Exemplo: Seu Jorge pede 40 peças na praça.

1. Em `src/configuracao/pedidos/pedidos.ts`, acrescente no **fim** de `PEDIDOS`:

```ts
{
  id: 'jorge-forty',
  mandante: 'jorge',
  chaveDoTexto: 'request.jorgeForty',
  meta: 'material',
  quantia: 40,
},
```

2. Em `src/textos/pt-BR/moradores-e-pedidos.ts`, escreva a fala dele em `request.jorgeForty`, e os outros textos que os pedidos vizinhos têm. `npm run check` avisa o que faltar.
3. A meta `material` conta peça de qualquer tipo. Um pedido de um material só precisa de uma meta nova.

As metas prontas são: limpar uma porta, chegar a um ponto, arrancar um objeto grande, juntar material, limpar um trecho, vender carga cheia, desmontar um monte, consertar, lavar manchas, catar tomates, plantar, limpar móveis e descer no escorregador.

## O jeito completo: uma meta nova
1. Acrescente o nome dela em `TipoDaMeta`.
2. Em `src/regras/pedidos/metas-dos-pedidos.ts`, diga quando ela é possível e o que marcar ao aceitar.
3. Em `src/regras/pedidos/andamento-do-pedido.ts`, conte o progresso, de preferência ouvindo um acontecimento que já existe.
4. Em `src/regras/pedidos/com-que-ferramenta.ts`, diga com o que se faz.
5. Em `testes/robo/atender/pedidos.ts`, ensine o robô a cumprir.

## Conferir
- `npx vite-node scripts/robo/pedidos-da-praca.ts` faz o robô cumprir os pedidos da praça. Há um igual para a feira e outro para o parque.
- `make balance` mostra se o prêmio mexeu no ritmo.
- No jogo, comece, salve no meio, abra de novo e termine.

## Cuidados
Só ofereça o que a pessoa consegue fazer com as ferramentas que tem. Um pedido impossível fica no cartão para sempre.
