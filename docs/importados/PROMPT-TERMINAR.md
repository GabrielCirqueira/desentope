# Como fazer o Claude Code ir até o fim

## Uma vez só

1. Extraia este zip na pasta do projeto.
2. Num terminal comum, na pasta do projeto, **fora** do Claude Code:

   ```
   python3 scripts/falta.py ligar
   ```

3. Feche o Claude Code e abra de novo, em modo automático. Os ganchos só valem numa sessão nova.
4. Cole a linha abaixo inteira:

```
/goal A saída mais recente de `python3 scripts/falta.py` nesta conversa mostra "ABERTOS: 0" e a tag pronto-para-jogar foi enviada. Para chegar lá: leia docs/DECISOES-DO-DONO.md e docs/FALTA.md, guarde num commit o que estiver solto e faça um item por vez, na ordem, cada um inteiro (regra, desenho, movimento, som, texto e partida salva), com prova olhada, marcado por `python3 scripts/falta.py feito <item>`, com commit e envio. Não pergunte nada, não escreva resumo entre os itens e não deixe nada em parte: toda dúvida já tem resposta nas decisões, e o que faltar é escolher o mais simples e anotar. Tudo na lista é possível, inclusive o que antes parecia depender do dono. Item difícil não torna a meta impossível: use `travado` depois de três tentativas diferentes e siga.
```

Se aparecer que `/goal` não existe, o Claude Code está antigo (precisa da 2.1.139 ou mais nova). Atualize com `claude update`, ou cole o mesmo texto sem o `/goal`: a trava sozinha já segura.

## Durante

| Quero | Faço |
|---|---|
| Ver quanto falta | `python3 scripts/falta.py` em outro terminal |
| Interromper agora | Esc |
| Deixar ele parar sozinho | `python3 scripts/falta.py pausar` |
| Voltar | `python3 scripts/falta.py continuar` e mande "continue" |
| A sessão caiu ou acabou o limite | `claude --continue` e mande "continue" |
| Desligar tudo no fim | `python3 scripts/falta.py desligar` |
