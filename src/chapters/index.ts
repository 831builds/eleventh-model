/** Every part of every chapter, in order. */
import { CH1 } from './ch1';
import { CH2 } from './ch2';
import { CH3 } from './ch3';
import { CH3B } from './ch3b';
import { CH3C } from './ch3c';
import { DRESS } from '../dressing';
import type { PartDef } from './tale';

export const PARTS: PartDef[] = [...CH1, ...CH2, ...CH3, ...CH3B, ...CH3C];
/** Pieces that can be tried from level select but are not in the story yet, and can't be saved in. */
export const DRAFTS: PartDef[] = [];
export const partOf = (id: string): PartDef | undefined => [...PARTS, ...DRAFTS].find((p) => p.id === id);
// what only stands around belongs to the map too, so nobody walks through it
for (const p of PARTS) if (DRESS[p.id]?.more) p.map = { ...p.map, more: DRESS[p.id].more };
