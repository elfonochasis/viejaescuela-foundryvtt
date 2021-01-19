/**
 * Extend the basic Item with some very simple modifications.
 * @extends {Item}
 */
export class ViejaEscuelaItem extends Item {

  prepareData() {
    super.prepareData();    
    // Get the Item's data
    const itemData = this.data;
    const actorData = this.actor ? this.actor.data : {};
    const data = itemData.data;
    
    
    !data.protectedGameID ? data.gameID = game.settings.get("viejaescuela","gameID") : data.gameID;

    var imgURL = "/systems/viejaescuela/assets/default/" + data.gameID + "/" + itemData.type + ".svg" ;

    // TO DO: Avoid 404 error
    srcExists(imgURL).then(ev => {ev == true ? itemData.img = imgURL : itemData.img = CONST.DEFAULT_TOKEN});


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
