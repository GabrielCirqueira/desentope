# Visão geral
O projeto em cinco minutos. Comece por aqui.

## A ideia
As **regras** não sabem que existe tela. Elas recebem o que a pessoa pediu, mudam o estado e contam o que aconteceu. O resto lê e reage.

```mermaid
flowchart LR
  E[entrada<br>teclado, mouse, controle] -->|ações| R[regras<br>muda o estado]
  C[configuracao<br>números e tabelas] --> R
  R -->|estado e acontecimentos| D[desenho<br>3D]
  R -->|estado e acontecimentos| I[interface<br>painel e telas]
  R -->|acontecimentos| S[som]
  P[plataforma<br>arquivo salvo] <--> R
  A[aplicacao<br>abre e liga tudo]
```

## Por que assim
- **Dá para testar sem abrir o jogo.** Um robô joga a partida inteira em segundos, só com as regras.
- **Dá para repetir.** A mesma semente e as mesmas ações dão a mesma partida.
- **Dá para achar.** O mesmo assunto tem o mesmo nome em todas as camadas: o gancho está em `src/configuracao/ferramentas/gancho/`, `src/regras/ferramentas/gancho/` e `src/desenho/ferramentas/gancho/`.

## O caminho de um clique
1. A pessoa segura o botão diante de um monte de sacos.
2. `entrada` cria a ação `usar`.
3. `regras` acha o alvo, tira a peça e avisa `pecaTirada`.
4. `desenho` faz o saco voar. `som` toca. `interface` enche a mochila na tela.
5. Na venda, `aplicacao` ouve `vendido` e pede à `plataforma` que grave.

## Por onde ler
| Quero entender | Documento |
|---|---|
| onde fica cada coisa | `docs/arquitetura/camadas-e-pastas.md` |
| o miolo das regras | `docs/arquitetura/estado-passo-e-eventos.md` |
| como o jogo abre e anda | `docs/arquitetura/ciclo-do-jogo.md` |
| um assunto do jogo | `docs/funcionalidades/` |
| como fazer algo novo | `docs/guias/` |
| as palavras usadas | `docs/arquitetura/glossario.md` |

Três arquivos bons para abrir primeiro: `src/regras/partida/passo.ts`, que é a lista do que acontece no jogo; `src/regras/partida/eventos.ts`, com tudo que ele avisa; e `src/aplicacao/partida/sessao.ts`, que junta as partes.
