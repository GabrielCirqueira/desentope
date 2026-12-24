Chegaram 58 modelos novos: 17 ferramentas, 24 lixos e 17 montes. Leia docs/importados/modelos-lote-8.md. Só faça isto entre um tópico e outro do lote 8, nunca no meio de um. Não abra janela na minha tela.

Encaixe:

1. Confira se nenhum arquivo do zip passou por cima de um que já existia, fora o art/make_light.py. Se você tiver mudado o make_light.py, junte só a lista de limites do lote 8.
2. Registre os 58 em src/config/models.ts e acerte a contagem do make models. Rode make models.
3. Carregue só o que o jogo usa. O crowbar fica registrado e fora do carregamento.
4. Lixos: entram no sorteio da área de cada um, junto com os antigos. Quantidade total de peças, preço e resistência não mudam.
5. Montes: cada material sorteia entre todos os formatos dele. Dois iguais nunca lado a lado. Os -long ficam de lado para a calçada. Confira a colisão, a mira e a marca no lodo com o tamanho de cada um. O número de peças do monte continua o mesmo.
6. Partida salva: um monte que já existe mantém o formato antigo. Nenhuma partida pode quebrar.

Depende de tópico do lote 8 já pronto. Se ainda não estiver, faça os passos 1 a 6 agora e anote estes no tópico certo:

7. Com o 155 pronto: as versões 2 e 3 de cada ferramenta entram nos níveis 5 e 10, no lugar da cor do cabo, na mão, na barra e na barraca.
8. Com o 153 pronto: Machado na tecla 7, tirando madeira no lugar do gancho, e Marreta na 8, tirando concreto no lugar da pá.
   - Machado: cada clique é uma batida, com pausa curta. Três batidas partem a peça e ela voa em dois pedaços. A motosserra corta segurando.
   - Marreta: segurar levanta, soltar bate. Quanto mais alto, mais quebra, e nunca zero. A britadeira quebra segurando, com tremor leve que respeita a opção.
   - Os dois com 10 níveis, na barraca, com preço calculado no 158.

No fim: make check, make medir nos 3 níveis antes e depois, fotos das 8 áreas a 15 m e um commit. O tempo por quadro não pode piorar mais de 5%. Se piorar, me diga qual modelo pesa antes de cortar qualquer coisa.
