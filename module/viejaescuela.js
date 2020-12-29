// Import Modules
import {ve} from "./config.js";
//import {dice} from "./dice.js";
import { ViejaEscuelaActor } from "./actor/actor.js";
import { ViejaEscuelaActorSheet } from "./actor/actor-sheet.js";
import { ViejaEscuelaItem } from "./item/item.js";
import { ViejaEscuelaItemSheet } from "./item/item-sheet.js";


async function preloadHandlebarsTemplates(){
  const templatePaths = [
    "systems/viejaescuela/templates/actor/actor-header.hbs",
    "systems/viejaescuela/templates/actor/actor-footer.hbs",
    "systems/viejaescuela/templates/actor/actor-skills.hbs",
    "systems/viejaescuela/templates/actor/actor-abilities.hbs",
    "systems/viejaescuela/templates/actor/actor-body.hbs",
    "systems/viejaescuela/templates/actor/actor-npc.hbs",
    "systems/viejaescuela/templates/actor/actor-traits.hbs",
    "systems/viejaescuela/templates/item/item-header.hbs",
  ];
  
  return loadTemplates(templatePaths);
  };


Hooks.once('init', async function() {
  game.viejaescuela = {
    ViejaEscuelaActor,
    ViejaEscuelaItem
  };

  preloadHandlebarsTemplates();
  /**
   * Set an initiative formula for the system
   * @type {String}
   */
  CONFIG.Combat.initiative = {
    formula: "1d20 + @abilities.dex.mod",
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

  Handlebars.registerHelper("times", function (n, content){
    let result = "";
    for (let i=0;i <n; ++i){
      result += content.fn(i);
  }
    return result;
  });

});