// Junta os textos em português, na ordem de sempre. Um arquivo por assunto em `pt-BR/`.

import { textosDaAjuda } from '#textos/pt-BR/ajuda';
import { textosDasOpcoes } from '#textos/pt-BR/avisos-e-opcoes';
import { textosDaBarraca } from '#textos/pt-BR/barraca';
import { textosDoFinal } from '#textos/pt-BR/brinquedos-e-final';
import { textosDosConsertos } from '#textos/pt-BR/consertos-e-lojas';
import { textosDaEntrada } from '#textos/pt-BR/entrada';
import { textosDasFerramentas } from '#textos/pt-BR/ferramentas-e-raros';
import { textosDoMenu } from '#textos/pt-BR/menu-e-pausa';
import { textosDaMira } from '#textos/pt-BR/mira';
import { textosDasMissoes } from '#textos/pt-BR/missoes';
import { textosDosPedidos } from '#textos/pt-BR/moradores-e-pedidos';
import { textosDoPainel } from '#textos/pt-BR/painel';
import { textosDoProgresso } from '#textos/pt-BR/progresso';
import { textosDasRegioes } from '#textos/pt-BR/regioes-e-mapa';

export const ptBR = {
  ...textosDaEntrada,
  ...textosDasFerramentas,
  ...textosDaBarraca,
  ...textosDoPainel,
  ...textosDaMira,
  ...textosDosConsertos,
  ...textosDosPedidos,
  ...textosDasMissoes,
  ...textosDasRegioes,
  ...textosDoMenu,
  ...textosDoProgresso,
  ...textosDoFinal,
  ...textosDasOpcoes,
  ...textosDaAjuda,
} as const;
