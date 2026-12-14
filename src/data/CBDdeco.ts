import type { Component } from 'vue';
import { ChefHat, Glasses } from 'lucide-vue-next';

// ---------------------------------------------------------------------------
// ALL the dress-up items live in this one file.
// To add a new item or a new category you only edit THIS file, not the component.
//
// Every item needs two pictures:
//   thumb = the small picture on the button
//   worn  = the picture drawn on top of the dog
//           (export it at the SAME canvas size as the dog picture, with a
//           transparent background, so it lines up exactly)
//
// Change the paths below to where your files really are.
// ---------------------------------------------------------------------------


// #region decolink
import MRhat from '../assets/dogDeco/closet/MRhat.svg';
import MYhat from '../assets/dogDeco/closet/MYhat.svg';
import BtnRhat from '../assets/dogDeco/closet/BRhat.svg';
import BtnYhat from '../assets/dogDeco/closet/BYhat.svg';

import MBrGlas from '../assets/dogDeco/closet/MBrGlas.svg';
import BtnBrGlas from '../assets/dogDeco/closet/BBrGlas.svg';

// #endregion

// What one item looks like
export interface DecoItem {
  id: number; // 1, 2, 3 ... (0 is reserved for "nothing worn")
  name: string; // used for tooltips and alt text
  thumb: string; // small picture on the button
  worn: string; // picture shown on the dog
}

// What one category (hat, glasses, shoes ...) looks like
export interface DecoCategory {
  key: string; // short name, also used later when saving to Firestore
  label: string; // text shown next to the icon
  icon: Component; // the icon component
  layer: number; // stacking order: a higher number is drawn on top
  items: DecoItem[];
}


// #region deco list

// IMPORTANT: once a dog has saved an item id, never change or reuse that id.
// Only ADD new ids at the end, or old saved dogs will wear the wrong thing.
export const CATEGORIES: DecoCategory[] = [
  {
    key: 'hat',
    label: 'Hat',
    icon: ChefHat,
    layer: 40, // e.g. shoes 10, clothes 20, glasses 30, hat 40
    items: [
      { id: 1, name: 'Red hat', thumb: BtnRhat, worn: MRhat },
      { id: 2, name: 'Yellow hat', thumb: BtnYhat, worn: MYhat },
    ],
  },
  {
    key: 'glasses',
    label: 'Glasses',
    icon: Glasses,
    layer: 30,
    items: [{ id: 1, name: 'Brown glasses', thumb: BtnBrGlas, worn: MBrGlas }],
  },

  // To add shoes: import the pictures above, then add one more block like this:
  // {
  //   key: 'shoes',
  //   label: 'Shoes',
  //   icon: Footprints,        // import { Footprints } from 'lucide-vue-next'
  //   layer: 10,
  //   items: [{ id: 1, name: 'Red shoes', thumb: BtnRshoes, worn: MRshoes }],
  // },

  // #endregion
];

// Returns "nothing worn" for every category, e.g. { hat: 0, glasses: 0 }
export function emptyDeco(): Record<string, number> {
  return Object.fromEntries(CATEGORIES.map((c) => [c.key, 0]));
}