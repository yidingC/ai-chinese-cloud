import { cafeScene } from "./cafe.js";
import { airportScene } from "./airport.js";
import { boutiqueScene } from "./boutique.js";

export const scenes = [cafeScene, airportScene, boutiqueScene];

export const getScene = (index) =>
  scenes[Math.max(0, Math.min(scenes.length - 1, index))];

export const getNextSpeakerLine = (scene, characterId, fromIndex = -1) => {
  for (let offset = 1; offset <= scene.dialogue.length; offset += 1) {
    const index =
      (fromIndex + offset + scene.dialogue.length) % scene.dialogue.length;
    if (scene.dialogue[index].speaker === characterId) return index;
  }
  return -1;
};
