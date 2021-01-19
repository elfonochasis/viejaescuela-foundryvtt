// Import Modules
import { viejaescuela } from "./config.js";
//import {dice} from "./dice.js";
import { ViejaEscuelaActor } from "./actor/actor.js";
import { ViejaEscuelaActorSheet } from "./actor/actor-sheet.js";
import { ViejaEscuelaItem } from "./item/item.js";
import { ViejaEscuelaItemSheet } from "./item/item-sheet.js";
//import { ClassFeatures } from "./classFeatures.js";
import { registerSettings } from "./settings.js";

async function preloadHandlebarsTemplates(){
  const templatePaths = [
    "systems/viejaescuela/templates/actor/parts/actor-header.hbs",
    "systems/viejaescuela/templates/actor/parts/actor-footer.hbs",
    "systems/viejaescuela/templates/actor/parts/actor-skills.hbs",
    "systems/viejaescuela/templates/actor/parts/actor-abilities.hbs",
    "systems/viejaescuela/templates/actor/parts/actor-spells.hbs",
    "systems/viejaescuela/templates/actor/parts/actor-talents.hbs",
    "systems/viejaescuela/templates/actor/parts/actor-backgrounds.hbs",
    "systems/viejaescuela/templates/actor/parts/actor-weapons.hbs",
    "systems/viejaescuela/templates/actor/parts/actor-inventory.hbs",
    "systems/viejaescuela/templates/item/parts/item-header.hbs",
    "systems/viejaescuela/templates/item/parts/item-description.hbs",
    "systems/viejaescuela/templates/actor/parts/actor-inventory.hbs"
  ];
  
  return loadTemplates(templatePaths);
  };


Hooks.once('init', async function() {
  game.viejaescuela = {
    ViejaEscuelaActor,
    ViejaEscuelaItem
  };

  preloadHandlebarsTemplates();

  registerSettings();

  /**
   * Set an initiative formula for the system
   * @type {String}
   */
  CONFIG.Combat.initiative = {
    formula: "1d20 + @abilities.dex.mod",
    decimals: 2
  };

  CONFIG.viejaescuela = viejaescuela;
  //CONFIG.viejaescuela.classFeatures = ClassFeatures;

  // Define custom Entity classes
  CONFIG.Actor.entityClass = ViejaEscuelaActor;
  CONFIG.Item.entityClass = ViejaEscuelaItem;

  document.getElementById("logo").src="/systems/viejaescuela/assets/logo.png";

  // Register sheet application classes
  Actors.unregisterSheet("core", ActorSheet);
  Actors.registerSheet("viejaescuela", ViejaEscuelaActorSheet, { makeDefault: true });
  Items.unregisterSheet("core", ItemSheet);
  Items.registerSheet("viejaescuela", ViejaEscuelaItemSheet, { makeDefault: true });

  // If you need to add Handlebars helpers, here are a few useful examples:
  Handlebars.registerHelper("math", function (lvalue, operator, rvalue, options) {
    lvalue = parseFloat(lvalue);
    rvalue = parseFloat(rvalue);

    return {
      "+": lvalue + rvalue,
      "-": lvalue - rvalue,
      "*": lvalue * rvalue,
      "/": lvalue / rvalue,
      "%": lvalue % rvalue,
    }[operator];
  });

  Handlebars.registerHelper("contains", function (obj1, property, value, opts) {
    let bool = false;
    if (Array.isArray(obj1)) {
      bool = obj1.some((e) => e[property] === value);
    } else if (typeof obj1 === "object") {
      bool = Object.keys(obj1).some(function (k) {
        return obj1[k][property] === value;
      });
    } else if (typeof obj1 === "string") {
      return obj1.includes(property);
    }

    if (bool) {
      return opts.fn(this);
    } else {
      return opts.inverse(this);
    }
  }); 

  // Register Handlebars utilities
  Handlebars.registerHelper("json", JSON.stringify);

  // Allows {if X = Y} type syntax in html using handlebars
  Handlebars.registerHelper("iff", function (a, operator, b, opts) {
    var bool = false;
    switch (operator) {
      case "==":
        bool = a == b;
        break;
      case "===":
          bool = a === null;
          break;
      case "!==":
            bool = a !== null;
            break;
      case ">":
        bool = a > b;
        break;
      case "<":
        bool = a < b;
        break;
      case "!=":
        bool = a != b;
        break;
      case "contains":
        if (a && b) {
          bool = a.includes(b);
        } else {
          bool = false;
        }
        break;
      default:
        throw "Unknown operator " + operator;
    }

    if (bool) {
      return opts.fn(this);
    } else {
      return opts.inverse(this);
    }
  });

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

  Handlebars.registerHelper('enrich', function(str) {
    return TextEditor.enrichHTML(str);
  });

  Handlebars.registerHelper("times", function (n, content){
    let result = "";
    for (let i=0;i <n; ++i){
      result += content.fn(i);
  }
    return result;
  });

});