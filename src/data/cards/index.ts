import type { Card } from '../schema';
import beliefs from './beliefs';
import dating from './dating';
import deep from './deep';
import friends from './friends';
import fun from './fun';
import futures from './futures';
import house from './house';
import money from './money';
import origins from './origins';
import stages from './stages';
import taste from './taste';
import work from './work';

/** Every card, in category order. Add a new category file here. */
export const ALL_CARDS: Card[] = [
  ...friends,
  ...fun,
  ...deep,
  ...dating,
  ...origins,
  ...work,
  ...beliefs,
  ...stages,
  ...house,
  ...taste,
  ...money,
  ...futures,
];
