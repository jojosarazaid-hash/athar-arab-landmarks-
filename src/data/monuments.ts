import type { MonumentStation } from '../types/monument.ts';
import { MONUMENTS_PART_1 } from './monumentsPart1.ts';
import { MONUMENTS_PART_2 } from './monumentsPart2.ts';

export const MONUMENT_STATIONS: MonumentStation[] = [
  ...MONUMENTS_PART_1,
  ...MONUMENTS_PART_2,
];
