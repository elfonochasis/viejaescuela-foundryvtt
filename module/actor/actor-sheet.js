import {ViejaEscuelaActorConfig} from '../dialog/actor-config.js'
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
   get template() {
     const path = "systems/viejaescuela/templates/actor";
     return `${path}/${this.actor.data.type}-sheet.html`;
   }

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

  _askAdvantage(event){
    event.preventDefault();
    const element = event.currentTarget;
    const dataset = element.dataset;

    const rollTerm = "2"+dataset.roll;
    console.log(rollTerm)

    let d = new Dialog({
      title: "Test Dialog",
      content: "<p>You must choose either Option 1, or Option 2</p>",
      buttons: {
      one: {
        icon: '<i class="fas fa-check"></i>',
        label: "Option One",
        callback: () =>     {if (rollTerm) {
          let roll = new Roll(rollTerm, this.actor.data.data);
          let label = dataset.label ? `Rolling ${dataset.label}` : '';
          roll.roll().toMessage({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            flavor: label
          })
        };}
      },
      two: {
        icon: '<i class="fas fa-times"></i>',
        label: "Option Two",
        callback: () => {if (dataset.roll) {
          let roll = new Roll(dataset.roll, this.actor.data.data);
          let label = dataset.label ? `Rolling ${dataset.label}` : '';
          roll.roll().toMessage({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            flavor: label
          })
        };}
      }
      },
      default: "two",
      render: html => console.log("Register interactivity in the rendered dialog"),
      close: html => console.log("This always is logged no matter which option is chosen")
    });
    d.render(true);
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
    //html.find('.rollable').click(this._askAdvantage.bind(this));
    
    html.find('.pill-block').click(ev => {
      $(ev.currentTarget).next('.pill-desc').toggleClass('hide');
    });
 
    html.find('.hover').hover(ev => {
      $(ev.currentTarget).children('.item-control').toggleClass('hide');
    });

    // Owner Only Listeners
    if ( this.actor.owner ) {

      // Ability Checks
      html.find('.ability-name').click(this._onRollAbilityTest.bind(this));

      // Roll Skill Checks
      html.find('.skill-name').click(this._onRollSkillCheck.bind(this));

      // Item Rolling
      html.find('.weapon').click(event => this._onItemRoll(event));
    }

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


  /**
   * Handle rolling of an item from the Actor sheet, obtaining the Item instance and dispatching to it's roll method
   * @private
   */
  _onItemRoll(event) {
    event.preventDefault();
    let itemId = event.currentTarget.dataset.itemid;
    console.log(itemId)
    const item = this.actor.getOwnedItem(itemId);
    console.log(item)
    return item.roll();
  }
  /* -------------------------------------------- */

    /**
   * Handle rolling an Ability check, either a test or a saving throw
   * @param {Event} event   The originating click event
   * @private
   */
  _onRollAbilityTest(event) {
    event.preventDefault();
    let ability = event.currentTarget.dataset.ability;
    this.actor.rollAbility(ability, {event: event});
  }

  /* -------------------------------------------- */

  /**
   * Handle rolling a Skill check
   * @param {Event} event   The originating click event
   * @private
   */
  _onRollSkillCheck(event) {
    event.preventDefault();
    const skill = event.currentTarget.dataset.skill;
    this.actor.rollSkill(skill, {event: event});
  }

  /* -------------------------------------------- */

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


  _onConfigureActor(event) {
    event.preventDefault();
    new ViejaEscuelaActorConfig(this.actor, {
      top: this.position.top + 40,
      left: this.position.left + (this.position.width - 400) / 2,
    }).render(true);
  }

  _getHeaderButtons() {
    let buttons = super._getHeaderButtons();

    // Token Configuration
    const canConfigure = game.user.isGM || this.actor.owner;
    if (this.options.editable && canConfigure) {
      buttons = [
        {
          label: game.i18n.localize("ViejaEscuela.Sheet.Buttons.Options"),
          class: "configure-actor",
          icon: "fas fa-code",
          onclick: (ev) => this._onConfigureActor(ev),
        },
      ].concat(buttons);
    }
    return buttons;
  }
}
