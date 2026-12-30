/** Every part of every chapter, in order. */
import { CH1 } from './ch1';
import { CH2 } from './ch2';
import { TOWN3 } from './ch3';
import type { PartDef } from './tale';

export const PARTS: PartDef[] = [...CH1, ...CH2];
/** Pieces that can be tried from level select but are not in the story yet, and can't be saved in. */
export const DRAFTS: PartDef[] = [TOWN3];
export const partOf = (id: string): PartDef | undefined => [...PARTS, ...DRAFTS].find((p) => p.id === id);
