// Entry point: assemble the four scenes and open the atelier.
// A ?shot= parameter stages a frozen mid-hunt frame for screenshots.

import { bakeryScene, clockmakerScene } from './scenes-indoors.js';
import { glasshouseScene, tramScene } from './scenes-outdoors.js';
import { Hunt } from './hunt.js';

const scenes = [bakeryScene, clockmakerScene, glasshouseScene, tramScene];
const hunt = new Hunt(scenes);

const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'bakery') {
  hunt.stage({ scene: 0, found: 4, timeLeft: 104, score: 575, lens: { x: 500, y: 318, side: 'right' } });
} else if (shot === 'clockmaker') {
  hunt.stage({ scene: 1, found: 5, timeLeft: 118, score: 750, hint: true });
} else if (shot === 'glasshouse') {
  hunt.stage({ scene: 2, found: 6, timeLeft: 96, score: 925, lens: { x: 176, y: 238, side: 'left' } });
} else if (shot === 'tram') {
  hunt.stage({ scene: 3, found: 5, timeLeft: 132, score: 800, hint: true });
}
window.__shotReady = true;
