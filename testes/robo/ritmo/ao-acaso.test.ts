// A praça comprando sem critério.

import { comprarNoSorteio } from '../estrategias';
import { conferirPraca } from './conferir-ritmo';

conferirPraca('compra ao acaso', 'easy', comprarNoSorteio(1));
