// Os modelos que a reabertura usa.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { CONSERTOS } from '#configuracao/reabertura/consertos';
import { LOJAS } from '#configuracao/reabertura/lojas';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import { pegarModelosDoMorador } from '#desenho/moradores/moradores';
import { pegarModelosDoPortal } from '#desenho/regioes/portoes';

/** Os modelos que este desenho pede, para a carga da abertura. */
export function pegarModelosDaReabertura(): NomeDoModelo[] {
  return [
    'shop-closed',
    'fence-gate',
    'cone',
    'wheelbarrow',
    ...pegarModelosDoMorador(),
    ...CONSERTOS.flatMap((conserto) => [conserto.quebrado, conserto.inteiro]),
    'tree',
    'car',
    'man',
    'grandma',
    'kid',
    ...LOJAS.map((loja) => loja.aberto),
    ...pegarModelosDoPortal(),
  ];
}

/** As fachadas do mapa que viram peças soltas, para o mapa não as juntar nos blocos. */
export function itensDaFachadaDaLoja(): typeof BASE_DA_PRACA.items {
  return LOJAS.flatMap((loja) =>
    BASE_DA_PRACA.items.filter(
      (item) =>
        item.model.includes('building-shop') &&
        item.position[0] === loja.x &&
        item.position[2] === loja.z,
    ),
  );
}
