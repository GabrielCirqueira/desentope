# Roadmap — Lançamento na Steam e no Android (pendente, sem data)

> Este roadmap só começa com o jogo novo (praça aberta) aprovado no tópico 60 do lote 3. A numeração 41–60 abaixo é a de quando foi escrito e será refeita ao começar.
> Para começar, copie este arquivo para a raiz como `ROADMAP.md` e acerte os links.
> O histórico concluído não fica aqui — ele vive em `docs/progresso/`.
> Spec: [docs/jogo.md](../../referencia/jogo.md) e [docs/tecnico.md](../../referencia/tecnico.md) · regras: [CLAUDE.md](../../../CLAUDE.md)

**Numeração:** tópicos 41–60.

**Meta do lote:** vender o jogo na Steam e, depois, publicar o APK.

**Ordem importante:** a Steam vem primeiro. Os tópicos 43, 45, 48 e 59 são do celular e podem ficar para depois do lançamento no PC.

**Confira na hora:** taxas, prazos, tamanhos de imagem e exigências das lojas mudam. Leia as páginas oficiais antes de cada envio.

## Como trabalhar em cada tópico

1. Um tópico por vez. Confira o "Depende de".
2. Mexa **só nos arquivos listados**. Precisou de outro, pare e peça aprovação. Testes do próprio tópico são sempre permitidos.
3. **Antes de cada tópico, confira se os arquivos citados ainda existem com esse nome.**
4. Neste lote, estabilidade vale mais que novidade. Na dúvida, não adicione.
5. Nada é publicado, enviado ou pago sem a sua confirmação.
6. Ao terminar: `npm run check`, testar no pacote real e registrar: marcar o checklist, rodar `npm run progresso`, preencher o tópico em `docs/progresso/PROGRESSO_ROADMAP_N.md` e conferir com `npm run progresso:check`. O tópico só fecha com o registro completo.

## Índice

| # | Tópico | Área principal |
|---|---|---|
| 41 | Inglês e espanhol | `locales/` |
| 42 | Controle de videogame | `input/` |
| 43 | Toque na tela | `input/`, `ui/` |
| 44 | Acessibilidade | `ui/`, `render/` |
| 45 | Modelos leves para celular | `art/`, `render/` |
| 46 | Qualidade baixa, média e alta | `render/` |
| 47 | Carregamento e memória | `render/`, `app/` |
| 48 | Interface em tela pequena | `ui/` |
| 49 | Conquistas e janela da Steam | `desktop/`, `platform/` |
| 50 | Salvamento na nuvem | `platform/` |
| 51 | Registro de erros | `platform/` |
| 52 | Demo grátis | `config/`, pacote |
| 53 | Trailer | `docs/loja/` |
| 54 | Vídeos curtos e criadores | `docs/loja/` |
| 55 | Teste em computadores variados | todas |
| 56 | Página final da loja | `docs/loja/` |
| 57 | Versão candidata | todas |
| 58 | Lançamento na Steam | fora do código |
| 59 | APK na Play Store | `android/` |
| 60 | Depois do lançamento | planejamento |

## Checklist

- [ ] **41. Inglês e espanhol**
- [ ] **42. Controle de videogame**
- [ ] **43. Toque na tela**
- [ ] **44. Acessibilidade**
- [ ] **45. Modelos leves para celular**
- [ ] **46. Qualidade baixa, média e alta**
- [ ] **47. Carregamento e memória**
- [ ] **48. Interface em tela pequena**
- [ ] **49. Conquistas e janela da Steam**
- [ ] **50. Salvamento na nuvem**
- [ ] **51. Registro de erros**
- [ ] **52. Demo grátis**
- [ ] **53. Trailer**
- [ ] **54. Vídeos curtos e criadores**
- [ ] **55. Teste em computadores variados**
- [ ] **56. Página final da loja**
- [ ] **57. Versão candidata**
- [ ] **58. Lançamento na Steam**
- [ ] **59. APK na Play Store**
- [ ] **60. Depois do lançamento**

## Detalhamento

### Tópico 41 — Inglês e espanhol

**O que existe hoje:** textos em português em `src/locales/pt-BR.ts`, já fora do código.

**Por que importa:** a maior parte de quem compra na Steam não lê português.

