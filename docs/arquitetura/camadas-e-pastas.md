# Camadas e pastas
Onde fica cada coisa, e quem pode usar quem.

## As camadas
| Pasta | O que tem | Pode usar |
|---|---|---|
| `src/configuracao/` | números, preços, cores, tabelas | nada |
| `src/regras/` | o que acontece no jogo | `configuracao` |
| `src/desenho/` | o que aparece em 3D | `regras` (só ler) e `configuracao` |
| `src/som/` | sons e músicas | `regras` (só ler) e `configuracao` |
| `src/interface/` | painel, telas e estilos | `regras` (só ler), `configuracao` e `textos` |
| `src/entrada/` | teclado, mouse e controle | os tipos de `regras` |
| `src/plataforma/` | arquivo salvo e o que muda entre navegador e PC | os tipos de `regras` |
| `src/textos/` | tudo que a pessoa lê | nada |
| `src/aplicacao/` | abre o jogo e liga as partes | todas |

`npm run check` reprova quem descumpre. Cada pasta tem um `README.md` com um exemplo.

## O mesmo nome em todas
Quer mexer no gancho?

- `src/configuracao/ferramentas/gancho/`: os números;
- `src/regras/ferramentas/gancho/`: como ele prende e puxa;
- `src/desenho/ferramentas/gancho/`: a corda e a mão.

Os textos do gancho estão em `src/textos/pt-BR/ferramentas-e-raros.ts`, e o som em `src/configuracao/som/sons.ts`.

## Em que camada ponho isto?
| Pergunta | Camada |
|---|---|
| É um número que alguém pode querer mudar? | `configuracao` |
| Muda o dinheiro, o lixo ou o que já foi feito? | `regras` |
| Só aparece ou se mexe no mundo? | `desenho` |
| É HTML por cima do jogo? | `interface` |
| É uma palavra que a pessoa lê? | `textos` |
| Junta duas dessas? | `aplicacao` |

## As importações
Sempre pelo atalho da camada, que não quebra quando um arquivo muda de lugar:

```ts
import { estaNaPosse } from '#regras/ferramentas/comum/posse-e-troca';
```

## Os tamanhos
| Coisa | Limite |
|---|---|
| arquivo de código | 200 linhas |
| tabela sem função | 400 linhas |
| estilo | 250 linhas |
| função | 50 linhas |
| arquivos numa pasta | 12 |

`npm run arrumado` confere, junto com nomes em inglês e dependências em círculo.

## Fora de `src/`
- `testes/robo/`: o jogador automático.
- `scripts/`: uma pasta por finalidade: `conferir`, `medir`, `fotos`, `montar`, `robo`, `arrumacao`.
- `art/`: originais. Nada dali vai para o jogo pronto.
- `public/`: o que o jogo carrega. Os modelos são gerados: não edite à mão.

## Cuidados
- Precisa que `regras` toque um som? Não importe `som`: avise com um acontecimento, e o som escuta.
- Dois arquivos que se importam formam um círculo. Mova o tipo para um arquivo só dele, ou passe a função como parâmetro.
