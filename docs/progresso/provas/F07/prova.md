# F07 A mira explica

## O que mudou

- A faixa da mira mostra o desenho da ferramenta, o nome e a tecla. Sem ela, cadeado e "Na barraca". Longe, um X e "Chegue perto".
- Clicar com a errada dá batida seca e o espaço da certa balança (`src/ui/hud/toolbar.ts`).
- Os montes e objetos grandes do concreto ficam presos até 4 áreas limpas (`src/sim/area-lock.ts`), com cadeado e quantas faltam.
- Na feira e no parque a mira pedia a ferramenta errada nos montes cujo material muda de área para área. Agora cada alvo guarda o próprio material.

## O que vi

1. `1-tem-mas-outra-na-mao`: vassoura na mão, monte de garrafas. A faixa diz "3", o desenho e "Pegador"; o espaço 3 está amarelo.
2. `2-nao-comprou`: monte de pneus sem gancho. Cadeado na mira, e na faixa cadeado, desenho do gancho e "Na barraca".
3. `3-longe`: pegador na mão e o monte a 5,5 m. X na mira e "Chegue perto".
4. `4-clicou-errada`: depois do clique, o espaço 3 aparece torto, no meio do balanço.
5. `5-area-8-presa`: duas áreas limpas, monte de concreto. Cadeado e "Limpe mais 2 áreas".

Medido pelas regras, 10 s batendo no concreto preso com pá, gancho e marreta: 176 de 176 peças no lugar, dano zero, aviso seco nas três. Com 4 áreas limpas fica livre. Partida salva com uma peça já tirada abre livre. Nos montes da feira e do parque, a ferramenta pedida é a do material que se vê.

Robô, semente 1: só limpar 2h02m54, igual a antes. Rota `expensive` 1h44, rota sorteada 1h56.
