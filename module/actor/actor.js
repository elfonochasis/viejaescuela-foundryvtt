import { d20Roll, damageRoll } from "../dice.js";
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

    !data.protectedGameID ? data.gameID = game.settings.get("viejaescuela","gameID") : data.gameID;

    var actorRaces = actorData.items.filter((i) => i.type == "race");
    if (actorRaces.length > 0) data.race = actorRaces[0].name;
    var actorClasses = actorData.items.filter((i) => i.type == "class");
    if (actorClasses.length > 0) data.class = actorClasses[0].name;

    const gameSkills = "ViejaEscuela.Games." + data.gameID + ".skills.";
    for (var [key, skill] of Object.entries(data.skills)) {
      skill.label = game.i18n.localize(gameSkills + key);
    }

    const gameAbilities = "ViejaEscuela.Games." + data.gameID + ".abilities.";
    for (var [key, ability] of Object.entries(data.abilities)) {
      ability.label = game.i18n.localize(gameAbilities + key);
    }

    // Loop through ability scores, and add their modifiers to our sheet output.
    switch (data.gameID) {
      case "ve":
        for (var [key, ability] of Object.entries(data.abilities)) {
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
      case "zombies":
      case "cyberpunk":
      case "peplum":
        for (var [key, ability] of Object.entries(data.abilities)) {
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
      case "nuv":
      case "japon":
      case "Vieja Ciudad":
        for (var [key, ability] of Object.entries(data.abilities)) {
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
        for (var [key, ability] of Object.entries(data.abilities)) {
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
        for (var [key, ability] of Object.entries(data.abilities)) {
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

  /**
   * Roll a Skill Check
   * Prompt the user for input regarding Advantage/Disadvantage and any Situational Bonus
   * @param {string} skillId      The skill id (e.g. "ins")
   * @param {Object} options      Options which configure how the skill check is rolled
   * @return {Promise<Roll>}      A Promise which resolves to the created Roll instance
   */
  rollSkill(skillId, options = {}) {
    const skl = this.data.data.skills[skillId];
    //const bonuses = getProperty(this.data.data, "bonuses.abilities") || {};

    // Compose roll parts and data
    const parts = ["@skill"];
    const data = { skill: skl.value };

    // Ability test bonus
    // if ( bonuses.check ) {
    //   data["checkBonus"] = bonuses.check;
    //   parts.push("@checkBonus");S
    // }

    // Skill check bonus
    // if ( bonuses.skill ) {
    //   data["skillBonus"] = bonuses.skill;
    //   parts.push("@skillBonus");
    // }

    // Add provided extra roll parts now because they will get clobbered by mergeObject below
    if (options.parts?.length > 0) {
      parts.push(...options.parts);
    }

    // Reliable Talent applies to any skill check we have full or better proficiency in
    // const reliableTalent = (skl.value >= 1 && this.getFlag("dnd5e", "reliableTalent"));

    // Roll and return
    const rollData = mergeObject(options, {
      parts: parts,
      data: data,
      title: game.i18n.format("ViejaEscuela.Roll.SkillPromptTitle", {
        skill: skl.label,
      }),
      //halflingLucky: this.getFlag("dnd5e", "halflingLucky"),
      //reliableTalent: reliableTalent,
      messageData: {},
    });
    rollData.speaker =
      options.speaker || ChatMessage.getSpeaker({ actor: this });
    return d20Roll(rollData);
  }

  /* -------------------------------------------- */

  /**
   * Roll an Ability Test
   * Prompt the user for input regarding Advantage/Disadvantage and any Situational Bonus
   * @param {String} abilityId    The ability ID (e.g. "str")
   * @param {Object} options      Options which configure how ability tests are rolled
   * @return {Promise<Roll>}      A Promise which resolves to the created Roll instance
   */
  rollAbility(abilityId, options = {}) {
    const abl = this.data.data.abilities[abilityId];
    const label = abl.label;

    // Construct parts
    const parts = ["@mod"];
    const data = { mod: abl.mod };

    // Add global actor bonus
    // const bonuses = getProperty(this.data.data, "bonuses.abilities") || {};
    // if ( bonuses.check ) {
    //   parts.push("@checkBonus");
    //   data.checkBonus = bonuses.check;
    // }

    // Add provided extra roll parts now because they will get clobbered by mergeObject below
    if (options.parts?.length > 0) {
      parts.push(...options.parts);
    }

    // Roll and return
    const rollData = mergeObject(options, {
      parts: parts,
      data: data,
      title: game.i18n.format("ViejaEscuela.Roll.AbilityPromptTitle", {
        ability: label,
      }),
      //halflingLucky: feats.halflingLucky,
      //messageData: {"flags.dnd5e.roll": {type: "ability", abilityId }}
    });
    rollData.speaker =
      options.speaker || ChatMessage.getSpeaker({ actor: this });
    return d20Roll(rollData);
  }

  /* -------------------------------------------- */
  /**
   * Extend and override the sheet header buttons
   * @override
   */
  _getHeaderButtons() {
    let buttons = super._getHeaderButtons();

    // Token Configuration
    const canConfigure = game.user.isGM || this.actor.owner;
    if (this.options.editable && canConfigure) {
      buttons = [
        {
          label: game.i18n.localize("OSE.dialog.tweaks"),
          class: "configure-actor",
          icon: "fas fa-code",
          onclick: (ev) => this._onConfigureActor(ev),
        },
      ].concat(buttons);
    }
    return buttons;
  }
}