**O que precisa acontecer:** o jogo inteiro em 3 idiomas, incluindo as placas da praça.

**Depende de:** 40.

**Criar:**
- `src/locales/en.ts` e `src/locales/es.ts`
- `src/render/sign-text.ts` — escreve o texto das placas por cima do modelo
- `tests/locales/locales.test.ts`

**Modificar:**
- `src/locales/index.ts` — escolha e troca na hora
- `src/ui/screens/options.ts`
- `src/ui/format.ts` — números e dinheiro por idioma
- `art/scenery.py`, `art/plaza.py` e `art/stations.py` — placas sem letras, e exportar de novo

**Como fazer:**
1. O português define o tipo. Falta de frase em outro idioma vira erro de compilação.
2. Frases com número usam `Intl.PluralRules`. Não juntar pedaços de texto.
3. Placas: BANCA, COLETA, MELHORIAS, LIXO, RAROS, PRAÇA e lojas. Desenhar o texto numa textura única. `app/` entrega o texto traduzido, porque `render/` não importa `locales/`.
4. Escolher o idioma do sistema na primeira vez e deixar mudar.
5. Alemão não entra, mas prever texto 30% maior ao conferir as telas.

**Precisa de você:** uma pessoa nativa para revisar o inglês.

**Não entra aqui:** outros idiomas, vozes.

**Testes:** nenhuma frase vazia; os mesmos espaços para números nos 3 idiomas.

**Pronto quando:** as 11 telas foram conferidas nos 3 idiomas, sem texto cortado.

---

### Tópico 42 — Controle de videogame

**O que existe hoje:** entrada por ações, com teclado e mouse.

**Por que importa:** muita gente joga na TV ou em portátil, e esse tipo de jogo combina com sofá.

**O que precisa acontecer:** jogo e menus inteiros só com o controle.

**Depende de:** 40.

**Criar:**
- `src/input/gamepad.ts` — lê analógicos e botões
- `src/input/last-device.ts` — qual aparelho foi usado por último
- `src/ui/focus-navigation.ts` — foco por direção nos menus
- `src/ui/components/key-icon.ts` — ícone da tecla ou do botão
- `tests/input/gamepad.test.ts`

**Modificar:**
- `src/input/bindings.ts` e `src/input/input-manager.ts`
- `src/ui/screens/` — ordem do foco
- `src/config/settings.ts` — sensibilidade e vibração do controle

**Como fazer:**
1. Usar a API de controle do navegador, que é lida a cada quadro.
2. Zona morta em círculo de 15% e curva suave no analógico de olhar.
3. Trocar os ícones quando mudar o aparelho, com um pequeno atraso para não piscar. `app/` avisa a interface, porque `ui/` não importa `input/`.
4. A navegação escolhe o botão mais próximo na direção apertada.
5. Controle desconectado durante o jogo: pausar e avisar.
6. Vibração curta e fraca ao puxar, com teto e opção de desligar.

**Não entra aqui:** mira automática, trocar botões do controle.

**Testes:** zona morta; soltar o analógico; ligar e desligar no meio.

**Pronto quando:** uma partida das 2 primeiras camadas é feita sem tocar no teclado, incluindo menus e loja.

---

### Tópico 43 — Toque na tela

**O que existe hoje:** o APK abre, sem controle próprio.

**Por que importa:** sem isso não existe versão de celular.

**O que precisa acontecer:** o jogo inteiro funciona com dois polegares.

**Depende de:** 23 e 42.

**Criar:**
- `src/input/touch.ts` — direcional, olhar e botões
- `src/ui/touch/touch-controls.ts`
- `src/ui/styles/touch.css`
- `tests/input/touch.test.ts`

**Modificar:**
- `src/input/input-manager.ts` — nova fonte
- `src/config/settings.ts` — tamanho, posição e transparência
- `src/ui/hud/hud.ts` — esconder dicas de teclado

**Como fazer:**
1. O direcional nasce onde o polegar esquerdo encosta. O lado direito olha em volta.
2. Guardar cada dedo pelo seu número. Nunca usar "o primeiro toque".
3. Arrastar enquanto segura o botão de puxar também move a câmera.
4. Interagir só aparece perto da coleta, loja ou prateleira.
5. `touch-action: none` na área do jogo, para o sistema não rolar nem dar zoom.
6. Toque cancelado pelo sistema solta todas as ações.

