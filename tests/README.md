# tests/

Testes de `sim/`, `config/` e salvamento, com a mesma estrutura de `src/`: `tests/sim/clog.test.ts` testa `src/sim/clog.ts`.

- Rodar tudo: `make test`. Só um: `make test F=clog`. A cada mudança: `make test-watch`.
- Todo erro corrigido ganha um teste que falhava antes.
- `render/` e `ui/` são conferidos olhando o jogo.
