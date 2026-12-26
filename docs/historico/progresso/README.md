# Como registrar o progresso

Esta pasta guarda o histórico do jogo. O `docs/historico/roadmaps/ROADMAP.md` diz o que **vai** ser feito; aqui fica o que **foi** feito, como foi conferido e o que ficou pendente.

## Estrutura

| Arquivo | Conteúdo | Quem escreve |
|---|---|---|
| [PROGRESSO_ROADMAP.md](PROGRESSO_ROADMAP.md) | Índice de todos os tópicos | o script |
| [PROGRESSO_ROADMAP_1.md](PROGRESSO_ROADMAP_1.md) | Detalhes dos tópicos 1–20 | o script cria, você preenche |
| `PROGRESSO_ROADMAP_N.md` | Um arquivo por lote, com até 20 tópicos: o `N` é o número do lote | idem |
| [provas/](provas) | Fotos e saídas que provam os tópicos 201 a 253 | o roteiro de provas |
| [melhorias/](melhorias/README.md) | Correções e ajustes fora do roadmap (`M1`, `M2`, …) | você |
| [relatorios/](relatorios/README.md) | Medições, testes com pessoas e capturas | você |
| [ROADMAP.TEMPLATE.md](ROADMAP.TEMPLATE.md) | Modelo para escrever um lote novo | copiar |
| `update_roadmap.py` | Sincroniza o índice e as páginas | não mexer |

## Tópico ou melhoria?

- **Está no `ROADMAP.md`?** É tópico.
- **É erro, ajuste de número, visual, som ou texto de algo que já existe?** É melhoria.
- **É sistema novo ou muda a estrutura do código?** Vira tópico de um lote. Não entra escondido como melhoria.

## Ao terminar um tópico

1. Marque `[x]` no checklist do `ROADMAP.md`.
2. Rode `npm run progresso`. Ele muda o status no índice e na página.
3. Preencha os campos do tópico na página.
4. Rode `npm run progresso:check`. Ele acusa tópico concluído sem registro.
5. Mudou regra ou número do jogo, atualize [jogo.md](../../historico/jogo.md). Mudou tela, controle, asset ou estilo, atualize [tecnico.md](../../historico/tecnico.md).

Sem `npm`, os comandos são `python3 docs/historico/progresso/update_roadmap.py` e o mesmo com `--check`.

## Formato do detalhamento

```markdown
### ✅ Tópico 3 — Regras de puxar e das camadas
- **Status**: Concluído
- **Data**: DD/MM/AAAA
- **Implementação**: o que foi feito e as decisões técnicas, citando os nomes reais do código.
- **Verificação**: testes criados e resultado do `npm run check`; o que foi visto com o jogo aberto; medição, quando houver.
- **Pendente**: o que não deu para conferir e onde precisa ser conferido. Se não houver nada, apague a linha.
- **Diferente do plano**: arquivo ou decisão que mudou em relação ao roadmap, e o motivo. Se não houver nada, apague a linha.
- **Arquivos**: `src/sim/...`, `tests/...`
- **Commits**: abc1234
```

O script exige **Implementação**, **Verificação** e **Arquivos**.

### O que escrever em Verificação

| Tipo de tópico | O que precisa aparecer |
|---|---|
| `sim/` e `config/` | testes e valores conferidos |
| Ritmo da partida | tempo total, primeira compra e maior espera do jogador automático |
| `render/` | jogo aberto e olhado; quadros por segundo, chamadas de desenho e triângulos, com o aparelho usado |
| `ui/` | telas abertas, tamanhos testados e teclado, mouse, controle ou toque |
| `audio/` | som ouvido no jogo |
| `platform/` | onde foi testado: navegador, pacote de PC ou celular |

Número só entra se foi medido. "Deve rodar a 60" não é verificação.

## Ao trocar de lote

1. Confira se `npm run progresso:check` não aponta nada.
2. Anote o primeiro tópico do lote novo em `LOTE_FIRST_TOPICS`, no `update_roadmap.py`.
3. Copie `docs/historico/roadmaps/lote-N.md` por cima do `ROADMAP.md`, na mesma pasta.
4. Rode `npm run progresso`. Os tópicos antigos continuam no índice e a página nova é criada.
