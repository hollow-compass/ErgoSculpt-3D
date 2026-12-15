/**
 * Les 10 variantes de `rebuild3DModel()` (5 zones × 2 modes), sorties de `src/app.js`.
 *
 * Module pur : aucune lecture de `state`, `document` ou `window`. Tout ce qui vient de
 * l'application (matériaux, outils d'ajout au groupe, cotes calculées) arrive par `ctx`,
 * et les poses d'usage sont écrites dans `ctx.pose`.
 *
 * Les corps sont déplacés **tels quels** : l'ordre d'ajout des maillages et les cotes sont
 * observés par les empreintes de `tests/variant-smoke.test.js`.
 */
import { neckSelf, neckPartner } from './variants/neck.js';
import { shouldersSelf, shouldersPartner } from './variants/shoulders.js';
import { lumbarSelf, lumbarPartner } from './variants/lumbar.js';
import { footSelf, footPartner } from './variants/foot.js';
import { legsSelf, legsPartner } from './variants/legs.js';

export { neckSelf, neckPartner } from './variants/neck.js';
export { shouldersSelf, shouldersPartner } from './variants/shoulders.js';
export { lumbarSelf, lumbarPartner } from './variants/lumbar.js';
export { footSelf, footPartner } from './variants/foot.js';
export { legsSelf, legsPartner } from './variants/legs.js';
export { buildLegHollowTubeGeometry, buildLegEyeGeometry } from './variants/leg-parts.js';


/** Variantes disponibles, indexées `zone/mode` comme l'état de l'application. */
export const VARIANTS = {
  'neck/self': neckSelf,
  'neck/partner': neckPartner,
  'shoulders/self': shouldersSelf,
  'shoulders/partner': shouldersPartner,
  'lumbar/self': lumbarSelf,
  'lumbar/partner': lumbarPartner,
  'foot/self': footSelf,
  'foot/partner': footPartner,
  'legs/self': legsSelf,
  'legs/partner': legsPartner
};
