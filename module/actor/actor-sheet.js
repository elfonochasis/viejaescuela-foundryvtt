/**
 * Extend the basic ActorSheet with some very simple modifications
 * @extends {ActorSheet}
 */
export class ViejaEscuelaActorSheet extends ActorSheet {

  /** @override */
  static get defaultOptions() {
    return mergeObject(super.defaultOptions, {
      classes: ["viejaescuela", "sheet", "actor"],
      template: "systems/viejaescuela/templates/actor/actor-sheet.html",
      width: 600,
      height: 800,
      tabs: [{ navSelector: ".sheet-tabs", contentSelector: ".sheet-body", initial: "main" }]
    });
    
  }

  /* -------------------------------------------- */
  /** @override */
  // get template() {
  //   const path = "systems/viejaescuela/templates/actor";
  //   // Return a single sheet for all item types.
  //   //return `${path}/item-sheet.html`;
  //   // Alternatively, you could use the following return statement to do a
  //   // unique item sheet by type, like `weapon-sheet.html`.

  //   return `${path}/${this.actor.data.type}-sheet.html`;
  // }

  /** @override */
  getData() {
    const data = super.getData();

    data.config = CONFIG.ve;

    data.dtypes = ["String", "Number", "Boolean"];
    for (let attr of Object.values(data.data.attributes)) {
      attr.isCheckbox = attr.dtype === "Boolean";
    }

    this._prepareCharacterItems(data);

    return data;
  }

  /** @override */
  activateListeners(html) {
    super.activateListeners(html);

    // Everything below here is only needed if the sheet is editable
    if (!this.options.editable) return;

    // Add Inventory Item
    html.find('.item-create').click(this._onItemCreate.bind(this));

    // Update Inventory Item
    html.find('.item-edit').click(ev => {
      const li = $(ev.currentTarget).parents(".item");
      const item = this.actor.getOwnedItem(li.data("itemId"));
      item.sheet.render(true);
    });

    // Delete Inventory Item
    html.find('.item-delete').click(ev => {
      const li = $(ev.currentTarget).parents(".item");
      this.actor.deleteOwnedItem(li.data("itemId"));
      li.slideUp(200, () => this.render(false));
    });

    // Rollable abilities.
    html.find('.rollable').click(this._onRoll.bind(this));
    
    //html.find('.hover').hover(ev => {html.find('.hover > i, .hover > .item-controls').toggleClass('hide')});

    //html.find('.pill-name').click(ev => {
    //  $(ev.currentTarget).children('.pill-desc').toggleClass('hide');
    //});

    html.find('.pill-name').click(ev => {
      $(ev.currentTarget).next('.pill-desc').toggleClass('hide');
    });

    html.find('.hover').hover(ev => {
      $(ev.currentTarget).children('.item-edit, .item-delete').toggleClass('hide');
    });

    // profesion show.
    html.find('.class').click( ev => {
     const actorClass = this.actor.data.items.find(i => i.type == "class");
     if(actorClass){
         const item = this.actor.getOwnedItem(actorClass._id);
         item.sheet.render(true);
     }
    });
    // profesion show.
    html.find('.race').click( ev => {
     const actorRace = this.actor.data.items.find(i => i.type == "race");
     if(actorRace){
         const item = this.actor.getOwnedItem(actorRace._id);
         item.sheet.render(true);
     }
    });

  }

  /* -------------------------------------------- */

  /**
   * Handle creating a new Owned Item for the actor using initial data defined in the HTML dataset
   * @param {Event} event   The originating click event
   * @private
   */
  _onItemCreate(event) {
    event.preventDefault();
    const header = event.currentTarget;
    // Get the type of item to create.
    const type = header.dataset.type;

    // Grab any data associated with this control.
    const data = duplicate(header.dataset);
    // Initialize a default name.
    const name = `New ${type.capitalize()}`;
    // Prepare the item object.
    const itemData = {
      name: name,
      type: type,
      data: data
    };

    // Remove the type from the dataset since it's in the itemData.type prop.
    delete itemData.data["type"];

    // Finally, create the item!
    return this.actor.createOwnedItem(itemData, {renderSheet:true});
  }

  /**
   * Handle clickable rolls.
   * @param {Event} event   The originating click event
   * @private
   */
  _onRoll(event) {
    event.preventDefault();
    const element = event.currentTarget;
    const dataset = element.dataset;

    if (dataset.roll) {
      let roll = new Roll(dataset.roll, this.actor.data.data);
      let label = dataset.label ? `Rolling ${dataset.label}` : '';
      roll.roll().toMessage({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        flavor: label
      });
    }
  }

  _prepareCharacterItems(sheetData) {
    const actorData = sheetData.actor;

    // Initialize containers.
    const gears = [];
    const spells = [];
    const feats = [];
    const weapons = [];
    const races = [];
    const classes = [];


    // Iterate through items, allocating to containers
    // let totalWeight = 0;
    for (let i of sheetData.items) {
      let item = i.data;
      i.img = i.img || DEFAULT_TOKEN;
      // Append to gear.
      if (i.type === 'gear') {
        gears.push(i);
      }
      // Append to feat.
      else if (i.type === 'feat') {
        feats.push(i);
      }
      // Append to spell.
      else if (i.type === 'spell') {
        spells.push(i);
      }
      // Append to weapons.
      else if (i.type === 'weapon') {
        weapons.push(i);
      }
      // Append to race.
      else if (i.type === 'race') {
        races.push(i);
      }
      // Append to class.
      else if (i.type === 'class') {
        classes.push(i);
      }
    }

    // Assign and return
    actorData.weapon = weapons;
    actorData.spell = spells;
    actorData.gear = gears;
    actorData.feat = feats;
    actorData.race = races;
    actorData.class = classes;
  }

}
