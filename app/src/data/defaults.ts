import type { CareProfile, Light } from '../core/types';

/** Common Indian-market products and mixes reused across the library. */
export const MIX = {
  general: '40% garden soil + 30% cocopeat + 30% vermicompost, a handful of perlite or sand; drainage hole essential',
  veg: '30% garden soil + 30% cocopeat + 40% vermicompost/cow-dung manure, 1 tbsp neem cake per pot',
  herb: '40% garden soil + 30% cocopeat + 20% vermicompost + 10% sand',
  succulent: '30% garden soil + 20% cocopeat + 40% coarse sand/perlite/brick bits + 10% vermicompost',
  aroid: '30% cocopeat + 20% garden soil + 20% vermicompost + 20% perlite + 10% bark/charcoal (chunky, airy)',
  fern: '40% cocopeat + 30% leaf compost/vermicompost + 20% garden soil + 10% perlite (stays moist, never soggy)',
  acidic: '40% garden soil + 30% cocopeat + 20% vermicompost + 10% sand; add used tea leaves/coffee grounds occasionally (likes slightly acidic soil)',
  flowering: '40% garden soil + 25% cocopeat + 30% vermicompost/cow-dung manure + 5% bone meal',
};

export const PRODUCT = {
  organicFeed: 'Vermicompost (1 to 2 handfuls) or well-rotted cow-dung manure, mixed into the top soil',
  liquidFeed: 'Fermented mustard cake (sarson khali) liquid, 1 cup in 1 L water, or seaweed liquid fertiliser',
  flowerFeed: 'Vermicompost + 1 tsp bone meal; banana-peel water or NPK 10:26:26 (half dose) during flowering',
  vegFeed: 'Vermicompost or cow-dung manure; mustard cake liquid every 2 weeks while fruiting',
  foliageFeed: 'Vermicompost (1 handful) or half-strength NPK 19:19:19 dissolved in water',
  succulentFeed: 'A pinch of vermicompost or quarter-strength NPK 19:19:19, only in the growing season',
  neem: 'Cold-pressed neem oil 5 ml + 2 to 3 drops liquid soap in 1 L water; spray leaves top and bottom in the evening',
  soapWater: 'Mild soap water (1 tsp liquid soap in 1 L water) or neem oil spray',
};

export const LIGHT_LABEL: Record<Light, string> = {
  'full-sun': 'Full sun (6+ hours direct)',
  'partial-sun': 'Partial sun (3 to 5 hours, morning sun best)',
  'bright-indirect': 'Bright indirect light (no harsh direct sun)',
  'low-light': 'Low to medium light (tolerates shade)',
};

export const SUN_RANGE: Record<Light, [number, number]> = {
  'full-sun': [6, 12], 'partial-sun': [3, 6], 'bright-indirect': [0, 2], 'low-light': [0, 1],
};

/** Generic fallback used when nothing better matches. */
export function genericCare(commonName = 'Unknown plant'): CareProfile {
  return {
    matchLevel: 'generic', commonName,
    light: 'partial-sun', sunHours: SUN_RANGE['partial-sun'],
    temperature: '18 to 35°C', humidity: 'Average', environment: 'Most balcony plants like morning sun and afternoon shade in Indian summers.',
    pottingMix: MIX.general, potSize: 'Pot 2 to 5 cm wider than the root ball, with drainage holes',
    water: { summer: 2, monsoon: 5, winter: 4, howTo: 'Water slowly until it drains from the bottom, then empty the saucer.', checkTip: 'Water when the top 2 to 3 cm of soil feels dry.' },
    fertilize: { everyDays: 30, product: PRODUCT.organicFeed, howTo: 'Loosen the top soil, add feed, water after.', pauseInWinter: false },
    pest: { everyDays: 15, product: PRODUCT.neem, howTo: 'Preventive neem spray in the evening; skip on rainy days.', commonPests: ['Aphids', 'Mealybugs', 'Spider mites'] },
    clean: { everyDays: 30, howTo: 'Wipe or rinse leaves to remove dust so they breathe and pests are spotted early.' },
    prune: { everyDays: 90, howTo: 'Remove yellow, dead or crossing stems with clean scissors.' },
    repot: { everyDays: 540, howTo: 'Move up one pot size when roots come out of the drainage hole. Best in Feb to Mar or after monsoon.' },
    tips: ['Check the underside of leaves weekly for pests.', 'Rotate the pot every couple of weeks for even growth.'],
    toxicToPets: null, sources: [],
  };
}
