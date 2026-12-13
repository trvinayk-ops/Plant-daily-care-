import type { CareProfile } from '../core/types';
import { genericCare, MIX, PRODUCT, SUN_RANGE } from './defaults';

/** Family-level defaults used when the species/genus is not in the library. */
type FamilyPatch = (c: CareProfile) => CareProfile;
const succulent: FamilyPatch = (c) => ({ ...c, light: 'full-sun', sunHours: SUN_RANGE['full-sun'], pottingMix: MIX.succulent,
  water: { ...c.water, summer: 7, monsoon: 14, winter: 14, checkTip: 'Water only when the soil is completely dry.' },
  fertilize: { ...c.fertilize, everyDays: 60, product: PRODUCT.succulentFeed, pauseInWinter: true }, clean: null, repot: { ...c.repot, everyDays: 730 } });
const aroid: FamilyPatch = (c) => ({ ...c, light: 'bright-indirect', sunHours: SUN_RANGE['bright-indirect'], pottingMix: MIX.aroid,
  water: { ...c.water, summer: 3, monsoon: 6, winter: 6 }, fertilize: { ...c.fertilize, product: PRODUCT.foliageFeed, pauseInWinter: true }, toxicToPets: true });
const herb: FamilyPatch = (c) => ({ ...c, light: 'full-sun', sunHours: SUN_RANGE['full-sun'], pottingMix: MIX.herb, water: { ...c.water, summer: 1, monsoon: 4, winter: 3 },
  prune: { everyDays: 14, howTo: 'Pinch growing tips and remove flower spikes to keep leaves coming.' } });
const veg: FamilyPatch = (c) => ({ ...c, light: 'full-sun', sunHours: SUN_RANGE['full-sun'], pottingMix: MIX.veg, water: { ...c.water, summer: 1, monsoon: 4, winter: 2 },
  fertilize: { ...c.fertilize, everyDays: 15, product: PRODUCT.vegFeed }, pest: { ...c.pest, everyDays: 10 }, clean: null, repot: { ...c.repot, everyDays: 0 } });
const flowering: FamilyPatch = (c) => ({ ...c, light: 'full-sun', sunHours: SUN_RANGE['full-sun'], pottingMix: MIX.flowering, fertilize: { ...c.fertilize, everyDays: 20, product: PRODUCT.flowerFeed } });
const palm: FamilyPatch = (c) => ({ ...c, light: 'bright-indirect', sunHours: SUN_RANGE['bright-indirect'], water: { ...c.water, summer: 2, monsoon: 5, winter: 4 }, clean: { everyDays: 15, howTo: c.clean!.howTo } });
const fern: FamilyPatch = (c) => ({ ...c, light: 'bright-indirect', sunHours: SUN_RANGE['bright-indirect'], pottingMix: MIX.fern, water: { ...c.water, summer: 1, monsoon: 3, winter: 2 }, clean: null });

export const FAMILY_PATCHES: Record<string, FamilyPatch> = {
  Cactaceae: succulent, Crassulaceae: succulent, Aizoaceae: succulent, Asphodelaceae: succulent, Portulacaceae: succulent,
  Araceae: aroid, Lamiaceae: herb, Apiaceae: herb, Solanaceae: veg, Cucurbitaceae: veg, Brassicaceae: veg, Amaranthaceae: veg, Fabaceae: veg,
  Rosaceae: flowering, Malvaceae: flowering, Asteraceae: flowering, Apocynaceae: flowering, Oleaceae: flowering, Rubiaceae: flowering, Nyctaginaceae: flowering, Verbenaceae: flowering, Lythraceae: flowering,
  Arecaceae: palm, Nephrolepidaceae: fern, Polypodiaceae: fern, Pteridaceae: fern, Aspleniaceae: fern, Dryopteridaceae: fern,
};

export function familyCare(family: string, commonName: string, scientificName?: string): CareProfile | null {
  const patch = FAMILY_PATCHES[family];
  if (!patch) return null;
  return { ...patch(genericCare(commonName)), matchLevel: 'family', family, scientificName, commonName };
}
