"use strict";
importScripts("sound.js");
const music = [false, true, "boss", "menu", "axolote"].map(mood => GardenSound.renderScore(22050, mood));
const roar = GardenSound.renderGrowl();
postMessage({ music, roar }, [...music.map(data => data.buffer), roar.buffer]);
