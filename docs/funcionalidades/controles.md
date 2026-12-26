# Controles
Teclado, mouse e controle de videogame viram a mesma coisa: ações do jogo.

## O que é
| Ação | Teclado e mouse | Controle |
|---|---|---|
| andar | WASD ou setas | analógico esquerdo |
| olhar | mouse | analógico direito |
| usar a ferramenta | botão esquerdo | gatilho direito |
| vender, consertar, falar | E | X |
| correr | Shift | apertar o analógico esquerdo |
| pular | espaço | A |
| agachar, deslizar | Ctrl ou C | B |
| escolher ferramenta | 1 a 8, X para as mãos, rodinha | LB e RB |
| mapa | M | botão de voltar |
| caderno de missões | J | direcional para baixo |
| esconder o painel | H | |
| pausa | Esc | botão de menu |

Os nomes dos botões são os do controle de Xbox. Os textos da tela trocam sozinhos entre tecla e botão, conforme o que foi usado por último. O jogo inteiro, menus também, funciona só com o controle.

## Como funciona
1. `src/entrada/teclado/teclado-e-mouse.ts` e `src/entrada/controle/controle.ts` anotam o que está apertado numa **intenção** (`src/entrada/intencao.ts`), sem dizer de onde veio.
2. `src/entrada/gerente-da-entrada.ts` transforma a intenção em ações: `usar`, `andar`, `olhar`.
3. `src/aplicacao/ligacoes/entrada.ts` entrega as ações ao jogo.
4. `src/entrada/teclado/mouse-preso.ts` prende o mouse na janela.
5. Nas telas, `src/entrada/controle/controle-nos-menus.ts` anda pelos botões.

Exemplo: `Mouse0` e o gatilho direito dão a mesma ação `usar`. As regras não sabem a diferença.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| teclas | `src/entrada/teclado/teclas.ts` |
| botões e sensibilidade do controle | `src/configuracao/entrada/controle.ts` |
| tempos de prender o mouse | `src/configuracao/entrada/prender-o-mouse.ts` |
| teclas da barra de ferramentas | `src/configuracao/ferramentas/comum/barra.ts` |
| a lista mostrada em Como jogar | `src/textos/pt-BR/ajuda.ts` |

## Cuidados
- As teclas são lidas pela **posição**, não pela letra. Assim o WASD funciona em qualquer teclado.
- O Esc é cuidado só por `src/aplicacao/abertura/fluxo-das-telas.ts`. Nos dois lugares, um aperto valeria por dois.
- O navegador recusa prender o mouse logo depois do Esc. O jogo espera a próxima tecla ou clique.
- Há a opção de limpar com um clique que liga e outro que desliga. Uma ação nova de segurar precisa funcionar com ela.
