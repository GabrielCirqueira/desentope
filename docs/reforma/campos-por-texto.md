# Onde o TypeScript não confere o nome do campo

Ao trocar o nome de um campo, volte a esta lista: nestes lugares o nome está num texto, e o erro só aparece com o jogo aberto.

## Dado que vem de fora

| Arquivo | O que lê | O que quebraria |
|---|---|---|
| `src/plataforma/partida-salva/conferir.ts` | a partida salva, campo por campo (`isObject`, `['x', 'y'].every`) | partida antiga recusada. Os nomes são os de `formato.ts` e não mudam |
| `src/plataforma/partida-salva/conversoes.ts` | partidas de versões antigas | idem |
| `src/plataforma/partida-salva/guardar-e-abrir.ts` | a cópia de uma partida ilegível | idem |
| `src/aplicacao/partida/armazenamento.ts` | opções e nível automático (`level`, `gpuName`, `rule`) | opção perdida |
| `src/aplicacao/partida/opcoes-guardadas.ts` | opções, pelas chaves de `SETTINGS` | opção volta ao padrão. As chaves não mudam |
| `src/aplicacao/partida/amostras.ts` | `JSON.parse` das amostras de ritmo; o tipo é `AmostraNoArquivo` | amostras antigas misturadas |
| `src/configuracao/regioes/mapas/*.json` | campos do mapa | mapa sem peças. Os nomes não mudam |
| `public/baked/*.json` | luz gravada | praça sem luz |

## Campo escolhido em tempo de execução

| Arquivo | Como |
|---|---|
| `src/regras/partida/partida-salva.ts` | `Object.assign(state, saved)`: os nomes da partida guardada têm de ser os do estado |
| `src/regras/regioes/regioes.ts` | `Object.assign(state, slot)`: os nomes de `RegionSlot` têm de ser os do estado |
| `src/regras/parque/brinquedos.ts`, `src/regras/partida/passo.ts` | `Object.assign(state.player, { x, z })` |
| `src/regras/pedidos/pedidos.ts` | `Object.assign(request, { spotX, spotZ })`: **troque aqui também** |
| `src/regras/final/`, `src/regras/comercio/venda.ts`, `src/regras/ferramentas/gancho/gancho.ts` | `Object.assign` com um objeto criado por função do mesmo tipo |
| `src/regras/desenvolvimento/pular-para.ts` | `Object.entries(jump.levels)`: chaves de melhoria |
| `src/desenho/ambiente/luzes.ts` | `Object.assign(sun.shadow.camera, ...)`: nomes do Three.js |
| `src/desenho/ambiente/materiais/` | `material.uniforms`: o nome é o mesmo escrito no programa de vídeo (`uGrime`) |
| `src/configuracao/lixo/sensacao-da-puxada.ts` | `Object.assign(FEEL, next.FEEL)` na troca a quente do Vite |
| `src/aplicacao/ciclo/jogo.ts` | `Object.assign(state, next)`: mesmo tipo dos dois lados |

`Object.assign` aceita campo a mais sem reclamar. Depois de trocar um campo, procure o nome antigo no projeto inteiro.

## Página lida por fora

| Quem | O que usa |
|---|---|
| `scripts/provas/itens/`, `scripts/comum/palco.ts`, `scripts/medir/`, `scripts/fotos/` | texto rodado dentro da página: `window.__palco.estado.<campo>`, `game.dispatch({ type })`, `view.react({ type })` |
| `src/aplicacao/principal.ts`, `src/aplicacao/partida/viagem-entre-regioes.ts` | `window.__game`, `__perf`, `__ready`, `__palco`, `__playLog` |
| `testes/horas/` | `window.__game` |
| `scripts/reforma/retrato/cenas.ts` | cenas com os tipos do jogo: o TypeScript confere |

## Página e estilo

`data-layer`, `data-tool`, `data-icon`, `data-status`, `data-resultado`, `data-forma`, `data-jogando`, `data-big` e `data-device` são escritos por `src/interface/` (`dataset.<nome>`) e lidos por `src/interface/estilos/*.css`. Os nomes de classe e de `id` também: mudou de um lado, mude do outro.
