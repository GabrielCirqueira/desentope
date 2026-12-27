// As barracas velhas entre os lugares vazios: tortas na lama, endireitam quando a área fica limpa.
// Fora dos lotes de propósito: assim a lama do chão em volta também aparece pintada nelas.
import { Group, type Object3D } from 'three';
import { BARRACAS_VELHAS, TORTA } from '#configuracao/feira/rua-da-feira';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { ehAreaLimpa } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** De 1 (torta) a 0 (no prumo), passando um pouco do outro lado no meio do caminho. */
function quantoTorta(parte: number): number {
  const resto = 1 - parte;
  return resto * resto - Math.sin(parte * Math.PI) * TORTA.passaDoPrumo * parte;
}

function posar(modelo: Object3D, lado: number, parte: number): void {
  const torta = quantoTorta(parte);
  modelo.rotation.z = lado * TORTA.tomboEmRadianos * torta;
  modelo.rotation.x = -TORTA.inclinacaoEmRadianos * torta;
  modelo.position.y = -TORTA.afundadaEmMetros * Math.max(0, torta);
}

export function criarBarracasVelhas(grupo: Group, modelos: AcervoDeModelos) {
  const { terreno } = dadosDaRegiao('market');
  const barracas = BARRACAS_VELHAS.map(({ modelo: nome, x, z, giro, area, lado }) => {
    const suporte = new Group();
    suporte.position.set(x, terreno.alturaEm(x, z) ?? 0, z);
    suporte.rotation.y = giro;
    const modelo = modelos.pegarModeloDaLuz(nome).clone();
    suporte.add(modelo);
    grupo.add(suporte);
    posar(modelo, lado, 0);
    return { modelo, area, lado, parte: 0 };
  });
  // Partida aberta com a área já limpa: a barraca aparece no prumo, sem repetir o movimento.
  let carregado: EstadoDoJogo['alvos'] | null = null;
  return {
    atualizar(estado: EstadoDoJogo, dt: number): void {
      const fresco = carregado !== estado.alvos;
      carregado = estado.alvos;
      for (const barraca of barracas) {
        const alvo = ehAreaLimpa(estado, barraca.area) ? 1 : 0;
        if (barraca.parte === alvo) continue;
        const passo = dt / TORTA.endireitarEmSegundos;
        barraca.parte = fresco || alvo === 0 ? alvo : Math.min(1, barraca.parte + passo);
        posar(barraca.modelo, barraca.lado, barraca.parte);
      }
    },
  };
}
