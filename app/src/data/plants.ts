import type { CareProfile, Light } from '../core/types';
import { genericCare, MIX, PRODUCT, SUN_RANGE } from './defaults';

/**
 * Built-in care library for common Indian balcony / indoor plants.
 * Intervals are in days for potted plants in a typical Indian city. Water = [summer, monsoon, winter].
 * Values are sensible starting points; the owner can edit them per plant.
 */
export interface LibraryPlant {
  id: string;
  aliases: string[]; // common names incl. Hindi, lowercase compared
  scientific: string; // binomial or genus
  synonyms?: string[];
  family: string;
  care: CareProfile;
}

interface Def {
  id: string; name: string; aliases?: string[]; sci: string; syn?: string[]; family: string;
  light: Light; temp?: string; humidity?: string; env: string; mix: string; pot?: string;
  water: [number, number, number]; waterHow?: string; check?: string;
  feed: [number, string, boolean?]; pest: [number, string?, string[]?]; clean?: number | null;
  prune: [number, string]; repot: [number, string?]; tips: string[]; toxic: boolean | null; summary: string;
}

function make(d: Def): LibraryPlant {
  const g = genericCare(d.name);
  const care: CareProfile = {
    ...g,
    matchLevel: 'species', commonName: d.name, scientificName: d.sci, family: d.family, summary: d.summary,
    light: d.light, sunHours: SUN_RANGE[d.light], temperature: d.temp ?? g.temperature, humidity: d.humidity ?? g.humidity,
    environment: d.env, pottingMix: d.mix, potSize: d.pot ?? g.potSize,
    water: { summer: d.water[0], monsoon: d.water[1], winter: d.water[2], howTo: d.waterHow ?? g.water.howTo, checkTip: d.check ?? g.water.checkTip },
    fertilize: { everyDays: d.feed[0], product: d.feed[1], howTo: g.fertilize.howTo, pauseInWinter: d.feed[2] ?? false },
    pest: { everyDays: d.pest[0], product: d.pest[1] ?? PRODUCT.neem, howTo: g.pest.howTo, commonPests: d.pest[2] ?? g.pest.commonPests },
    clean: d.clean === null ? null : { everyDays: d.clean ?? 30, howTo: g.clean!.howTo },
    prune: { everyDays: d.prune[0], howTo: d.prune[1] },
    repot: { everyDays: d.repot[0], howTo: d.repot[1] ?? g.repot.howTo },
    tips: d.tips, toxicToPets: d.toxic,
    sources: [{ title: 'Built-in Balcony Garden library', url: '' }],
  };
  return { id: d.id, aliases: [d.name, ...(d.aliases ?? [])].map((s) => s.toLowerCase()), scientific: d.sci, synonyms: d.syn, family: d.family, care };
}

