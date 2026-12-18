// Loads the browser game modules into Node, in the same order index.html
// loads them, so tests and screenshot export drive the real game code.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('../game/js/cards.js');
require('../game/js/ai.js');
require('../game/js/engine.js');
require('../game/js/art.js');
require('../game/js/render.js');
export const PP = globalThis.PanelPanic;
