// Junta o que dá cara de feira à rua: placas, arco, barracas velhas e lâmpadas.
import type { Group } from 'three';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarBarracasVelhas } from '#desenho/feira/barracas-velhas';
import { criarLampadasDasBarracas } from '#desenho/feira/lampadas-das-barracas';
import { criarPlacasDaRua } from '#desenho/feira/placas-da-rua';
import type { EstadoDoJogo } from '#regras/partida/estado';

export function criarRuaDaFeira(grupo: Group, modelos: AcervoDeModelos) {
  const placas = criarPlacasDaRua(grupo);
  const velhas = criarBarracasVelhas(grupo, modelos);
  const lampadas = criarLampadasDasBarracas(grupo);
  return {
    atualizar(estado: EstadoDoJogo, dt: number): void {
      velhas.atualizar(estado, dt);
      lampadas.atualizar(estado);
    },
    dispose(): void {
      placas.dispose();
      lampadas.dispose();
    },
  };
}
