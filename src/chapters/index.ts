/** Every part of every chapter, in order. */
import { CH1 } from './ch1';
import { CH2 } from './ch2';
import type { PartDef } from './tale';

export const PARTS: PartDef[] = [...CH1, ...CH2];
export const partOf = (id: string): PartDef | undefined => PARTS.find((p) => p.id === id);
