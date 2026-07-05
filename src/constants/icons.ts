/**
 * Registre central des icônes de l'app — seul endroit qui importe Font Awesome.
 *
 * Actuellement : Font Awesome Free (solid).
 *
 * Pour passer au pack Whiteboard (Pro+, https://fontawesome.com/icons/packs/whiteboard) :
 * 1. Créer un Kit sur fontawesome.com contenant le pack Whiteboard.
 * 2. Configurer le token dans ~/.npmrc puis `npm install @awesome.me/kit-<KIT_CODE>`.
 * 3. Remplacer l'import ci-dessous par celui du kit, par ex. :
 *    `import { faTrashCan, ... } from '@awesome.me/kit-<KIT_CODE>/icons/whiteboard/semibold';`
 * Rien d'autre à changer : toute l'app consomme ce registre.
 */
import {
  faChevronLeft,
  faChevronRight,
  faCrown,
  faDiamond,
  faHandHoldingHand,
  faHeart,
  faMoon,
  faPen,
  faTrashCan,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

export const icons = {
  chevronLeft: faChevronLeft,
  chevronRight: faChevronRight,
  crown: faCrown,
  dealer: faHandHoldingHand,
  delete: faTrashCan,
  edit: faPen,
  close: faXmark,
  // Logos des jeux
  papayoo: faDiamond,
  belote: faHeart,
  tarot: faMoon,
} as const;
