# Roadmap — Lote N: nome do lote

> Substitua o `ROADMAP.md` da raiz por este arquivo a cada novo lote.
> O histórico concluído não fica aqui — ele vive em `docs/progresso/`.
> Spec: [docs/jogo.md](../../referencia/jogo.md) e [docs/tecnico.md](../../referencia/tecnico.md) · regras: [CLAUDE.md](../../../CLAUDE.md)

**Numeração:** tópicos X–Y. Continua do último tópico já usado e nunca recomeça.

**Meta do lote:** o que a pessoa consegue jogar ou fazer quando o lote acabar.

## Como trabalhar em cada tópico

1. Um tópico por vez, na ordem. Confira o "Depende de".
2. Mexa **só nos arquivos listados**. Precisou de outro, pare e peça aprovação. Testes do próprio tópico são sempre permitidos.
3. "Não entra aqui" é uma barreira. Ideia nova vai para o fim da resposta, sem fazer.
4. Confira se os arquivos citados ainda existem com esse nome.
5. Ao terminar: `npm run check`, abrir o jogo e registrar: marcar o checklist, rodar `npm run progresso`, preencher o tópico em `docs/progresso/PROGRESSO_ROADMAP_N.md` e conferir com `npm run progresso:check`.

## Índice

| # | Tópico | Área principal |
|---|---|---|
| X | Título do tópico | `pasta/` |

## Checklist

- [ ] **X. Título do tópico**

## Detalhamento

### Tópico X — Título do tópico

**O que existe hoje:** a situação atual no código, com os arquivos.

**Por que importa:** o que dá errado ou fica faltando sem isso.

**O que precisa acontecer:** o resultado, em uma ou duas frases.

**Depende de:** números dos tópicos, ou nada.

**Criar:**
- `src/pasta/arquivo.ts` — função dele

**Modificar:**
- `src/pasta/outro.ts` — o que muda

**Como fazer:**
1. Passo técnico, com decisão e valor.

**Não entra aqui:** o que fica proibido neste tópico.

**Testes:** o que precisa ser testado.

**Pronto quando:** condição que dá para conferir.

---