**Não entra aqui:** giroscópio, tela em pé.

**Testes:** três dedos ao mesmo tempo; cancelamento; dedo que sai da tela.

**Pronto quando:** 3 pessoas jogam 15 minutos no celular sem reclamar de dor nem de controle.

---

### Tópico 44 — Acessibilidade

**O que existe hoje:** tremor, campo de visão e volumes ajustáveis.

**Por que importa:** é um jogo de segurar botão por 2 horas. Sem opções, ele exclui e machuca.

**O que precisa acontecer:** todas as opções da tabela de acessibilidade funcionam.

**Depende de:** 42.

**Criar:**
- `src/ui/screens/rebind.ts` — trocar teclas
- `src/input/toggle-pull.ts` — um aperto liga, outro desliga
- `docs/progresso/relatorios/acessibilidade.md` — lista conferida

**Modificar:**
- `src/config/settings.ts` e `src/ui/screens/options.ts`
- `src/ui/styles/tokens.css` — texto em 3 tamanhos
- `src/render/rare-view.ts` — contorno
- `src/render/particles.ts` e `src/render/camera-shake.ts` — brilho e tremor reduzidos

**Como fazer:**
1. O tamanho do texto muda um único valor base. Se alguma tela quebrar, o problema é ela.
2. Puxar ligado desliga sozinho quando a mochila enche.
3. Trocar tecla: avisar conflito e sempre permitir voltar ao padrão.
4. Conferir as telas simulando os tipos comuns de daltonismo.
5. Todo som importante tem um sinal visual, e todo sinal visual importante tem som.
6. Ler a preferência do sistema por menos movimento na primeira abertura.

**Não entra aqui:** leitor de tela completo, modo sem visão.

**Testes:** conflito de teclas; opções salvas e recarregadas.

**Pronto quando:** as 2 primeiras camadas são jogáveis com uma mão só e sem segurar botão.

---

### Tópico 45 — Modelos leves para celular

**O que existe hoje:** cena de cerca de 330 mil triângulos.

**Por que importa:** a meta do celular simples é de até 120 mil.

**O que precisa acontecer:** uma segunda versão dos modelos pesados, escolhida pelo nível de qualidade.

**Depende de:** 23 e 40.

**Criar:**
- `art/make_light.py` — gera as versões leves
- `public/models-light/` — mesma divisão de pastas
- `docs/progresso/relatorios/modelos-leves.md` — antes e depois

**Modificar:**
- `src/config/models.ts` — caminho leve opcional
- `src/render/model-loader.ts` — escolhe a versão
- `src/render/loose-pieces.ts` — quantidade por qualidade

**Como fazer:**
1. Ordem do que mais pesa: peças soltas (150 × ~560), prédios, bloco de camada, banca, praça e caminhão.
2. Peças soltas: 60 no celular, com até 300 triângulos.
3. Bloco de camada: até 10 mil. Destaques: até 5 mil. Praça e calçada: até 6 mil cada.
4. Remover detalhes por script, em vez de só simplificar a malha. Simplificar demais estraga formas retas.
5. Manter nomes de partes, encaixes e paleta. O código não pode saber a diferença.
6. Comparar lado a lado a 5 metros.

**Não entra aqui:** refazer modelos à mão, trocar o estilo.

**Testes:** toda versão leve tem os mesmos encaixes e partes da original; nenhum erro no validador.

**Pronto quando:** até 120 mil triângulos e 100 chamadas de desenho na cena mais cheia.

---

### Tópico 46 — Qualidade baixa, média e alta

**O que existe hoje:** uma configuração só, ajustada para PC simples.

**Por que importa:** PC fraco com vídeo integrado é comum entre quem compra jogo barato.

**O que precisa acontecer:** 3 níveis bem definidos, escolhidos sozinhos na primeira vez.

**Depende de:** 40.

**Criar:**
- `src/config/quality.ts` — tabela por nível
- `src/render/quality-manager.ts` — aplica e avisa
- `src/render/auto-quality.ts` — mede e sugere
- `tests/config/quality.test.ts`

**Modificar:**
- `src/render/renderer.ts`, `lights.ts`, `water-view.ts` e `particles.ts`
- `src/ui/screens/options.ts` — qualidade, limite de quadros e sincronia

