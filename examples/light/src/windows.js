// Every sermon has a window, drawn by the build: leaded glass in the shape of the church's own, with an emblem in the middle
// and the passage at its foot. Nobody has to draw one. The pages that are not sermons have one too: they name their emblem.
//
// Which emblem: the first in this list whose words are in the sermon's title or its topics. A sermon that matches none
// takes one in turn, by the week it was preached, and keeps it for good.
export const emblems = [
  { name: 'cross', words: ['no other name', 'christ alone', 'cross', 'jesus'] },
  { name: 'crown', words: ['glory', 'king', 'kingdom', 'reign', 'majesty'] },
  { name: 'book', words: ['scripture', 'word of god', 'bible'] },
  { name: 'fountain', words: ['grace', 'mercy', 'forgive', 'baptism'] },
  { name: 'shield', words: ['faith', 'trust', 'justified'] },      // Ephesians 6:16
  { name: 'anchor', words: ['hope', 'assurance'] },                // Hebrews 6:19
  { name: 'sheep', words: ['shepherd', 'sheep', 'flock', 'elder'] }, // 1 Peter 5:2
  { name: 'vine', words: ['fellowship', 'church', 'abide', 'fruit'] }, // John 15:5
  { name: 'lamp', words: ['light', 'wisdom', 'guide'] },
  { name: 'wheat', words: ['bread', 'supper', 'harvest', 'provide'] },
  { name: 'star', words: ['bethlehem', 'born', 'christmas', 'promise'] },
];
// The glass. field: behind the emblem. a, b: the border. pale: the diamonds, four tints of one light.
export const glass = {
  blue:  { field: '#1f4fa3', a: '#a3202c', b: '#1f4fa3', pale: ['#cfe0f2', '#dfeaf5', '#b9d2ec', '#eef3f3'] },
  ruby:  { field: '#a3202c', a: '#1f4fa3', b: '#d99a2b', pale: ['#f5e3d0', '#f8ecdc', '#f0d3bd', '#f7f1e6'] },
  green: { field: '#1d6b4a', a: '#d99a2b', b: '#1d6b4a', pale: ['#d5e8d6', '#e5f0e2', '#bfdcc6', '#f2f4e6'] },
  gold:  { field: '#c9841b', a: '#a3202c', b: '#e0ae45', pale: ['#f8e7b9', '#fbf0d2', '#f2d892', '#fbf6e6'] },
  plum:  { field: '#5c2d72', a: '#d99a2b', b: '#5c2d72', pale: ['#e3d7ea', '#eee6f0', '#d2c0de', '#f5f0ee'] },
};
const GLASS_OF = { cross: 'ruby', crown: 'plum', book: 'blue', fountain: 'green', shield: 'gold', anchor: 'blue', sheep: 'green', vine: 'plum', lamp: 'blue', wheat: 'ruby', star: 'plum' };
// How each is named to someone who cannot see it.
const SAID = { book: 'an open book', wheat: 'a stalk of wheat', anchor: 'an anchor' };
export const said = (emblem) => SAID[emblem] || `a ${emblem}`;

export function windowOf(sermon) {
  // The title says more than the topics do, so it is asked first.
  const find = (text) => emblems.find((e) => e.words.some((w) => text.toLowerCase().includes(w)));
  const week = Math.floor(Date.parse(sermon.date + 'T00:00:00Z') / (7 * 24 * 3600 * 1000));
  const topics = (sermon.topics || []).map((t) => (typeof t === 'string' ? t : t.name)).join(' ');
  const e = find(sermon.title) || find(topics) || emblems[((week % emblems.length) + emblems.length) % emblems.length];
  return { emblem: e.name, glass: glass[GLASS_OF[e.name]] };
}
export const glassOf = (emblem) => glass[GLASS_OF[emblem]];
// The emblem of each belief in facts.js, by its id.
export const emblemOfBelief = { scripture: 'book', grace: 'fountain', faith: 'shield', christ: 'cross', glory: 'crown' };
