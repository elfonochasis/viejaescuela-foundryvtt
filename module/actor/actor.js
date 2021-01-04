/**
 * Extend the base Actor entity by defining a custom roll data structure which is ideal for the Simple system.
 * @extends {Actor}
 */
export class ViejaEscuelaActor extends Actor {
  /**
   * Augment the basic actor data with additional dynamic data.
   */

  prepareData() {
    super.prepareData();

    const actorData = this.data;

    this._prepareCharacterData(actorData);
    // Make separate methods for each Actor type (character, npc, etc.) to keep
    // things organized.
    //if (actorData.type === 'character') this._prepareCharacterData(actorData);
  }

  /**
   * Prepare Character type specific data
   */
  _prepareCharacterData(actorData) {
    const data = actorData.data;
    const type = actorData.type;

    let actorRaces = actorData.items.filter((i) => i.type == "race");
    if (actorRaces.length > 0) data.race = actorRaces[0].name;
    let actorClasses = actorData.items.filter((i) => i.type == "class");
    if (actorClasses.length > 0) data.class = actorClasses[0].name;

    const gameSkills = "ViejaEscuela.Games." + data.gameID + ".skills.";
    for (let [key, skill] of Object.entries(data.skills)) {
      skill.label = game.i18n.localize(gameSkills + key);
    }

    const gameAbilities = "ViejaEscuela.Games." + data.gameID + ".abilities.";
    for (let [key, ability] of Object.entries(data.abilities)) {
      ability.label = game.i18n.localize(gameAbilities + key);
    }

    // Loop through ability scores, and add their modifiers to our sheet output.
    switch (type) {
      case "Vieja Escuela":
        for (let [key, ability] of Object.entries(data.abilities)) {
          // Calculate the modifier using d20 rules.
          //ability.mod = Math.floor((ability.value - 10) / 2);
          if (ability.value <= 3) {
            ability.mod = -2;
          } else if (4 <= ability.value && ability.value <= 6) {
            ability.mod = -1;
          } else if (7 <= ability.value && ability.value <= 14) {
            ability.mod = 0;
          } else if (15 <= ability.value && ability.value <= 17) {
            ability.mod = 1;
          } else {
            ability.mod = 2;
          }
        }
        break;
      case "Zombies":
      case "Cyberpunk":
      case "Péplum":
        for (let [key, ability] of Object.entries(data.abilities)) {
          // Calculate the modifier using d20 rules.
          //ability.mod = Math.floor((ability.value - 10) / 2);
          if (ability.value <= 3) {
            ability.mod = -3;
          } else if (4 <= ability.value && ability.value <= 6) {
            ability.mod = -2;
          } else if (7 <= ability.value && ability.value <= 8) {
            ability.mod = -1;
          } else if (9 <= ability.value && ability.value <= 12) {
            ability.mod = 0;
          } else if (13 <= ability.value && ability.value <= 15) {
            ability.mod = 1;
          } else if (16 <= ability.value && ability.value <= 17) {
            ability.mod = 2;
          } else if (18 <= ability.value && ability.value <= 19) {
            ability.mod = 3;
          } else {
            ability.mod = 3;
          }
        }
        break;
      case "Nuestro Último Verano":
      case "Japón Feudal":
      case "Vieja Ciudad":
        for (let [key, ability] of Object.entries(data.abilities)) {
          // Calculate the modifier using d20 rules.
          //ability.mod = Math.floor((ability.value - 10) / 2);
          if (ability.value <= 3) {
            ability.mod = -3;
          } else if (4 <= ability.value && ability.value <= 5) {
            ability.mod = -2;
          } else if (6 <= ability.value && ability.value <= 8) {
            ability.mod = -1;
          } else if (9 <= ability.value && ability.value <= 12) {
            ability.mod = 0;
          } else if (13 <= ability.value && ability.value <= 15) {
            ability.mod = 1;
          } else if (16 <= ability.value && ability.value <= 17) {
            ability.mod = 2;
          } else {
            ability.mod = 3;
          }
        }
        break;
      case "Salvaje Oeste":
      case "Vieja Estrella":
        for (let [key, ability] of Object.entries(data.abilities)) {
          // Calculate the modifier using d20 rules.
          //ability.mod = Math.floor((ability.value - 10) / 2);
          if (ability.value <= 3) {
            ability.mod = -2;
          } else if (4 <= ability.value && ability.value <= 6) {
            ability.mod = -1;
          } else if (7 <= ability.value && ability.value <= 14) {
            ability.mod = 0;
          } else if (15 <= ability.value && ability.value <= 17) {
            ability.mod = 1;
          } else if (18 <= ability.value) {
            ability.mod = 2;
          }
        }
        break;
      case "¡Arrr!":
        for (let [key, ability] of Object.entries(data.abilities)) {
          // Calculate the modifier using d20 rules.
          //ability.mod = Math.floor((ability.value - 10) / 2);
          if (3 <= ability.value && ability.value <= 5) {
            ability.mod = -2;
          } else if (6 <= ability.value && ability.value <= 8) {
            ability.mod = -1;
          } else if (9 <= ability.value && ability.value <= 12) {
            ability.mod = 0;
          } else if (13 <= ability.value && ability.value <= 15) {
            ability.mod = 1;
          } else if (16 <= ability.value && ability.value <= 18) {
            ability.mod = 2;
          }
        }
        break;
    }
  }
}