**Como fazer:**
1. Cada nível define: resolução interna, sombra, partículas, água e versão dos modelos.
2. Resolução interna é o ajuste mais forte. Baixa usa 75%.
3. Medir por 5 segundos na praça antes de escolher. Guardar e não medir de novo.
4. Nunca trocar o nível sozinho durante a partida. Só sugerir.
5. Recriar só o que mudou. Alguns ajustes de sombra exigem recompilar materiais; mostrar aviso curto.

**Não entra aqui:** efeitos novos só para a qualidade alta.

**Testes:** trocar de nível 20 vezes sem crescer a memória.

**Pronto quando:** 60 quadros por segundo na média em PC simples, e na baixa em um PC de 8 anos.

---

### Tópico 47 — Carregamento e memória

**O que existe hoje:** camadas já carregam sob demanda. O resto entra todo no início.

**Por que importa:** espera longa gera reembolso; vazamento de memória derruba o jogo depois de horas.

**O que precisa acontecer:** abrir rápido, sem travadinha e sem memória crescendo.

**Depende de:** 46.

**Criar:**
- `src/render/asset-tracker.ts` — conta o que foi criado e liberado, em desenvolvimento
- `src/render/warmup.ts` — prepara materiais antes de começar
- `scripts/check-size.ts` — reprova pacote acima do limite

**Modificar:**
- `src/render/model-loader.ts` — ordem e prioridade
- `src/app/main.ts` — menu aparece antes de tudo carregar
- `package.json` — incluir o tamanho no `check`

**Como fazer:**
1. Primeiro medir o que demora: baixar, ler ou preparar na placa. Atacar o maior.
2. Menu em até 3 segundos. O resto carrega enquanto a pessoa lê.
3. Desenhar uma vez, escondido, cada material e efeito. A primeira faísca não pode travar o jogo.
4. Compactar modelos só se a medição mostrar ganho. Eles somam 25 MB.
5. Todo arquivo que cria geometria ou textura tem uma função `dispose()`.

**Não entra aqui:** trocar de biblioteca gráfica.

**Testes:** ir ao menu e voltar 20 vezes mantém geometrias e texturas no mesmo número.

**Pronto quando:** até 10 segundos para jogar no PC simples e nenhum quadro acima de 50 ms depois do início.

---

### Tópico 48 — Interface em tela pequena

**O que existe hoje:** telas feitas para PC.

**Por que importa:** texto de PC fica ilegível no celular.

**O que precisa acontecer:** todas as telas funcionam no celular deitado.

**Depende de:** 39 e 43.

**Criar:**
- `src/ui/styles/compact.css`
- `src/ui/layout-mode.ts` — decide normal ou compacto
- `docs/progresso/relatorios/telas-celular/` — capturas

**Modificar:**
- `src/ui/screens/` e `src/ui/hud/` — organização
- `src/ui/styles/tokens.css` — tamanhos do modo compacto

**Como fazer:**
1. Decidir pelo tamanho da tela, não por ser celular.
2. Loja: uma fileira que desliza para o lado. Coleção: 6 colunas com rolagem.
3. Botões com pelo menos 48 pontos e 8 de espaço entre eles.
4. Respeitar `safe-area-inset`, por causa do recorte da câmera.
5. O contador grande continua sendo o maior elemento, mesmo menor.
6. Conferir com os controles de toque visíveis. Eles ocupam os cantos de baixo.

**Não entra aqui:** tela em pé, telas exclusivas do celular.

**Testes:** capturas em 4 tamanhos, de 5,5 polegadas a tablet.

**Pronto quando:** nenhum toque errado por botão pequeno em 15 minutos de uso por 3 pessoas.

---

### Tópico 49 — Conquistas e janela da Steam

> **Pacote (anotado no lote 7):** `productName` "Simulador de Gari"; `appId` `com.[ESTUDIO].simuladordegari`, o mesmo em `app.setAppUserModelId` (`desktop/main.cjs`); ícones `desktop/icons/icon.ico` e `icon.png`; `copyright` com o nome do estúdio.

**O que existe hoje:** conquistas internas e a conexão de teste do tópico 22.

