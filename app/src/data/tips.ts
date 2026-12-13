import type { IndianSeason } from '../core/season';

export const SEASON_TIPS: Record<IndianSeason, string[]> = {
  summer: [
    'Water early morning or after sunset; never in the afternoon heat.',
    'Put up a 50% green shade net for ferns, aroids and seedlings in Apr to Jun.',
    'Mulch pots with cocopeat or dry leaves to keep roots cool.',
    'Spider mites love dry heat: mist and check under leaves.',
    'Group pots together to raise humidity.',
  ],
  monsoon: [
    'Clear drainage holes and raise pots on bricks or stands so they never sit in water.',
    'Water by the finger test only; many pots need none for days.',
    'Move succulents, adenium and aloe under a roof.',
    'Preventive neem or copper spray on dry days stops fungal spots.',
    'Seal pruning cuts; die-back spreads fast in humid weather.',
  ],
  'post-monsoon': [
    'Best time to repot, prune roses and sow winter vegetables and flowers.',
    'Resume regular feeding as growth picks up.',
    'Sow marigold, chrysanthemum cuttings, coriander, palak and methi now.',
  ],
  winter: [
    'Most plants drink less: stretch watering intervals.',
    'Pause feeding for dormant plants (adenium, foliage plants, curry leaf).',
    'Protect tropical plants from cold winds at night in North India.',
    'Great season for marigold, chrysanthemum, tomato, palak and herbs.',
    'Plan Feb to Mar repotting and hard pruning of hibiscus and mogra.',
  ],
};

export function tipOfTheDay(season: IndianSeason, date: string): string {
  const tips = SEASON_TIPS[season];
  const day = Number(date.replaceAll('-', '')) ;
  return tips[day % tips.length];
}
