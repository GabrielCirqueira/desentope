# O robô e o palco
Duas ferramentas para conferir o jogo sem jogar horas: um jogador automático e um lugar para tirar fotos.

## O robô
Joga a partida inteira em segundos, só com as regras, sem abrir janela. Serve para medir o ritmo e provar que dá para terminar.

```bash
make balance
```

Ele anda, limpa em faixas, tira montes, vende quando enche, compra, conserta, reabre e atende pedidos.

| Arquivo | O que faz |
|---|---|
| `testes/robo/robo.ts` | joga a praça, a feira ou a cidade |
| `testes/robo/limpar-area.ts` | limpa uma área |
| `testes/robo/puxar-alvos.ts` | tira montes, objetos e ralos |
| `testes/robo/comprar.ts` | decide e paga as compras |
| `testes/robo/atender/pedidos.ts` | cumpre os pedidos |
| `testes/robo/ritmo/conferir-ritmo.ts` | as metas que ele tem de cumprir |

As metas estão em `src/configuracao/partida/metas-de-ritmo.ts`. Os roteiros de `scripts/robo/` fazem perguntas maiores, como se a cidade chega a 100%.

O robô não se perde nem para para olhar. Uma pessoa leva mais tempo do que ele.

## O palco
Com o jogo em desenvolvimento, `?palco` no endereço para o relógio e dá um objeto, `window.__palco`, para montar qualquer situação: pôr a pessoa diante de um alvo, avançar segundos exatos, fotografar. É usado pelos roteiros, por `scripts/comum/palco.ts`.

Do lado do jogo, está em `src/aplicacao/desenvolvimento/palco.ts` e `src/aplicacao/desenvolvimento/receita-do-palco.ts`.

## Atalhos para olhar o jogo
Só em desenvolvimento:

- **F8** abre partidas prontas: começo, praça na metade, feira e parque;
- `?limpo=50&dinheiro=9000` começa com metade limpa e com dinheiro;
- `?areas=3&tamanho=9&forca=8` escolhe áreas prontas e níveis;
- `?tela=Pausa` abre uma tela já montada;
- `?nivel=high` força o nível de imagem.

Eles estão em `src/aplicacao/desenvolvimento/atalhos-de-endereco.ts` e `src/aplicacao/desenvolvimento/ganchos-do-desenvolvimento.ts`.

## Cuidados
- Nada desta pasta vai para a versão final. Quem chama precisa estar atrás de `import.meta.env.DEV`.
- Os atalhos avançam a partida **pelas próprias regras**, em `src/regras/desenvolvimento/pular-para.ts`. Não monte o estado à mão: ele fica impossível.
- Regra nova que o robô não conhece aparece como espera longa ou como cidade que não fecha.
