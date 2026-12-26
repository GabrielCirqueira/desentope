// Guarda no computador da pessoa um resumo da partida a cada 5 minutos.
import type { Jogo } from '#aplicacao/ciclo/jogo';
import { IDS_DA_MELHORIA } from '#configuracao/comercio/melhorias';
import { AMOSTRAS } from '#configuracao/partida/amostras';
import type { AmostraNoArquivo } from '#plataforma/partida-salva/formato';
import { escreverComSeguranca, lerComSeguranca, type Plataforma } from '#plataforma/plataforma';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarPecasDaPartida } from '#regras/partida/progresso';

const CHAVE_DAS_AMOSTRAS = 'samples.v1';

/** Uma amostra a cada 5 minutos de jogo, no armazenamento local. Nada sai do computador. */
export function criarAmostrador(plataforma: Plataforma, jogo: Jogo): void {
  let lista: AmostraNoArquivo[] = [];
  let proximo = AMOSTRAS.intervaloEmSegundos;
  const carregado = lerComSeguranca(plataforma, CHAVE_DAS_AMOSTRAS).then((texto) => {
    try {
      const interpretado: unknown = texto ? JSON.parse(texto) : [];
      if (Array.isArray(interpretado))
        lista = interpretado.slice(-AMOSTRAS.quantidadeDeMaximos) as AmostraNoArquivo[];
    } catch (erro) {
      console.warn('As amostras de ritmo estavam quebradas e foram descartadas.', erro);
    }
  });
  const quadro = (estado: EstadoDoJogo): void => {
    // Partida nova (o relógio voltou): recomeça a contar.
    if (estado.segundosJogados < proximo - AMOSTRAS.intervaloEmSegundos)
      proximo = AMOSTRAS.intervaloEmSegundos;
    if (estado.segundosJogados < proximo) return;
    proximo += AMOSTRAS.intervaloEmSegundos;
    const niveis: Record<string, number> = {};
    for (const id of IDS_DA_MELHORIA) niveis[id] = estado.niveis[id];
    lista.push({
      minute: Math.round(estado.segundosJogados / 60),
      dirtLeft: pegarPecasDaPartida(estado),
      money: estado.dinheiro,
      levels: niveis,
    });
    lista = lista.slice(-AMOSTRAS.quantidadeDeMaximos);
    const texto = JSON.stringify(lista);
    carregado
      .then(() => escreverComSeguranca(plataforma, CHAVE_DAS_AMOSTRAS, texto))
      .catch((erro: unknown) => console.warn(erro));
  };
  // Eventos chegam o tempo todo ao jogar; o relógio da partida é o que decide quando amostrar.
  jogo.canal.escutar(() => quadro(jogo.estado));
}