**Por que importa:** é esperado por quem compra na Steam, e a biblioteca usada tem manutenção lenta.

**O que precisa acontecer:** as 19 conquistas funcionam na Steam com o número real do jogo.

**Depende de:** 24 e 36.

**Criar:**
- `docs/loja/conquistas.md` — código, nome e descrição nos 3 idiomas
- `art/achievements/` — 38 imagens, coloridas e cinzas
- `desktop/steam-queue.ts` — guarda o que não foi enviado

**Modificar:**
- `desktop/steam.ts` — número real e envio
- `desktop/preload.ts`
- `src/platform/electron.ts`

**Como fazer:**
1. Os códigos na Steam são iguais aos de `config/achievements.ts`. Um script compara os dois.
2. Ao abrir, enviar tudo o que já foi conquistado. Repetir não causa problema.
3. Sem Steam ou internet, guardar e enviar depois.
4. Testar a janela da Steam em tela cheia e sem borda, em 3 computadores.
5. Quando ela abrir, pausar o jogo.
6. Se a biblioteca falhar, escolher aqui: corrigir, trocar por outra ou lançar sem a janela. Registrar o motivo.

**Não entra aqui:** ranking, cartas, oficina.

**Testes:** zerar as conquistas da conta de teste e liberar as 19.

**Pronto quando:** uma partida completa no programa real libera tudo, inclusive depois de jogar sem internet.

---

### Tópico 50 — Salvamento na nuvem

**O que existe hoje:** salvamento em arquivo local, com versão.

**Por que importa:** trocar de computador e perder a partida gera avaliação ruim.

**O que precisa acontecer:** a partida acompanha a conta da Steam, sem apagar progresso.

**Depende de:** 49.

**Criar:**
- `src/platform/save-compare.ts` — compara duas partidas
- `src/ui/screens/save-conflict.ts`
- `tests/platform/save-compare.test.ts`

**Modificar:**
- `src/platform/save-schema.ts` — data e identificação da partida
- `src/platform/electron.ts`

**Como fazer:**
1. Preferir a sincronização automática de pastas da Steam. Ela cuida do envio sem código.
2. Partida e opções em arquivos separados. Só a partida e as conquistas sincronizam; opções de vídeo são de cada computador.
3. Se a Steam trouxer um arquivo diferente, comparar pelo progresso, não só pela data.
4. No conflito, mostrar os dois: lixos tirados, tempo e dia. A pessoa escolhe. Guardar cópia do outro.
5. Arquivo de versão mais nova que o jogo: não abrir, avisar para atualizar.

**Não entra aqui:** servidor próprio, nuvem no Android.

**Testes:** mais novo com menos progresso; partidas diferentes; arquivo de versão futura.

**Pronto quando:** testado em 2 computadores, com e sem internet, sem perder nada.

---

### Tópico 51 — Registro de erros

**O que existe hoje:** erros aparecem só no modo de desenvolvimento.

**Por que importa:** sem registro, "o jogo fechou" é impossível de investigar.

**O que precisa acontecer:** todo erro grave deixa um arquivo que a pessoa pode mandar.

**Depende de:** 22.

**Criar:**
- `src/platform/logger.ts` — níveis e tamanho máximo
- `src/ui/screens/crash.ts`
- `src/app/error-handler.ts`
- `docs/suporte.md` — como pedir e ler o arquivo

**Modificar:**
- `src/app/main.ts` e `desktop/main.ts`
- `src/platform/electron.ts` — gravar em arquivo

**Como fazer:**
1. Capturar erro comum, promessa sem tratamento e perda da placa de vídeo.
2. Perda da placa: tentar recuperar uma vez, depois mostrar a tela.
3. Guardar: versão, sistema, placa, qualidade, camada e os últimos 50 eventos. **Nada** de nome, pasta pessoal ou conta.
4. Tentar salvar a partida antes de mostrar a tela, sem substituir a boa por uma quebrada.
5. A tela oferece reiniciar e abrir a pasta. Nada é enviado sozinho.
6. Manter os 5 últimos arquivos, até 1 MB cada.

**Não entra aqui:** envio automático, estatística de uso.

**Testes:** erro provocado em cada parte; conferir que o arquivo não tem dado pessoal.

**Pronto quando:** um erro forçado gera arquivo útil e a partida continua salva.