const DEFS: Def[] = [
  // ---------- Herbs and kitchen garden ----------
  { id: 'tulsi', name: 'Tulsi (Holy basil)', aliases: ['tulsi', 'holy basil', 'tulasi'], sci: 'Ocimum tenuiflorum', syn: ['Ocimum sanctum'], family: 'Lamiaceae',
    light: 'full-sun', env: 'Loves 5+ hours of sun and warmth; protect from cold winds in north Indian winters.', mix: MIX.herb,
    water: [1, 4, 3], feed: [30, PRODUCT.organicFeed], pest: [15, undefined, ['Mealybugs', 'Aphids', 'Leaf miners']],
    prune: [14, 'Pinch off flower spikes (manjari) as they appear and tip-prune stems to keep it bushy.'], repot: [365],
    tips: ['Pinching flowers keeps leaves coming.', 'Black leaf spots in monsoon: reduce watering, improve airflow.'], toxic: false,
    summary: 'Aromatic sacred herb, fast growing, prone to woodiness if allowed to flower.' },
  { id: 'basil', name: 'Sweet basil', aliases: ['basil', 'sweet basil', 'italian basil'], sci: 'Ocimum basilicum', family: 'Lamiaceae',
    light: 'full-sun', env: 'Warm, sunny spot; dislikes cold below 12°C.', mix: MIX.herb, water: [1, 3, 3], feed: [21, PRODUCT.liquidFeed],
    pest: [15], prune: [10, 'Harvest from the top, cutting just above a pair of leaves; remove flower buds.'], repot: [365],
    tips: ['Grows best from Feb to Oct; resow every few months.'], toxic: false, summary: 'Culinary basil used in pesto and salads.' },
  { id: 'mint', name: 'Mint (Pudina)', aliases: ['pudina', 'mint', 'spearmint'], sci: 'Mentha spicata', family: 'Lamiaceae',
    light: 'partial-sun', env: 'Morning sun, afternoon shade; likes moist soil.', mix: MIX.herb, pot: 'Wide, shallow pot or trough (spreads by runners)',
    water: [1, 3, 2], check: 'Keep soil lightly moist; water when the surface starts drying.', feed: [21, PRODUCT.liquidFeed],
    pest: [15, undefined, ['Aphids', 'Spider mites', 'Rust']], prune: [14, 'Cut stems back to 5 cm above soil to force new growth.'],
    repot: [365, 'Divide and replant every year; mint gets root-bound fast.'], tips: ['Harvest often; it regrows quickly.'], toxic: false,
    summary: 'Vigorous spreading herb for chutneys and drinks.' },
  { id: 'curry-leaf', name: 'Curry leaf (Kadi patta)', aliases: ['curry leaf', 'kadi patta', 'kadipatta', 'curry patta'], sci: 'Murraya koenigii', syn: ['Bergera koenigii'], family: 'Rutaceae',
    light: 'full-sun', env: 'Full sun; slows down and may shed leaves in winter.', mix: MIX.general, pot: '14 to 18 inch pot when mature',
    water: [2, 5, 5], feed: [30, 'Vermicompost + buttermilk/sour curd water (1:10) once a month; Epsom salt 1 tsp/L in spring for greener leaves', true],
    pest: [15, undefined, ['Citrus psyllid', 'Scale', 'Whitefly']], prune: [60, 'Prune the top in spring to encourage branching; harvest whole stems.'], repot: [730],
    tips: ['Pinch off flowers and berries to get more leaves.', 'Water less in winter; it is semi-dormant.'], toxic: false, summary: 'Aromatic leaf for Indian cooking; a long-lived shrub.' },
  { id: 'coriander', name: 'Coriander (Dhania)', aliases: ['dhania', 'coriander', 'cilantro'], sci: 'Coriandrum sativum', family: 'Apiaceae',
    light: 'partial-sun', env: 'Best sown Oct to Feb; bolts quickly in summer heat.', mix: MIX.herb, water: [1, 3, 2], feed: [20, PRODUCT.liquidFeed],
    pest: [15, undefined, ['Aphids']], prune: [14, 'Harvest outer leaves; cut flower stalks to extend harvest.'], repot: [0], clean: null,
    tips: ['Crush seeds lightly and soak overnight before sowing.', 'Sow a fresh batch every 3 to 4 weeks.'], toxic: false, summary: 'Short-lived leafy herb grown from seed.' },
  { id: 'aloe', name: 'Aloe vera (Ghritkumari)', aliases: ['aloe vera', 'aloe', 'ghritkumari', 'gwarpatha'], sci: 'Aloe vera', syn: ['Aloe barbadensis'], family: 'Asphodelaceae',
    light: 'full-sun', env: 'Sunny and dry; protect from monsoon waterlogging.', mix: MIX.succulent, water: [7, 15, 14], check: 'Water only when soil is fully dry.',
    feed: [60, PRODUCT.succulentFeed, true], pest: [30, undefined, ['Mealybugs', 'Scale']], clean: null, prune: [90, 'Remove dried outer leaves and separate pups.'], repot: [730],
    tips: ['Overwatering is the main killer; keep under a roof in monsoon.'], toxic: true, summary: 'Medicinal succulent; very low maintenance.' },
  { id: 'lemongrass', name: 'Lemongrass', aliases: ['lemongrass', 'lemon grass', 'gavti chaha'], sci: 'Cymbopogon citratus', family: 'Poaceae',
    light: 'full-sun', env: 'Full sun and warmth.', mix: MIX.general, pot: 'Deep pot or grow bag 12+ inches', water: [2, 5, 4], feed: [30, PRODUCT.organicFeed], pest: [30], clean: null,
    prune: [60, 'Cut the clump to 15 cm to refresh; remove brown leaves.'], repot: [365, 'Divide the clump yearly.'], tips: ['Harvest outer stalks at the base.'], toxic: false, summary: 'Fragrant grass for tea and cooking.' },
  { id: 'ajwain', name: 'Ajwain / Indian borage', aliases: ['ajwain', 'karpooravalli', 'indian borage', 'cuban oregano', 'patharchur'], sci: 'Plectranthus amboinicus', syn: ['Coleus amboinicus'], family: 'Lamiaceae',
    light: 'partial-sun', env: 'Bright light; tolerates some shade.', mix: MIX.succulent, water: [3, 7, 6], feed: [45, PRODUCT.organicFeed], pest: [30], clean: null,
    prune: [45, 'Tip-prune to keep compact; cuttings root easily in water.'], repot: [365], tips: ['Succulent-like leaves rot if overwatered.'], toxic: true, summary: 'Fleshy aromatic leaves used for colds and pakodas.' },
  { id: 'tomato', name: 'Tomato', aliases: ['tomato', 'tamatar'], sci: 'Solanum lycopersicum', family: 'Solanaceae',
    light: 'full-sun', env: '6+ hours of sun; best sown Aug to Nov in most of India.', mix: MIX.veg, pot: '12 to 15 inch pot or grow bag with a stake',
    water: [1, 3, 2], check: 'Keep evenly moist; irregular watering causes fruit cracking and blossom-end rot.', feed: [15, PRODUCT.vegFeed],
    pest: [10, undefined, ['Whitefly', 'Fruit borer', 'Leaf miner', 'Early blight']], clean: null, prune: [10, 'Remove suckers and lower yellow leaves; tie to stake.'], repot: [0],
    tips: ['Add crushed eggshells or a pinch of calcium to prevent blossom-end rot.'], toxic: true, summary: 'Popular balcony vegetable, a heavy feeder.' },
  { id: 'chilli', name: 'Chilli (Mirchi)', aliases: ['chilli', 'chili', 'mirchi', 'green chilli', 'capsicum'], sci: 'Capsicum annuum', family: 'Solanaceae',
    light: 'full-sun', env: 'Full sun and warmth.', mix: MIX.veg, pot: '10 to 12 inch pot', water: [1, 4, 3], feed: [15, PRODUCT.vegFeed],
    pest: [10, undefined, ['Thrips (leaf curl)', 'Mites', 'Aphids', 'Whitefly']], clean: null, prune: [30, 'Pinch the first flowers on young plants for a bushier plant.'], repot: [0],
    tips: ['Leaf curl is usually thrips or mites; spray neem under leaves.'], toxic: true, summary: 'Prolific fruiting plant, productive for 1 to 2 years.' },
  { id: 'brinjal', name: 'Brinjal (Baingan)', aliases: ['brinjal', 'baingan', 'eggplant', 'aubergine'], sci: 'Solanum melongena', family: 'Solanaceae',
    light: 'full-sun', env: 'Full sun.', mix: MIX.veg, pot: '15 inch pot or grow bag', water: [1, 4, 3], feed: [15, PRODUCT.vegFeed],
    pest: [10, undefined, ['Shoot and fruit borer', 'Whitefly', 'Mites']], clean: null, prune: [30, 'Remove wilted shoot tips (borer damage) and old leaves.'], repot: [0], tips: ['Stake when it starts fruiting.'], toxic: true, summary: 'Productive vegetable for large pots.' },
  { id: 'okra', name: 'Okra (Bhindi)', aliases: ['okra', 'bhindi', "lady's finger", 'ladies finger'], sci: 'Abelmoschus esculentus', family: 'Malvaceae',
    light: 'full-sun', env: 'Hot, sunny summers (sow Feb to Jul).', mix: MIX.veg, pot: '12+ inch deep pot', water: [1, 4, 3], feed: [15, PRODUCT.vegFeed],
    pest: [10, undefined, ['Aphids', 'Yellow vein mosaic (whitefly-borne)', 'Mites']], clean: null, prune: [30, 'Remove lower yellow leaves.'], repot: [0], tips: ['Harvest pods young (3 to 4 inches), every 2 days.'], toxic: false, summary: 'Summer vegetable.' },
  { id: 'spinach', name: 'Spinach (Palak)', aliases: ['palak', 'spinach'], sci: 'Spinacia oleracea', family: 'Amaranthaceae',
    light: 'partial-sun', env: 'Cool season (Sep to Feb).', mix: MIX.veg, pot: 'Wide trough 6 to 8 inches deep', water: [1, 3, 2], feed: [15, PRODUCT.liquidFeed], pest: [15, undefined, ['Leaf miner', 'Aphids']], clean: null,
    prune: [14, 'Cut outer leaves, leave the centre to regrow.'], repot: [0], tips: ['Nitrogen-rich feed gives big leaves.'], toxic: false, summary: 'Leafy green, quick harvests.' },
  { id: 'methi', name: 'Fenugreek (Methi)', aliases: ['methi', 'fenugreek'], sci: 'Trigonella foenum-graecum', family: 'Fabaceae',
    light: 'partial-sun', env: 'Cool season; grows in 3 to 4 weeks.', mix: MIX.herb, water: [1, 3, 2], feed: [0, 'Not needed for a 4-week crop'], pest: [20], clean: null,
    prune: [21, 'Harvest by cutting stems 2 cm above soil.'], repot: [0], tips: ['Sow densely; resow every 3 weeks.'], toxic: false, summary: 'Fast microgreen/leafy herb.' },
  { id: 'lemon', name: 'Lemon (Nimbu)', aliases: ['lemon', 'nimbu', 'lime', 'kagzi nimbu'], sci: 'Citrus limon', syn: ['Citrus aurantiifolia'], family: 'Rutaceae',
    light: 'full-sun', env: 'Full sun; keep out of strong winds.', mix: MIX.general, pot: '16 to 20 inch pot when mature',
    water: [2, 6, 5], feed: [30, 'Vermicompost + 1 tbsp bone meal; Epsom salt (1 tsp/L) for yellowing between veins'], pest: [15, undefined, ['Citrus leaf miner', 'Aphids', 'Scale', 'Lemon butterfly caterpillars']],
    prune: [120, 'Remove water shoots and inward branches after fruiting.'], repot: [730], tips: ['Pick caterpillars off by hand.', 'Fruit drop is often irregular watering.'], toxic: true, summary: 'Compact citrus suited to large pots.' },
  // ---------- Flowering ----------
  { id: 'hibiscus', name: 'Hibiscus (Gudhal)', aliases: ['hibiscus', 'gudhal', 'jaswand', 'china rose', 'shoe flower'], sci: 'Hibiscus rosa-sinensis', family: 'Malvaceae',
    light: 'full-sun', env: '5+ hours sun for flowers.', mix: MIX.flowering, pot: '12 to 14 inch pot', water: [1, 4, 3], feed: [20, PRODUCT.flowerFeed],
    pest: [10, undefined, ['Mealybugs', 'Aphids', 'Whitefly', 'Bud drop from thrips']], prune: [90, 'Hard prune in Feb to Mar; light tip-prune after each flush.'], repot: [540],
    tips: ['Mealybugs love hibiscus: check stems weekly.', 'Bud drop = irregular water, heat or thrips.'], toxic: false, summary: 'Free-flowering shrub, heavy feeder.' },
  { id: 'rose', name: 'Rose (Gulab)', aliases: ['rose', 'gulab', 'desi gulab'], sci: 'Rosa', family: 'Rosaceae',
    light: 'full-sun', env: '6+ hours of sun; good airflow.', mix: MIX.flowering, pot: '12 to 14 inch pot', water: [1, 4, 3], waterHow: 'Water the soil, not the leaves (prevents black spot).',
    feed: [15, 'Vermicompost + mustard cake liquid every 15 days; bone meal monthly; banana-peel water for blooms'], pest: [7, PRODUCT.neem + '; add a fungicide like copper oxychloride in monsoon', ['Aphids', 'Thrips', 'Mites', 'Black spot', 'Powdery mildew', 'Die-back']],
    prune: [30, 'Deadhead spent flowers; hard prune in Oct (after monsoon) and seal cuts with turmeric paste or a sealant.'], repot: [540],
    tips: ['Die-back: cut 2 cm below the black part and seal the cut.'], toxic: false, summary: 'Classic flowering shrub, needs regular care.' },
  { id: 'mogra', name: 'Mogra (Arabian jasmine)', aliases: ['mogra', 'jasmine', 'jasmin', 'mallige', 'malli', 'arabian jasmine'], sci: 'Jasminum sambac', family: 'Oleaceae',
    light: 'full-sun', env: 'Full sun; flowers Mar to Sep.', mix: MIX.flowering, pot: '12 inch pot', water: [1, 4, 4], feed: [20, PRODUCT.flowerFeed, true],
    pest: [15, undefined, ['Mealybugs', 'Budworm', 'Whitefly']], prune: [120, 'Prune hard in Dec to Jan to get more flowering shoots.'], repot: [730],
    tips: ['Add a little alum (fitkari) water in Feb to boost blooms (optional, local practice).'], toxic: false, summary: 'Fragrant summer jasmine.' },
  { id: 'marigold', name: 'Marigold (Genda)', aliases: ['marigold', 'genda', 'gende'], sci: 'Tagetes erecta', syn: ['Tagetes patula'], family: 'Asteraceae',
    light: 'full-sun', env: 'Full sun; easiest in winter.', mix: MIX.flowering, pot: '8 to 10 inch pot', water: [1, 4, 3], feed: [20, PRODUCT.flowerFeed],
    pest: [15, undefined, ['Spider mites', 'Aphids', 'Powdery mildew']], clean: null, prune: [10, 'Pinch tips when young; deadhead spent flowers.'], repot: [0],
    tips: ['Planting marigold near vegetables helps deter some pests.'], toxic: false, summary: 'Hardy annual flower.' },
  { id: 'bougainvillea', name: 'Bougainvillea', aliases: ['bougainvillea', 'kagaz phool', 'paper flower'], sci: 'Bougainvillea', family: 'Nyctaginaceae',
    light: 'full-sun', env: 'Hot full sun; flowers best when slightly dry.', mix: MIX.general, water: [3, 7, 6], check: 'Let the soil dry out between waterings to trigger flowers.',
    feed: [30, 'Low-nitrogen, high-potash feed (bone meal, banana peel); avoid too much manure'], pest: [30, undefined, ['Caterpillars', 'Aphids']], clean: null,
    prune: [60, 'Prune after each flowering flush; flowers come on new growth.'], repot: [730], tips: ['Too much water and nitrogen = leaves but no flowers.'], toxic: false, summary: 'Thorny vine with papery bracts.' },
  { id: 'periwinkle', name: 'Periwinkle (Sadabahar)', aliases: ['sadabahar', 'periwinkle', 'vinca', 'nayantara'], sci: 'Catharanthus roseus', family: 'Apocynaceae',
    light: 'full-sun', env: 'Sun-loving, drought tolerant.', mix: MIX.general, water: [2, 6, 4], feed: [30, PRODUCT.organicFeed], pest: [30], clean: null,
    prune: [45, 'Pinch tips to keep bushy.'], repot: [365], tips: ['Root rot in monsoon is common; improve drainage.'], toxic: true, summary: 'Flowers all year with little care.' },
  { id: 'portulaca', name: 'Portulaca (Moss rose / 9 o\'clock)', aliases: ['portulaca', 'moss rose', '9 o clock', 'nine o clock', 'table rose'], sci: 'Portulaca grandiflora', syn: ['Portulaca oleracea', 'Portulaca umbraticola'], family: 'Portulacaceae',
    light: 'full-sun', env: 'Hot sun; flowers open in the morning.', mix: MIX.succulent, pot: 'Shallow, wide pot or hanging basket', water: [2, 6, 5], feed: [30, PRODUCT.succulentFeed], pest: [30], clean: null,
    prune: [45, 'Trim leggy stems; cuttings root easily.'], repot: [365], tips: ['Needs 6+ hours sun to bloom.'], toxic: true, summary: 'Succulent groundcover with bright flowers.' },
  { id: 'adenium', name: 'Adenium (Desert rose)', aliases: ['adenium', 'desert rose'], sci: 'Adenium obesum', family: 'Apocynaceae',
    light: 'full-sun', env: 'Full sun and heat; keep dry and sheltered in monsoon and winter.', mix: MIX.succulent, water: [3, 10, 14], feed: [30, PRODUCT.flowerFeed, true],
    pest: [20, undefined, ['Mealybugs', 'Aphids', 'Caterpillars']], clean: null, prune: [365, 'Prune in Feb to Mar for branching.'], repot: [730, 'Repot in spring; raise the caudex a little each time.'],
    tips: ['Sap is toxic; wear gloves.', 'Leaf drop in winter is normal dormancy.'], toxic: true, summary: 'Succulent with swollen trunk and showy flowers.' },
  { id: 'ixora', name: 'Ixora (Rugmini)', aliases: ['ixora', 'rugmini', 'jungle geranium', 'west indian jasmine'], sci: 'Ixora coccinea', family: 'Rubiaceae',
    light: 'partial-sun', env: 'Sun to partial sun; likes humidity.', mix: MIX.acidic, water: [2, 4, 3], feed: [30, PRODUCT.flowerFeed],
    pest: [20, undefined, ['Aphids', 'Scale']], prune: [90, 'Light prune after flowering.'], repot: [730], tips: ['Yellow leaves with green veins: give Epsom salt or iron (chelated) and acidic mulch.'], toxic: false, summary: 'Clustered flowers, likes slightly acidic soil.' },
  { id: 'chrysanthemum', name: 'Chrysanthemum (Guldaudi)', aliases: ['chrysanthemum', 'guldaudi', 'shevanti', 'mums'], sci: 'Chrysanthemum morifolium', syn: ['Chrysanthemum × morifolium'], family: 'Asteraceae',
    light: 'full-sun', env: 'Flowers in winter (short days).', mix: MIX.flowering, water: [1, 4, 3], feed: [15, PRODUCT.flowerFeed],
    pest: [10, undefined, ['Aphids', 'Leaf miner', 'Mites']], clean: null, prune: [21, 'Pinch tips every 3 weeks until Aug to Sep for more buds.'], repot: [365], tips: ['Take cuttings after flowering for next year.'], toxic: true, summary: 'Seasonal winter bloomer.' },
  // ---------- Foliage / indoor ----------
  { id: 'money-plant', name: 'Money plant (Pothos)', aliases: ['money plant', 'pothos', 'golden pothos', "devil's ivy"], sci: 'Epipremnum aureum', family: 'Araceae',
    light: 'bright-indirect', env: 'Indoors or shaded balcony; avoid harsh afternoon sun.', mix: MIX.aroid, water: [3, 6, 6], feed: [30, PRODUCT.foliageFeed, true],
    pest: [30, undefined, ['Mealybugs', 'Scale']], clean: 30, prune: [60, 'Trim long vines just above a node; root cuttings in water.'], repot: [540],
    tips: ['Grows in water too; change water weekly.'], toxic: true, summary: 'Hardy trailing vine.' },
  { id: 'snake-plant', name: 'Snake plant', aliases: ['snake plant', 'sansevieria', "mother-in-law's tongue"], sci: 'Dracaena trifasciata', syn: ['Sansevieria trifasciata'], family: 'Asparagaceae',
    light: 'low-light', env: 'Anywhere from shade to sun; very tolerant.', mix: MIX.succulent, water: [10, 20, 21], check: 'Water only when soil is completely dry.',
    feed: [60, PRODUCT.succulentFeed, true], pest: [45, undefined, ['Mealybugs']], clean: 30, prune: [180, 'Remove damaged leaves at the base.'], repot: [1095, 'Repot or divide only when the pot cracks or bulges.'],
    tips: ['Root rot is the only real risk; never let it sit in water.'], toxic: true, summary: 'Nearly indestructible upright foliage plant.' },
  { id: 'zz', name: 'ZZ plant', aliases: ['zz plant', 'zanzibar gem', 'zz'], sci: 'Zamioculcas zamiifolia', family: 'Araceae',
    light: 'low-light', env: 'Low to bright indirect light.', mix: MIX.succulent, water: [10, 18, 21], feed: [60, PRODUCT.foliageFeed, true], pest: [60], clean: 30,
    prune: [180, 'Remove yellow stems at the base.'], repot: [1095], tips: ['Stores water in rhizomes; err on the dry side.'], toxic: true, summary: 'Glossy, drought-tolerant indoor plant.' },
  { id: 'areca', name: 'Areca palm', aliases: ['areca palm', 'areca', 'butterfly palm', 'golden cane palm'], sci: 'Dypsis lutescens', family: 'Arecaceae',
    light: 'bright-indirect', env: 'Bright indirect light; tips burn in harsh sun or dry air.', mix: MIX.general, water: [2, 5, 4], feed: [30, PRODUCT.foliageFeed],
    pest: [20, undefined, ['Spider mites', 'Mealybugs', 'Scale']], clean: 15, prune: [90, 'Cut fully brown fronds at the base.'], repot: [730],
    tips: ['Brown tips: low humidity or salt build-up; flush the soil monthly.'], toxic: false, summary: 'Feathery indoor palm.' },
  { id: 'spider-plant', name: 'Spider plant', aliases: ['spider plant', 'chlorophytum', 'airplane plant'], sci: 'Chlorophytum comosum', family: 'Asparagaceae',
    light: 'bright-indirect', env: 'Bright indirect light.', mix: MIX.general, water: [3, 6, 6], feed: [30, PRODUCT.foliageFeed], pest: [45], clean: 30,
    prune: [60, 'Remove brown leaves; pot up the baby plantlets.'], repot: [540], tips: ['Brown tips often come from chlorinated/fluoride water.'], toxic: false, summary: 'Easy, pet-safe hanging plant.' },
  { id: 'peace-lily', name: 'Peace lily', aliases: ['peace lily', 'spathiphyllum'], sci: 'Spathiphyllum wallisii', syn: ['Spathiphyllum'], family: 'Araceae',
    light: 'low-light', env: 'Shade to bright indirect; no direct sun.', mix: MIX.aroid, water: [2, 4, 4], check: 'Droops when thirsty; water then.', feed: [30, PRODUCT.foliageFeed, true],
    pest: [30, undefined, ['Mealybugs', 'Spider mites']], clean: 15, prune: [60, 'Cut spent flowers and yellow leaves at the base.'], repot: [540], tips: ['Likes humidity; group with other plants.'], toxic: true, summary: 'Indoor plant with white flowers.' },
  { id: 'rubber', name: 'Rubber plant', aliases: ['rubber plant', 'rubber tree', 'ficus elastica'], sci: 'Ficus elastica', family: 'Moraceae',
    light: 'bright-indirect', env: 'Bright light, some morning sun is fine.', mix: MIX.general, water: [4, 8, 8], feed: [30, PRODUCT.foliageFeed, true], pest: [30, undefined, ['Scale', 'Mealybugs']], clean: 15,
    prune: [180, 'Cut the top in spring to make it branch (milky sap is an irritant).'], repot: [730], tips: ['Wipe big leaves often; they collect dust.'], toxic: true, summary: 'Glossy-leaved indoor tree.' },
  { id: 'jade', name: 'Jade plant', aliases: ['jade', 'jade plant', 'money tree', 'crassula'], sci: 'Crassula ovata', family: 'Crassulaceae',
    light: 'partial-sun', env: 'Bright light with some direct sun; keep dry in monsoon.', mix: MIX.succulent, water: [7, 14, 12], feed: [60, PRODUCT.succulentFeed, true], pest: [30, undefined, ['Mealybugs']], clean: null,
    prune: [180, 'Prune to shape; cuttings root easily.'], repot: [1095], tips: ['Do not confuse with Portulacaria afra (also sold as "jade").'], toxic: true, summary: 'Succulent shrub.' },
  { id: 'syngonium', name: 'Syngonium (Arrowhead)', aliases: ['syngonium', 'arrowhead plant', 'arrowhead vine'], sci: 'Syngonium podophyllum', family: 'Araceae',
    light: 'bright-indirect', env: 'Bright indirect light.', mix: MIX.aroid, water: [2, 5, 5], feed: [30, PRODUCT.foliageFeed, true], pest: [30, undefined, ['Mealybugs', 'Spider mites']], clean: 30,
    prune: [60, 'Pinch climbing stems to keep it bushy.'], repot: [540], tips: [], toxic: true, summary: 'Easy aroid with arrow-shaped leaves.' },
  { id: 'croton', name: 'Croton', aliases: ['croton'], sci: 'Codiaeum variegatum', family: 'Euphorbiaceae',
    light: 'partial-sun', env: 'Bright light keeps the colours vivid.', mix: MIX.general, water: [2, 5, 4], feed: [30, PRODUCT.foliageFeed, true], pest: [15, undefined, ['Spider mites', 'Mealybugs', 'Scale']], clean: 15,
    prune: [120, 'Prune leggy stems in spring.'], repot: [730], tips: ['Drops leaves when moved or chilled; give it time.'], toxic: true, summary: 'Colourful foliage shrub.' },
  { id: 'lucky-bamboo', name: 'Lucky bamboo', aliases: ['lucky bamboo', 'bamboo'], sci: 'Dracaena sanderiana', syn: ['Dracaena braunii'], family: 'Asparagaceae',
    light: 'bright-indirect', env: 'Indirect light; often grown in water.', mix: 'Pebbles and water (change weekly) or a light general mix', water: [7, 7, 7], waterHow: 'If in water: top up and change it fully every 7 to 10 days.',
    feed: [60, 'One drop of liquid fertiliser in the water every 2 months'], pest: [60], clean: 30, prune: [180, 'Trim offshoots; remove yellow stalks.'], repot: [0], tips: ['Use filtered or stored water.'], toxic: true, summary: 'Decorative Dracaena grown in water.' },
  { id: 'monstera', name: 'Monstera', aliases: ['monstera', 'swiss cheese plant'], sci: 'Monstera deliciosa', family: 'Araceae',
    light: 'bright-indirect', env: 'Bright indirect light; give a moss pole.', mix: MIX.aroid, water: [4, 7, 7], feed: [30, PRODUCT.foliageFeed, true], pest: [30], clean: 15,
    prune: [120, 'Remove old lower leaves; tuck aerial roots into soil or the pole.'], repot: [730], tips: [], toxic: true, summary: 'Large split-leaf aroid.' },
  { id: 'fern', name: 'Boston fern', aliases: ['boston fern', 'fern', 'sword fern'], sci: 'Nephrolepis exaltata', syn: ['Nephrolepis cordifolia'], family: 'Nephrolepidaceae',
    light: 'bright-indirect', env: 'Shade and humidity; mist in dry months.', mix: MIX.fern, water: [1, 3, 2], check: 'Keep evenly moist, never dry out fully.', feed: [30, 'Half-strength liquid feed or vermicompost', true],
    pest: [45], clean: null, prune: [60, 'Cut brown fronds at the base.'], repot: [540], tips: ['Brown, crispy fronds = dry air or underwatering.'], toxic: false, summary: 'Lush, pet-safe fern.' },
  { id: 'aglaonema', name: 'Aglaonema', aliases: ['aglaonema', 'chinese evergreen', 'lipstick plant'], sci: 'Aglaonema', family: 'Araceae',
    light: 'low-light', env: 'Low to medium indirect light (red varieties like more light).', mix: MIX.aroid, water: [3, 7, 7], feed: [45, PRODUCT.foliageFeed, true], pest: [30, undefined, ['Mealybugs']], clean: 30,
    prune: [120, 'Remove yellow leaves and flower spathes.'], repot: [730], tips: [], toxic: true, summary: 'Colourful shade-tolerant foliage.' },
  { id: 'philodendron', name: 'Philodendron', aliases: ['philodendron'], sci: 'Philodendron', family: 'Araceae',
    light: 'bright-indirect', env: 'Bright indirect light.', mix: MIX.aroid, water: [3, 6, 6], feed: [30, PRODUCT.foliageFeed, true], pest: [30], clean: 30,
    prune: [90, 'Trim vines above a node.'], repot: [540], tips: [], toxic: true, summary: 'Climbing or upright aroids.' },
];

export const LIBRARY: LibraryPlant[] = DEFS.map(make);
