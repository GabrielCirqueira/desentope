// Baixa os modelos e a luz de um nível de imagem, para abrir o jogo ou trocar de nível nele.
import { modelosDaLuz, modelosPrincipais } from '#aplicacao/abertura/modelos-usados';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { pegarModelosDaRegiao } from '#desenho/regioes/regiao';

/** `regioes` são as de fora da praça que já precisam estar prontas. */
export async function carregarModelosDoNivel(
  modelos: AcervoDeModelos,
  regioes: readonly IdDaRegiao[],
  aoProgresso: (proporcao: number) => void,
): Promise<void> {
  const adiante = regioes.flatMap((regiao) => pegarModelosDaRegiao(regiao));
  await modelos.carregar(modelosPrincipais(), (parte) => aoProgresso(parte * 0.8));
  await modelos.carregarLuz([...modelosDaLuz(), ...adiante], (parte) =>
    aoProgresso(0.8 + parte * 0.2),
  );
  for (const regiao of regioes) await modelos.carregarRegiao(regiao, pegarModelosDaRegiao(regiao));
}
