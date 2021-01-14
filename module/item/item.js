/**
 * Extend the basic Item with some very simple modifications.
 * @extends {Item}
 */

export class ViejaEscuelaItem extends Item {
  /**
   * Augment the basic Item data model with additional dynamic data.
   */
  prepareData() {
    // Set default image
    let img = CONST.DEFAULT_TOKEN;

    switch (this.data.type) {
      case "spell":
        img = "/systems/viejaescuela/assets/default/spell.svg";
        break;
      case "ability":
        img = "/systems/viejaescuela/assets/default/ability.svg";
        break;
      case "class":
        img = "/systems/viejaescuela/assets/default/class.svg";
        break;
      case "race":
        img = "/systems/viejaescuela/assets/default/race.svg";
        break;
      case "background":
        img = "/systems/viejaescuela/assets/default/background.svg";
        break;
      case "talent":
        img = "/systems/viejaescuela/assets/default/talent.svg";
        break;
      case "equipment":
        img = "/systems/viejaescuela/assets/default/armor.svg";
        break;
      case "weapon":
        img = "/systems/viejaescuela/assets/default/weapon.svg";
        break;
      case "consumable":
        img = "/systems/viejaescuela/assets/default/consumable.svg";
        break;
    }
    if (!this.data.img) this.data.img = img;

    super.prepareData();

    // Get the Item's data
    const itemData = this.data;
    const actorData = this.actor ? this.actor.data : {};
    const data = itemData.data;

    if (itemData.type === "class") {
      recoverMods();
    }
  }

  /* -------------------------------------------- */

  /**
   * Does the Item implement an attack roll as part of its usage
   * @type {boolean}
   */
  get hasAttack() {
    return ["mwak", "rwak", "msak", "rsak"].includes(this.data.data.actionType);
  }

  /* -------------------------------------------- */

  /**
   * Does the Item implement an attack roll as part of its usage
   * @type {boolean}
   */
  get recoverMods() {
    className = this.data.Name.toLowerCase();

    const clsConfig = CONFIG.ve.classFeatures[className];
    if (!clsConfig) return [];

    return ["mwak", "rwak", "msak", "rsak"].includes(this.data.data.actionType);
  }
}
