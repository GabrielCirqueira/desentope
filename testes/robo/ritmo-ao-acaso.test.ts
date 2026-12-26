// A praça comprando sem critério.
import { conferirPraca } from './conferir-ritmo';
import { comprarNoSorteio } from './estrategias';

conferirPraca('compra ao acaso', 'easy', comprarNoSorteio(1));