---

### Tópico 52 — Demo grátis

**O que existe hoje:** o jogo completo.

**Por que importa:** a demo é a melhor propaganda deste gênero e entra em eventos da Steam.

**O que precisa acontecer:** um pacote separado com as camadas 1 e 2, que leva à lista de desejos.

**Depende de:** 41, 47 e 49.

**Criar:**
- `src/config/edition.ts` — o que muda entre demo e completo
- `src/ui/screens/demo-end.ts`
- `scripts/build-demo.ts` — monta o pacote sem o conteúdo pago
- `tests/config/edition.test.ts`

**Modificar:**
- `src/config/build.ts` — usa a edição
- `electron-builder.yml` — segundo pacote
- `src/platform/electron.ts` — ler o salvamento da demo

**Como fazer:**
1. Uma chave na compilação, não um segundo projeto.
2. O script **remove** modelos e sons das camadas 3 a 8 e confere a lista final. Esconder não basta.
3. No fim, mostrar o que vem depois: a água ainda alta e as próximas ferramentas.
4. A partida passa para o jogo completo por um arquivo num lugar combinado. Perguntar antes de importar.
5. Demo sem conquistas da Steam, se a loja não permitir.
6. Rever o ritmo: a pessoa precisa comprar umas 8 melhorias e chegar à pá.

**Não entra aqui:** conteúdo exclusivo da demo, limite de tempo.

**Testes:** o pacote não contém nenhum arquivo das camadas 3 a 8; importar partida funciona.

**Pronto quando:** publicada pelo menos um mês antes do evento escolhido.

---

### Tópico 53 — Trailer

**O que existe hoje:** gravações soltas.

**Por que importa:** muita gente decide pelos primeiros segundos do vídeo.

**O que precisa acontecer:** um vídeo de 30 a 45 segundos feito só com o jogo real.

**Depende de:** 41.

**Criar:**
- `docs/loja/trailer.md` — roteiro por segundo
- `src/app/capture-mode.ts` — câmera livre e tela limpa, só em desenvolvimento

**Modificar:**
- `src/app/main.ts` — liga o modo de captura

**Como fazer:**
1. Roteiro: 0–3 s água baixando e contador; 3–12 s puxadas satisfatórias; 12–25 s evolução das ferramentas; 25–35 s praça aparecendo; fim com nome e botão.
2. Gravar de partidas salvas em cada camada, na qualidade alta, a 60 quadros.
3. Corte acompanhando os sons do jogo.
4. Não mostrar o redemoinho inteiro. Guardar a surpresa.
5. Versão deitada para a loja e em pé, com o contador centralizado.
6. Textos na tela curtos e nos 3 idiomas.

**Precisa de você:** aprovar o corte.

**Não entra aqui:** imagem renderizada fora do jogo, voz narrada.

**Pronto quando:** 5 pessoas que nunca viram o jogo dizem o que se faz nele, com o vídeo sem som.

---

### Tópico 54 — Vídeos curtos e criadores

**O que existe hoje:** os vídeos semanais iniciados no tópico 24 e `docs/loja/videos.md`.

**Por que importa:** foi assim que os jogos parecidos estouraram.

**O que precisa acontecer:** descobrir qual formato funciona e repetir, além de colocar o jogo na mão de criadores.

**Depende de:** 52.

**Criar:**
- `docs/loja/criadores.md` — canal, por que combina, contato público e situação
- `docs/loja/kit-imprensa.md` — textos, imagens e links

**Modificar:**
- `docs/loja/videos.md` — resultado de cada vídeo

**Como fazer:**
1. Testar 4 formatos: antes e depois, puxada satisfatória, contador chegando a zero e raro encontrado.
2. Comparar por tempo assistido e por lista de desejos, não só por visualização.
3. Repetir o melhor com uma mudança por vez.
4. Criadores: poucos e bem escolhidos, que já jogam simuladores.
5. Mensagem pessoal, curta, com chave e vídeo. Um lembrete no máximo.
6. Responder comentários. Ideias boas vão para o tópico 60.

**Precisa de você:** gravar, publicar, escrever aos criadores e enviar chaves.

**Não entra aqui:** mensagem em massa, comprar seguidores, avaliação paga.

**Pronto quando:** existe um formato com resultado acima da média do canal em 3 vídeos.

