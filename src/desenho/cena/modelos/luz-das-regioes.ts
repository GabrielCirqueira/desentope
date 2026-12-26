// A luz gravada da praça e das regiões já abertas.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { carregarLuzGravada, type LuzGravada } from '#desenho/ambiente/luz-gravada';

/** A da praça vem com o primeiro modelo. */
export function criarLuzDasRegioes() {
  const gravadas = new Map<IdDaRegiao, LuzGravada>();
  let pendente: Promise<LuzGravada> | null = null;
  return {
    da: (regiao: IdDaRegiao): LuzGravada | undefined => gravadas.get(regiao),
    async daPraca(): Promise<LuzGravada> {
      pendente ??= carregarLuzGravada();
      const gravada = await pendente;
      gravadas.set('plaza', gravada);
      return gravada;
    },
    async carregar(regiao: IdDaRegiao): Promise<void> {
      if (!gravadas.has(regiao)) gravadas.set(regiao, await carregarLuzGravada(`light-${regiao}`));
    },
    dispose(): void {
      for (const gravada of gravadas.values()) gravada.floor.dispose();
      gravadas.clear();
    },
  };
}
