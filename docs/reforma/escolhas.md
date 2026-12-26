# Escolhas da reforma

Decisões que afetam vários arquivos.

- A marca do ponto de volta é `antes-da-reforma-do-codigo`. O nome `antes-da-reforma`, pedido no R01, já era de uma reforma antiga e não foi mexido.
- A trava automática (`lista.py ligar`) não foi ligada: ela muda as configurações do Claude Code, e isso é do dono. A lista funciona igual sem ela.
- `lista.py feito` roda o `check` e os dois retratos ao mesmo tempo, em vez de um depois do outro. Confere as mesmas coisas, em menos tempo.
- O retrato das telas tem 43 cenas. Cada uma abre a página de novo, com sorteio e relógio marcados, para não sobrar nada da cena anterior. As cenas ficam em `scripts/reforma/retrato/cenas.ts`, com os tipos do jogo, para o TypeScript acertar os nomes dos campos nelas também.
- Os passos do robô passam por `passo-vigiado.ts`, que só repassa ao passo do jogo e deixa o retrato ler a partida a cada minuto.
- `src/app/stage.ts` (só de desenvolvimento) ganhou `relogioEm`, que o retrato das telas usa.
- **Estilos numa lista só (R06).** Ao trocar os caminhos, o Biome reordenou as importações e a interface mudou: o jogo dependia, por acaso, da ordem em que cada tela importava o seu `.css`. O retrato das telas acusou 21 cenas. Agora `src/interface/estilos/estilos.css` importa todos, na ordem que valia antes, e `principal.ts` importa só ele. O `.css` da versão final ficou idêntico, byte a byte, ao da marca `antes-da-reforma-do-codigo`.
- **Palavras que se confundem (R11).** `layer` é `area` (a palavra vem do jogo antigo, de camadas); `view` em `desenho` é o próprio objeto desenhado (`desenho`); `step` é `passo`; `hud` é `painel`; `stall` é `barracaDaFeira` e a barraca que vende ferramenta é `bancaDeFerramentas`; `target` é `alvo`; `sludge` é `lodo`; `loose` é `solto`; `revival` é `reabertura`; `request` é `pedido`; `load` é `carga`.
- **Troca em lote.** `scripts/reforma/lote.py` faz o que `nomes.py` faz, para o projeto inteiro de uma vez: calcula todas as trocas com o servidor do TypeScript, confere que cada uso continua apontando para a mesma declaração e só então grava. Assim os nomes da fase 4 mudam juntos, em vez de assunto por assunto.
- **O alvo na feira e no parque** continua sendo gravado inteiro, porque o texto salvo tem de sair igual. Só a tradução ficou separada.
