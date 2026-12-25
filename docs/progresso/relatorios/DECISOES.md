
## Lote 10 (24/12/2026)

- **182, estado por região:** em vez de mover cada campo do estado para dentro de uma "região", a região atual continua nos campos de sempre (`areas`, `targets`, `sludge`, `revival`) e as outras ficam guardadas à parte. É o jeito mais simples de a partida da praça dar o mesmo resultado, e isso o robô confirmou (2h02m57 e 2h15m10, iguais ao antes).
- **183, formato dos lugares vazios:** o mapa do pacote traz `slots` com `id` e `model` (e não `kind`); segui o arquivo, não o texto do roadmap.

- **184, por que o desenho e o chão ainda não trocam:** o estado, o lodo, os consertos, as luzes gravadas, o chão e as paredes da praça vêm de constantes de módulo (`AREAS`, `SLUDGE_ZONES`, `REPAIRS`, `SHOPS`, `GROUND`, `AREA_CENTERS`), não de dados por região. Trocar só o mapa deixaria a pessoa andando na feira com a colisão e a altura do chão da praça. Por isso o 184 entregou só a parte que dá para provar sozinha (estado guardado por região, a ação de entrar, a cortina); o desenho e o chão por região entram junto com 186 e 191, que é quando cada região ganha alvos, lodo e chão próprios.
