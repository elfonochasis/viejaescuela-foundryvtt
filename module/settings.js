export const registerSettings = function () {
    game.settings.register("viejaescuela", "gameID", {
    name: "SETTINGS.gameIDname",
    hint: "SETTINGS.gameIDhint",
    scope: "world",
    default: "ve",
    config: true,
    type: String,
    choices: {
      "ve": "SETTINGS.ve",
      "cyberpunk": "SETTINGS.cyberpunk",
      "nuv": "SETTINGS.nuv"
    },
    onChange: _ => window.location.reload()
  });  
};