---

### Tópico 55 — Teste em computadores variados

**O que existe hoje:** testes em poucos aparelhos.

**Por que importa:** erro que só aparece em uma marca de vídeo derruba a nota na primeira semana.

**O que precisa acontecer:** o jogo testado nas combinações mais comuns, com os requisitos medidos.

**Depende de:** 47, 50 e 51.

**Criar:**
- `docs/progresso/relatorios/compatibilidade.md` — tabela por computador
- `docs/loja/requisitos.md` — mínimo e recomendado

**Modificar:** só o necessário para cada erro, citado na tabela.

**Como fazer:**
1. Combinações: vídeo integrado, NVIDIA e AMD; Windows 10 e 11; 60 e 144 Hz; tela comum e larga; um portátil.
2. O mesmo roteiro de 15 minutos em todos: abrir, jogar, trocar qualidade, janela da Steam, fechar no meio e reabrir.
3. Testar também: dois monitores, volume mudo, usuário com acento no nome e pouco espaço no disco.
4. Guardar o arquivo de registro de cada computador.
5. Requisito mínimo é o pior computador em que rodou bem, não um chute.

**Precisa de você:** acesso aos computadores ou pessoas de confiança para testar.

**Não entra aqui:** Mac e Linux, a menos que decidido antes.

**Pronto quando:** pelo menos 8 computadores na tabela e nenhum erro grave aberto.

---

### Tópico 56 — Página final da loja

**O que existe hoje:** a página "em breve".

**Por que importa:** visita que não entende o jogo em segundos vai embora.

**O que precisa acontecer:** página completa nos 3 idiomas, com preço definido.

**Depende de:** 53 e 55.

**Criar:**
- `art/store/` — capas e imagens, com os arquivos editáveis
- `docs/loja/preco.md` — comparação e decisão

**Modificar:**
- `docs/loja/pagina-steam.md`

**Como fazer:**
1. Consultar os tamanhos atuais das capas. Testar a menor primeiro: o nome precisa ser legível.
2. Capa com a pilha gigante e a água, sem texto além do nome.
3. Capturas na ordem: puxar, praça alagada, loja, ferramentas, raros e praça seca.
4. Primeira frase com o que se faz. Lista curta com 10.000 lixos, 5 ferramentas, 24 raros e cerca de 2 horas.
5. Dizer a duração com clareza. Evita reembolso por surpresa.
6. Comparar preços de jogos parecidos na hora e rever os valores por país, incluindo o Brasil.
7. Atualizar o aviso de uso de IA.

**Precisa de você:** decidir o preço e aprovar tudo.

**Não entra aqui:** promessa de conteúdo futuro.

**Pronto quando:** a loja aprovou a página e 5 pessoas a entenderam sem explicação.

---

### Tópico 57 — Versão candidata

**O que existe hoje:** o jogo com tudo dentro.

**Por que importa:** a pressa da última semana é a maior fonte de erro grave.

**O que precisa acontecer:** uma versão fechada, testada a partir do pacote real e aprovada pela Steam.

**Depende de:** 52, 55 e 56.

**Criar:**
- `CHANGELOG.md`
- `docs/lancamento.md` — lista de conferência
- `scripts/release.ts` — confere versão, licenças, tamanho e testes antes de gerar

**Modificar:**
- `package.json` — versão 1.0.0
- `src/ui/screens/credits.ts` — nomes e licenças finais

**Como fazer:**
1. Congelar: a partir daqui, só correção. Cada uma com motivo escrito.
2. Remover atalhos e medidores de desenvolvimento. O script confere.
3. Conferir licença de cada som, música, fonte e biblioteca.
4. Baixar pela Steam, em computador limpo, e jogar 2 partidas inteiras.
5. Testar atualização: abrir partida salva da versão anterior e da demo.
6. Enviar para análise com folga. Consultar o prazo atual.

**Não entra aqui:** qualquer novidade, por menor que seja.

**Testes:** o `check` completo, a partida automática de 3 horas e a lista de conferência.

**Pronto quando:** 2 partidas completas sem erro e a loja aprovou a versão.

---

### Tópico 58 — Lançamento na Steam

**O que existe hoje:** versão aprovada pela loja.

