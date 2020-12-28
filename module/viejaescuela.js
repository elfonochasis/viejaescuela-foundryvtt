// Import Modules
import {ve} from "./config.js";
import { ViejaEscuelaActor } from "./actor/actor.js";
import { ViejaEscuelaActorSheet } from "./actor/actor-sheet.js";
import { ViejaEscuelaItem } from "./item/item.js";
import { ViejaEscuelaItemSheet } from "./item/item-sheet.js";

Hooks.once('init', async function() {

  game.viejaescuela = {
    ViejaEscuelaActor,
    ViejaEscuelaItem
  };

  /**
   * Set an initiative formula for the system
   * @type {String}
   */
  CONFIG.Combat.initiative = {
    formula: "1d20",
    decimals: 2
  };

  CONFIG.ve = ve;

  // Define custom Entity classes
  CONFIG.Actor.entityClass = ViejaEscuelaActor;
  CONFIG.Item.entityClass = ViejaEscuelaItem;

  // Register sheet application classes
  Actors.unregisterSheet("core", ActorSheet);
  Actors.registerSheet("viejaescuela", ViejaEscuelaActorSheet, { makeDefault: true });
  Items.unregisterSheet("core", ItemSheet);
  Items.registerSheet("viejaescuela", ViejaEscuelaItemSheet, { makeDefault: true });

  // If you need to add Handlebars helpers, here are a few useful examples:
  Handlebars.registerHelper('concat', function() {
    var outStr = '';
    for (var arg in arguments) {
      if (typeof arguments[arg] != 'object') {
        outStr += arguments[arg];
      }
    }
    return outStr;
  });

  Handlebars.registerHelper('toLowerCase', function(str) {
    return str.toLowerCase();
  });
});