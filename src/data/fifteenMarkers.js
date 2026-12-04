import { FIFTEEN_MARKERS_PART_1 } from './fifteenMarkersPart1.js';
import { FIFTEEN_MARKERS_PART_2 } from './fifteenMarkersPart2.js';

/**
 * Complete 22-question Cambridge IGCSE (0478 / 0984) Paper 2 15-Marker Curriculum
 * Strictly excludes:
 * - Question 17 (0478/22 May/June 2025 Q10 — removed by Cambridge)
 * - Question 20 (0478/22 Oct/Nov 2025 Q2   — multi-part written debugging question)
 */
export const FIFTEEN_MARKERS = [
  ...FIFTEEN_MARKERS_PART_1,
  ...FIFTEEN_MARKERS_PART_2,
];

export default FIFTEEN_MARKERS;