**Por que importa:** os primeiros dias definem quanto a loja mostra o jogo.

**O que precisa acontecer:** o jogo à venda, com alguém atento aos primeiros problemas.

**Depende de:** 57.

**Criar:**
- `docs/progresso/relatorios/lancamento.md` — vendas, reembolsos, avaliações e problemas por dia

**Modificar:** só correções graves.

**Como fazer:**
1. Escolher a data olhando lançamentos e promoções grandes. Evitar sexta-feira, para ter dias úteis depois.
2. Deixar pronta a versão anterior num ramo separado, para voltar em minutos.
3. No dia: comprar com outra conta, instalar, jogar e conferir conquista e nuvem.
4. Ler todas as avaliações negativas e agrupar por motivo.
5. Erro grave: corrigir em até 48 horas, testando a partida salva antes.
6. Responder com calma, sem discutir. Agradecer relatos de erro.
7. Não mudar o ritmo do jogo na primeira semana por causa de poucas pessoas.

**Precisa de você:** apertar o botão, publicar os avisos e responder.

**Não entra aqui:** conteúdo novo, celular.

**Pronto quando:** 7 dias passados sem erro grave aberto.

---

### Tópico 59 — APK na Play Store

**O que existe hoje:** versão de celular com toque, modelos leves e telas próprias.

**Por que importa:** abre um público novo, mas celular paga menos. Só vale depois que o PC provar o jogo.

**O que precisa acontecer:** o jogo aprovado e publicado na Play Store.

**Depende de:** 43, 45, 48 e 58.

**Criar:**
- `docs/loja/play-store.md` — textos, imagens e respostas dos formulários
- `docs/loja/privacidade.md` — política de privacidade
- `src/platform/android-billing.ts` — só se for teste grátis com compra única

**Modificar:**
- `android/` — versão, ícone e assinatura
- `src/config/edition.ts` — edição do celular
- `package.json` — `android:release`

**Como fazer:**
1. Decidir o modelo: pago ou grátis até a camada 2 com uma compra única. Sem anúncio no meio do jogo.
2. Ler as exigências atuais: conta, versão do Android, formato do pacote e período de teste com pessoas.
3. A loja costuma pedir o formato AAB. O APK serve para testar direto.
4. Guardar a chave de assinatura em 2 lugares seguros. Perder essa chave impede atualizar.
5. Pedir só as permissões necessárias. O ideal é nenhuma.
6. Testar em 5 aparelhos, por 30 minutos cada: quadros, calor, bateria, ligação e troca de aplicativo.
7. Compra: funcionar sem internet depois de feita e poder ser restaurada.

**Precisa de você:** conta, taxa, testadores e publicação.

**Não entra aqui:** iPhone, anúncios, passar partida entre PC e celular.

**Pronto quando:** 30 quadros por segundo por 30 minutos em aparelho simples e aprovação da loja.

---

### Tópico 60 — Depois do lançamento

**O que existe hoje:** jogo à venda e opiniões reais.

**Por que importa:** atualização boa mantém as vendas; atualização sem rumo consome o tempo do próximo jogo.

**O que precisa acontecer:** uma atualização útil e uma decisão clara sobre o futuro.

**Depende de:** 58.

**Criar:**
- `docs/progresso/relatorios/pos-lancamento.md` — números, pedidos e decisão
- `docs/roadmaps/lote-4.md` — só se o jogo continuar

**Modificar:** conforme os pedidos escolhidos.

**Como fazer:**
1. Juntar pedidos de avaliações, comentários e mensagens. Contar por frequência.
2. Fazer **uma** atualização com 3 a 5 pedidos comuns e pequenos.
3. Aos 30 dias, anotar vendas, reembolso, tempo médio jogado e quantos terminaram.
4. Comparar o dinheiro recebido com o trabalho de cada caminho.
5. Escolher um só: segundo mapa, modo cooperativo, consoles, celular ou jogo novo.
6. O modo cooperativo é o mais pedido neste gênero e também o mais caro: muda `sim/`, salvamento e plataforma.
7. Escrever o que faria diferente. Vale para o próximo jogo.

**Precisa de você:** a decisão.

**Não entra aqui:** começar dois caminhos ao mesmo tempo.

**Pronto quando:** a atualização saiu e o próximo passo está escrito.
