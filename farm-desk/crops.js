// Crop problem knowledge base for Gona Line.
// Scope: common pests, diseases and disorders of major Nigerian crops.
// Written from widely published extension guidance (FAO, IITA, CABI Plantwise,
// Nigerian ADP extension material). Advice stays at the level an extension
// worker would give on the phone: likely cause, what to check, safe first
// steps, and when to get an officer to the farm. No product doses: callers are
// told to use a product registered in Nigeria for that pest and follow the label.

export const SAFETY_NOTE =
  'If you spray any chemical: use a product registered in Nigeria for this problem, follow the label dose, wear gloves, long sleeves and a face cover, do not spray against the wind, keep children and animals away, and wait the harvest interval written on the label before you harvest.';

export const CROPS = {
  maize: ['maize', 'corn', 'masara'],
  cassava: ['cassava', 'rogo', 'akpu', 'garri', 'fufu'],
  tomato: ['tomato', 'tomatoes', 'tumatir'],
  rice: ['rice', 'shinkafa', 'paddy'],
  yam: ['yam', 'yams', 'doya', 'ji'],
  cowpea: ['cowpea', 'beans', 'wake', 'black-eyed pea', 'black eyed pea'],
  groundnut: ['groundnut', 'groundnuts', 'peanut', 'gyada'],
  pepper: ['pepper', 'peppers', 'chilli', 'chili', 'tatashe', 'shombo', 'barkono'],
  sorghum: ['sorghum', 'guinea corn', 'dawa'],
  millet: ['millet', 'gero'],
  plantain: ['plantain', 'banana', 'ayaba'],
  onion: ['onion', 'onions', 'albasa'],
  soybean: ['soybean', 'soya', 'soy beans', 'soyabean'],
  okra: ['okra', 'okro', 'kubewa'],
};

export const PROBLEMS = [
  {
    id: 'fall-armyworm', crops: ['maize', 'sorghum', 'millet', 'rice'], name: 'Fall armyworm', kind: 'pest', track: true, urgency: 'high',
    symptoms: ['ragged holes in leaves', 'window pane on young leaves', 'sawdust frass in the whorl', 'caterpillar in the funnel', 'leaves eaten', 'holes in leaves', 'green or brown caterpillar', 'inverted y on the head', 'damaged cob', 'eaten whorl'],
    check: 'Look inside the funnel (whorl) of 10 plants in different parts of the farm. Fall armyworm caterpillars have an upside-down Y mark on the head and four dark dots in a square near the tail. Wet sawdust-like droppings in the whorl are a strong sign.',
    cause: 'Caterpillars of the fall armyworm moth. It arrived in Nigeria in 2016 and now attacks maize every season.',
    actions: [
      'Scout twice a week while the maize is young. Crush egg masses and small caterpillars by hand.',
      'If 2 or more plants in 10 have fresh damage, act early, while the caterpillars are small. Spray into the whorl in the early morning or late evening, when caterpillars come out.',
      'Low-risk options extension services promote include neem-based sprays and Bt (Bacillus thuringiensis) biopesticides. Registered insecticides with active ingredients such as emamectin benzoate or spinetoram are also used.',
      'Some farmers put a pinch of dry sand, ash or sawdust mixed with a little soap into each whorl. It is cheap and can help on small farms.',
    ],
    prevent: 'Plant early and at the same time as neighbours, avoid planting maize next to older infested maize, intercrop with beans or cowpea, and keep the farm free of grass weeds.',
  },
  {
    id: 'maize-stem-borer', crops: ['maize', 'sorghum', 'millet'], name: 'Stem borers', kind: 'pest', track: false, urgency: 'medium',
    symptoms: ['dead heart', 'central leaf dies', 'small holes in a row across leaf', 'tunnels in stem', 'stem breaks', 'broken stem', 'frass on stem', 'lodging'],
    check: 'Split a damaged stem lengthways. Stem borer larvae and tunnels inside the stem confirm it. Shot holes in a straight row across young leaves are an early sign.',
    cause: 'Larvae of stem borer moths (for example Busseola and Sesamia species) that feed inside the stem.',
    actions: [
      'Pull out and destroy plants with dead hearts so the larvae do not finish developing.',
      'Registered insecticides or Bt products work only before the larvae enter the stem, so timing matters. An extension officer can advise on timing for your area.',
      'After harvest, cut stalks close to the ground and burn, bury or feed them to animals, because larvae survive the dry season inside old stalks.',
    ],
    prevent: 'Destroy old stalks, rotate crops, plant on time and intercrop with legumes.',
  },
  {
    id: 'maize-streak', crops: ['maize'], name: 'Maize streak virus', kind: 'disease', track: true, urgency: 'medium',
    symptoms: ['yellow streaks on leaves', 'thin yellow lines along leaf', 'broken yellow stripes', 'stunted maize', 'streaks parallel to veins', 'young leaves yellow striped'],
    check: 'Look for narrow broken yellow streaks running along the veins of young leaves, starting at the leaf base. Plants infected early stay short and give small or no cobs.',
    cause: 'A virus spread by small leafhoppers. It cannot be cured once a plant has it.',
    actions: [
      'Pull out badly affected young plants early and replant if it is still early in the season.',
      'No spray cures the virus. Focus on the next planting.',
    ],
    prevent: 'Use streak-resistant maize varieties (ask your ADP or seed dealer), plant early with the first good rains, and avoid planting next to older maize.',
  },
  {
    id: 'striga', crops: ['maize', 'sorghum', 'millet', 'cowpea', 'rice'], name: 'Striga (witchweed)', kind: 'weed', track: false, urgency: 'medium',
    symptoms: ['purple flowers among crop', 'pink flowers', 'small plants with pink or purple flowers', 'crop wilting though soil is wet', 'stunted yellow plants', 'witchweed', 'parasitic weed'],
    check: 'Look for small plants with bright pink or purple flowers growing close to the crop. Dig one up: Striga is attached to the crop roots. Crops look drought-stressed even when the soil is moist.',
    cause: 'A parasitic weed that attaches to crop roots and steals water and food. One plant makes tens of thousands of tiny seeds that live in the soil for years.',
    actions: [
      'Pull Striga by hand before it flowers and remove it from the farm, so it does not seed.',
      'Feed the crop: organic manure and nitrogen fertiliser reduce the damage.',
    ],
    prevent: 'Rotate cereals with soybean, cowpea or groundnut (they trigger Striga seeds to germinate and die), use Striga-tolerant maize and sorghum varieties, and keep hand-pulling every season.',
  },
  {
    id: 'nitrogen-deficiency', crops: ['maize', 'sorghum', 'millet', 'rice'], name: 'Nitrogen deficiency', kind: 'nutrient', track: false, urgency: 'low',
    symptoms: ['yellow lower leaves', 'v shaped yellowing from leaf tip', 'old leaves yellow', 'pale plants', 'light green crop', 'yellowing starting at tip of lower leaves'],
    check: 'Yellowing that starts on the OLDEST lower leaves, in a V shape from the tip along the midrib, usually points to lack of nitrogen. If yellow lines run along young leaves instead, think of streak virus.',
    cause: 'Not enough nitrogen in the soil for the crop, common on sandy or long-cropped soils and after heavy rain washes fertiliser away.',
    actions: [
      'Apply a nitrogen top dressing (for example urea or CAN) beside the plants, not on the leaves, when the soil is moist, and cover it with soil.',
      'Add well-rotted manure or compost for the long term.',
    ],
    prevent: 'Split fertiliser into two or three doses, rotate with legumes, and add organic matter.',
  },
  {
    id: 'cassava-mosaic', crops: ['cassava'], name: 'Cassava mosaic disease', kind: 'disease', track: true, urgency: 'medium',
    symptoms: ['yellow and green patches on leaves', 'mosaic leaves', 'twisted leaves', 'curled cassava leaves', 'distorted leaves', 'leaves smaller than normal', 'mottled leaves'],
    check: 'Leaves show a patchwork of yellow and green, and are often twisted, narrow or smaller than normal. Plants may be stunted and roots small.',
    cause: 'A virus spread by whiteflies and by planting stems cut from infected plants.',
    actions: [
      'Pull out and destroy infected plants early in the season, especially young ones.',
      'Never take planting stems from plants that show the symptoms.',
    ],
    prevent: 'Plant improved resistant varieties from IITA, your ADP or certified stem sellers, and use clean stems only.',
  },
  {
    id: 'cassava-mealybug', crops: ['cassava'], name: 'Cassava mealybug', kind: 'pest', track: false, urgency: 'medium',
    symptoms: ['bunchy top cassava', 'white cotton on shoot tip', 'shortened shoot', 'white insects on cassava', 'shoot tip bunched'],
    check: 'Look for small white waxy insects in clusters on the growing tip and under leaves, with a bunched, shortened shoot tip.',
    cause: 'Mealybug insects sucking sap, worse in the dry season.',
    actions: [
      'Cut off and burn badly affected shoot tips.',
      'Natural enemies released in Nigeria usually keep it under control, so avoid broad insecticide sprays that kill them.',
    ],
    prevent: 'Plant early in the rains so plants are strong before the dry season, and use clean stems.',
  },
  {
    id: 'cassava-green-mite', crops: ['cassava'], name: 'Cassava green mite', kind: 'pest', track: false, urgency: 'low',
    symptoms: ['yellow speckled cassava leaves', 'tiny yellow dots on leaves', 'small leaves at tip', 'candle stick shoot', 'leaves fall in dry season'],
    check: 'Young leaves at the tip are small, pale and covered in tiny yellow dots. Mites are very small green dots under the leaf, easier to see with a hand lens.',
    cause: 'Tiny mites that suck leaf sap, mainly in the dry season.',
    actions: [
      'Plants usually recover when the rains return.',
      'Avoid broad sprays that kill the predator mites that control them.',
    ],
    prevent: 'Use tolerant varieties and plant early in the rains.',
  },
  {
    id: 'cassava-bacterial-blight', crops: ['cassava'], name: 'Cassava bacterial blight', kind: 'disease', track: false, urgency: 'medium',
    symptoms: ['angular water soaked spots on cassava leaves', 'leaf wilting cassava', 'gum on cassava stem', 'shoot dieback', 'leaves dry and fall', 'brown angular spots'],
    check: 'Look for angular, water-soaked spots on leaves that turn brown, wilting leaves, sticky gum on young stems and shoots dying back from the tip.',
    cause: 'A bacterial disease spread by infected stems, rain splash and tools.',
    actions: [
      'Remove and burn affected plants and plant parts.',
      'Clean cutting tools between plants.',
    ],
    prevent: 'Use clean stems from healthy fields, resistant varieties, and rotate with non-cassava crops.',
  },
  {
    id: 'tuta-absoluta', crops: ['tomato'], name: 'Tomato leaf miner (Tuta absoluta, "tomato Ebola")', kind: 'pest', track: true, urgency: 'high',
    symptoms: ['tomato leaves drying', 'white blotches in tomato leaves', 'mines in leaves', 'tunnels in leaves', 'holes in tomato fruit', 'tomato ebola', 'leaves look burnt', 'small caterpillars in tomato'],
    check: 'Hold a leaf against the light. Irregular see-through blotches (mines) with a small caterpillar and black droppings inside point to Tuta absoluta. Fruits may have small holes near the stalk.',
    cause: 'Caterpillars of a small moth. In 2016 it destroyed large tomato areas in Kaduna and other states, which is why people call it "tomato Ebola".',
    actions: [
      'Act fast: pick and destroy mined leaves and damaged fruit in a sealed bag or by burning. Do not leave them on the farm.',
      'Use pheromone traps or water traps with a lamp at night to catch the moths, where you can get them.',
      'If you spray, use an insecticide registered for Tuta absoluta and change the active ingredient between sprays, because the pest builds resistance quickly.',
      'Ask your ADP or extension officer early. Neighbouring farms should act together.',
    ],
    prevent: 'Use clean seedlings, remove old tomato plants and weeds like nightshade after harvest, and rotate away from tomato, pepper and garden egg.',
  },
  {
    id: 'tomato-early-blight', crops: ['tomato'], name: 'Early blight', kind: 'disease', track: false, urgency: 'medium',
    symptoms: ['brown spots with rings on lower leaves', 'target spots', 'concentric rings', 'old tomato leaves yellow with spots', 'dark spots on lower tomato leaves'],
    check: 'Brown spots with rings like a target, starting on the older lower leaves, often with yellowing around the spot.',
    cause: 'A fungus (Alternaria) that spreads by rain splash and survives on old plant debris.',
    actions: [
      'Remove and destroy affected lower leaves.',
      'Water at the base, not over the leaves, and in the morning.',
      'A registered fungicide (for example mancozeb or copper-based) can protect healthy leaves.',
    ],
    prevent: 'Rotate crops, stake and mulch plants, space them for air flow and clear old debris.',
  },
  {
    id: 'tomato-late-blight', crops: ['tomato'], name: 'Late blight', kind: 'disease', track: false, urgency: 'high',
    symptoms: ['dark greasy patches on tomato leaves', 'white mould under leaf', 'brown firm patches on fruit', 'tomato plants collapse in cool wet weather', 'water soaked dark patches'],
    check: 'Large dark, greasy-looking patches on leaves and stems, often with white mould under the leaf in the morning, and firm brown patches on green fruit. It spreads very fast in cool, wet weather.',
    cause: 'A water mould (Phytophthora) favoured by cool, wet and humid weather.',
    actions: [
      'Remove and destroy infected plants quickly, away from the farm.',
      'Protect healthy plants with a registered fungicide for late blight before more rain.',
    ],
    prevent: 'Avoid overhead watering, give plants space, and do not plant tomato next to potato.',
  },
  {
    id: 'bacterial-wilt', crops: ['tomato', 'pepper'], name: 'Bacterial wilt', kind: 'disease', track: false, urgency: 'high',
    symptoms: ['whole plant wilts suddenly', 'plant wilts while leaves still green', 'wilting in afternoon', 'sudden wilting', 'plant dies quickly', 'brown inside stem'],
    check: 'The plant wilts suddenly while leaves are still green. Cut the lower stem and put it in a clear glass of water: milky white threads flowing out confirm bacterial wilt.',
    cause: 'Bacteria (Ralstonia) living in the soil and entering through the roots. No spray cures it.',
    actions: [
      'Pull out wilted plants with the soil around the roots and destroy them away from the farm.',
      'Do not water from the infected spot to healthy rows. Clean tools and boots.',
    ],
    prevent: 'Rotate with maize, sorghum or rice for at least 3 seasons, use resistant varieties or grafted seedlings, and avoid waterlogged spots.',
  },
  {
    id: 'blossom-end-rot', crops: ['tomato', 'pepper'], name: 'Blossom end rot', kind: 'disorder', track: false, urgency: 'low',
    symptoms: ['black bottom of tomato fruit', 'dark sunken patch at fruit bottom', 'rotten end of fruit', 'leathery black spot under fruit'],
    check: 'A dark, sunken, leathery patch at the bottom (flower end) of the fruit, while the plant itself looks healthy.',
    cause: 'Not a disease: the fruit lacks calcium, usually because watering is uneven.',
    actions: [
      'Water regularly and evenly, and mulch to keep the soil moist.',
      'Remove affected fruits. New fruits will be fine once watering is steady.',
    ],
    prevent: 'Even watering, mulch, and liming acidic soils based on a soil test.',
  },
  {
    id: 'rice-blast', crops: ['rice'], name: 'Rice blast', kind: 'disease', track: false, urgency: 'high',
    symptoms: ['diamond shaped spots on rice leaves', 'eye shaped spots grey centre', 'neck of panicle turns black', 'panicle breaks', 'white empty grains', 'neck rot'],
    check: 'Spindle or eye-shaped spots with grey centres and brown edges on leaves. At heading, the neck below the panicle turns dark and breaks, leaving empty white grains.',
    cause: 'A fungus favoured by high humidity, cool nights and too much nitrogen.',
    actions: [
      'Do not add more nitrogen fertiliser while the disease is active.',
      'A registered fungicide for blast, applied around booting and heading, protects the panicle. Ask your extension officer about timing.',
    ],
    prevent: 'Plant resistant varieties, use clean seed, split nitrogen doses and burn or remove infected straw.',
  },
  {
    id: 'rice-yellow-mottle', crops: ['rice'], name: 'Rice yellow mottle virus', kind: 'disease', track: true, urgency: 'medium',
    symptoms: ['yellow orange rice leaves', 'mottled yellow rice', 'stunted rice', 'fewer tillers', 'empty grains', 'yellow streaks on rice leaves'],
    check: 'Young leaves show yellow-green mottling and streaks, plants are stunted with fewer tillers, and grains are often empty.',
    cause: 'A virus spread by beetles, by contact and by infected stubble. No cure once infected.',
    actions: [
      'Remove and destroy infected plants early.',
      'Do not move from infected to healthy plots without cleaning hands and tools.',
    ],
    prevent: 'Use resistant varieties, destroy stubble and volunteer rice after harvest, and avoid staggered planting next to infected fields.',
  },
  {
    id: 'gall-midge', crops: ['rice'], name: 'African rice gall midge', kind: 'pest', track: false, urgency: 'medium',
    symptoms: ['onion leaf', 'silver shoot', 'tube like shoot', 'hollow tube instead of leaf', 'rice tillers become tubes'],
    check: 'Instead of a normal leaf, the tiller forms a pale, hollow tube that looks like an onion leaf (called a silver shoot). That tiller will not produce a panicle.',
    cause: 'Larvae of a small fly that feed inside the growing point.',
    actions: [
      'Remove grassy weeds around the field, where the midge breeds.',
      'Ask your extension officer before spraying, because sprays are rarely economic.',
    ],
    prevent: 'Plant early and at the same time as neighbours, use tolerant varieties and avoid too much nitrogen early.',
  },
  {
    id: 'yam-anthracnose', crops: ['yam'], name: 'Yam anthracnose (dieback)', kind: 'disease', track: false, urgency: 'medium',
    symptoms: ['black spots on yam leaves', 'yam leaves turn black', 'vines dying back', 'yam vine dries', 'leaves scorched', 'dark patches on yam leaves'],
    check: 'Small dark brown or black spots on leaves and vines that join up, then the leaves and vine tips blacken and die back.',
    cause: 'A fungus (Colletotrichum) spread by rain splash and infected setts.',
    actions: [
      'Remove and burn badly affected vines.',
      'A registered fungicide can protect healthy foliage in very wet periods.',
    ],
    prevent: 'Plant healthy setts, use tolerant varieties, stake vines and rotate fields.',
  },
  {
    id: 'yam-tuber-rot', crops: ['yam'], name: 'Yam tuber rot and nematodes', kind: 'disease', track: false, urgency: 'medium',
    symptoms: ['yam rotting in barn', 'cracked yam skin', 'dry rot in yam', 'galls on yam', 'brown under yam skin', 'yam rot in storage'],
    check: 'Cracked or knobbly skin, dark brown dry tissue just under the skin (nematodes), or soft wet rot spreading in storage.',
    cause: 'Nematodes in the soil and fungi or bacteria entering through wounds.',
    actions: [
      'Sort stored yams every week and remove rotting ones at once.',
      'Handle tubers gently and cure them in shade before storage.',
    ],
    prevent: 'Use clean seed yam (for example from minisett or certified sources), rotate fields and store in a cool, airy barn.',
  },
  {
    id: 'maruca', crops: ['cowpea'], name: 'Maruca pod borer', kind: 'pest', track: false, urgency: 'high',
    symptoms: ['flowers webbed together', 'holes in cowpea pods', 'caterpillar in pods', 'flowers dropping', 'webbing on flowers', 'pods damaged'],
    check: 'Flowers and pods stuck together with webbing, with caterpillars and droppings inside, and holes in pods.',
    cause: 'Caterpillars of the Maruca moth, the most damaging cowpea pest at flowering.',
    actions: [
      'Scout from the start of flowering. Spray at flowering and early podding if pods are being bored.',
      'Neem extract is a low-cost option. Registered insecticides for cowpea are also used.',
      'If you plant improved PBR (Bt) cowpea approved in Nigeria, follow the seller guidance.',
    ],
    prevent: 'Plant on time, intercrop with maize or sorghum, and use improved varieties.',
  },
  {
    id: 'aphids', crops: ['cowpea', 'groundnut', 'pepper', 'okra', 'tomato'], name: 'Aphids', kind: 'pest', track: false, urgency: 'low',
    symptoms: ['small black insects on shoots', 'sticky leaves', 'curled young leaves', 'ants on plant', 'black insects under leaves', 'green insects on leaves'],
    check: 'Clusters of small soft black or green insects on young shoots and under leaves, often with sticky honeydew and ants.',
    cause: 'Sap-sucking insects that also spread plant viruses.',
    actions: [
      'Spray with neem extract or a mild soap solution, under the leaves.',
      'Ladybird beetles eat aphids, so avoid broad sprays where they are present.',
    ],
    prevent: 'Plant early, keep weeds down and remove volunteer plants.',
  },
  {
    id: 'groundnut-rosette', crops: ['groundnut'], name: 'Groundnut rosette disease', kind: 'disease', track: true, urgency: 'medium',
    symptoms: ['stunted groundnut', 'bushy groundnut', 'yellow groundnut leaves', 'small crinkled leaves', 'rosette'],
    check: 'Plants are very stunted and bushy, with small, crinkled, yellow or dark green leaves. Plants infected early give few or no nuts.',
    cause: 'A virus complex spread by aphids.',
    actions: [
      'Pull out infected plants early.',
      'Control aphids early in the season.',
    ],
    prevent: 'Plant early with the rains at close spacing, use rosette-resistant varieties (for example from ICRISAT or your ADP).',
  },
  {
    id: 'groundnut-leaf-spot', crops: ['groundnut'], name: 'Groundnut leaf spots', kind: 'disease', track: false, urgency: 'medium',
    symptoms: ['brown spots on groundnut leaves', 'black spots on groundnut', 'leaves falling groundnut', 'spots with yellow halo'],
    check: 'Round brown spots with a yellow halo (early leaf spot) or dark black spots (late leaf spot). Leaves fall early.',
    cause: 'Fungal diseases favoured by humid weather and old crop debris.',
    actions: [
      'A registered fungicide can protect leaves if the disease starts early in the season.',
    ],
    prevent: 'Rotate crops, remove old haulms and use tolerant varieties.',
  },
  {
    id: 'aflatoxin', crops: ['groundnut', 'maize'], name: 'Aflatoxin mould in storage', kind: 'storage', track: false, urgency: 'high',
    symptoms: ['green mould on grain', 'mouldy groundnut', 'yellow green powder on nuts', 'mould in store', 'bitter nuts'],
    check: 'Yellow-green or grey-green powdery mould on grains or nuts, often after harvesting late or drying on bare ground.',
    cause: 'Aspergillus moulds that can produce aflatoxin, a poison that harms people and animals even when cooked.',
    actions: [
      'Do not eat, sell or feed animals mouldy grain or nuts. Sort them out and destroy them.',
      'Dry produce quickly on tarpaulin, not on bare soil, to safe moisture before storage.',
    ],
    prevent: 'Harvest on time, dry well on tarpaulin, store in clean, dry, airy places, and ask about the Aflasafe biocontrol product registered in Nigeria.',
  },
  {
    id: 'storage-weevils', crops: ['cowpea', 'maize', 'sorghum', 'rice'], name: 'Storage weevils and bruchids', kind: 'storage', track: false, urgency: 'medium',
    symptoms: ['holes in stored beans', 'weevils in grain', 'insects in store', 'powder in stored grain', 'beans with round holes'],
    check: 'Round holes in stored grain or beans, fine powder, and small beetles crawling in the store.',
    cause: 'Storage beetles (bruchids in beans, weevils in maize and rice) that multiply fast in storage.',
    actions: [
      'For beans, use hermetic triple-layer bags (PICS bags). Fill, tie each layer tightly, and the insects die without air.',
      'Sieve and dry grain in the sun before storing.',
    ],
    prevent: 'Clean the store, use hermetic bags or airtight containers, and never mix old and new grain.',
  },
  {
    id: 'pepper-virus', crops: ['pepper', 'tomato', 'okra'], name: 'Leaf curl or mosaic virus', kind: 'disease', track: false, urgency: 'medium',
    symptoms: ['curled pepper leaves', 'leaves curl upward', 'yellow mosaic on pepper', 'stunted pepper', 'small deformed fruit', 'puckered leaves', 'leaf curl'],
    check: 'Young leaves are curled, puckered or mottled yellow and green, plants are stunted and fruits small or deformed. Whiteflies or aphids are often present.',
    cause: 'Viruses spread by whiteflies, aphids or thrips. Infected plants cannot be cured.',
    actions: [
      'Pull out infected plants early to stop the spread.',
      'Control the insects that carry the virus, for example with neem extract or yellow sticky traps.',
    ],
    prevent: 'Use healthy seedlings raised under net, remove weeds and do not plant new crops next to old infected ones.',
  },
  {
    id: 'pepper-anthracnose', crops: ['pepper'], name: 'Pepper anthracnose (fruit rot)', kind: 'disease', track: false, urgency: 'medium',
    symptoms: ['sunken spots on pepper fruit', 'rotting pepper fruit', 'black rings on fruit', 'pepper fruit rot', 'soft spots on pepper'],
    check: 'Round, sunken, water-soaked spots on ripening fruit, later with dark rings or orange spore masses.',
    cause: 'A fungus (Colletotrichum) spread by rain splash and infected seed.',
    actions: [
      'Pick and destroy infected fruits.',
      'A registered fungicide can protect fruit during wet weather.',
    ],
    prevent: 'Use clean seed, rotate crops and avoid overhead watering.',
  },
  {
    id: 'banana-bunchy-top', crops: ['plantain'], name: 'Banana bunchy top disease', kind: 'disease', track: true, urgency: 'high',
    symptoms: ['bunched leaves at top', 'narrow upright leaves', 'dark green streaks on leaf stalk', 'plantain not fruiting', 'stunted plantain', 'leaves bunched together'],
    check: 'New leaves are narrow, stiff and bunched together at the top, with yellow edges and dark green dot-dash streaks on the leaf veins and stalk. Plants rarely produce a bunch.',
    cause: 'A virus spread by banana aphids and by planting suckers from infected mats.',
    actions: [
      'Report it to your ADP or extension officer, because it spreads fast between farms.',
      'Uproot the whole infected mat, including suckers, and destroy it.',
    ],
    prevent: 'Plant clean suckers from healthy fields or certified tissue culture plants only.',
  },
  {
    id: 'black-sigatoka', crops: ['plantain'], name: 'Black sigatoka (leaf streak)', kind: 'disease', track: false, urgency: 'medium',
    symptoms: ['black streaks on plantain leaves', 'plantain leaves dry early', 'brown streaks on banana leaves', 'leaves dying from edge'],
    check: 'Small dark brown to black streaks on the underside of leaves that join into large black dead areas. Many leaves dry before the bunch fills.',
    cause: 'A fungus spread by wind and rain.',
    actions: [
      'Cut off and remove badly affected leaves (deleafing) and lay them face down on the ground.',
    ],
    prevent: 'Good spacing and drainage, desuckering, and tolerant varieties.',
  },
  {
    id: 'onion-thrips', crops: ['onion'], name: 'Onion thrips', kind: 'pest', track: false, urgency: 'medium',
    symptoms: ['silver patches on onion leaves', 'white streaks on onion leaves', 'onion leaf tips dry', 'tiny insects in onion leaves'],
    check: 'Silvery or whitish streaks on the leaves and tiny slender insects hiding between the leaves near the neck.',
    cause: 'Thrips insects that rasp the leaf surface, worse in hot dry weather.',
    actions: [
      'Overhead irrigation or a strong water spray reduces thrips numbers.',
      'Use a registered product for thrips if damage spreads, rotating active ingredients.',
    ],
    prevent: 'Remove crop debris, avoid planting next to older onions and use good spacing.',
  },
  {
    id: 'downy-mildew', crops: ['sorghum', 'millet', 'maize'], name: 'Downy mildew', kind: 'disease', track: false, urgency: 'medium',
    symptoms: ['white powder under leaves', 'leaves striped and shredded', 'green ear', 'head turns leafy', 'pale stripes on leaves', 'leaf shredding'],
    check: 'Pale yellow stripes on leaves with white downy growth underneath in the morning, leaves shredding, and in millet the head turning into a leafy "green ear".',
    cause: 'A soil- and seed-borne water mould.',
    actions: [
      'Remove and burn infected plants before they spread spores.',
    ],
    prevent: 'Use resistant varieties and seed treated with a registered seed dressing, and rotate crops.',
  },
  {
    id: 'soybean-rust', crops: ['soybean'], name: 'Soybean rust', kind: 'disease', track: false, urgency: 'medium',
    symptoms: ['small brown spots under soybean leaves', 'rusty powder on leaves', 'soybean leaves yellow and fall early', 'tan or reddish brown lesions', 'leaves drop before pods fill'],
    check: 'Look under the lower leaves for tiny tan or reddish-brown spots with raised pustules that release a rusty powder. Leaves turn yellow and fall early, before the pods fill.',
    cause: 'A fungus (Phakopsora) spread by wind, favoured by long wet and humid periods.',
    actions: [
      'If it starts before flowering or early podding, a registered fungicide for soybean rust can protect the remaining leaves. Ask your extension officer about timing.',
      'After harvest, remove or bury crop debris.',
    ],
    prevent: 'Plant rust-tolerant varieties (IITA has released some for Nigeria), plant on time and rotate with cereals.',
  },
  {
    id: 'termites', crops: ['maize', 'groundnut', 'yam', 'cassava', 'sorghum', 'millet'], name: 'Termites', kind: 'pest', track: false, urgency: 'medium',
    symptoms: ['plants falling over', 'roots eaten', 'mud tunnels on stem', 'white ants', 'plants wilting and dying in patches', 'hollow stems with soil'],
    check: 'Plants wilt and fall over in patches, with soil-covered tunnels on stems and roots, and white ant-like insects in the soil.',
    cause: 'Termites, worse in dry spells and on fields with little organic matter.',
    actions: [
      'Remove the queen by digging out nearby mounds where practical.',
      'Water stressed plants if possible, because termites attack stressed plants first.',
    ],
    prevent: 'Keep crops healthy, add well-rotted manure rather than fresh crop residue near seedlings, and harvest on time.',
  },
  {
    id: 'locusts', crops: ['maize', 'sorghum', 'millet', 'rice', 'cowpea', 'groundnut'], name: 'Locusts or grasshopper swarms', kind: 'pest', track: true, urgency: 'high',
    symptoms: ['swarm of grasshoppers', 'locusts', 'many grasshoppers eating crops', 'crops eaten overnight'],
    check: 'Large numbers of grasshoppers or locusts moving through farms and eating everything green.',
    cause: 'Migratory locusts or grasshopper outbreaks.',
    actions: [
      'Report it at once to your ADP, state Ministry of Agriculture or the Federal Department of Pest Control, because control is coordinated by government.',
      'Do not try to spray large swarms yourself.',
    ],
    prevent: 'Report early sightings of hoppers, before they form swarms.',
  },
];

const STOP = new Set('a an the and or of on in my is are its it with to at for has have from very some this that they their them there leaf leaves plant plants farm'.split(' '));

export function tokens(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter((w) => w && !STOP.has(w))
    .map((w) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w));
}

const ALIASES = Object.entries(CROPS).flatMap(([crop, list]) => list.map((a) => [a, crop])).sort((a, b) => b[0].length - a[0].length);

export function normaliseCrop(name) {
  const n = String(name || '').toLowerCase().trim();
  if (!n) return null;
  for (const [a, crop] of ALIASES) {
    if (n === a || new RegExp(`(^|[^a-z])${a.replace(/[-\s]/g, '[-\\s]')}([^a-z]|$)`).test(n)) return crop;
  }
  return null;
}

// Rank problems for a crop and a free-text symptom description.
export function searchProblems(crop, description, limit = 3) {
  const c = normaliseCrop(crop);
  const q = new Set(tokens(description));
  const scored = PROBLEMS.filter((p) => !c || p.crops.includes(c)).map((p) => {
    let score = 0;
    for (const s of p.symptoms) {
      const st = tokens(s);
      const hit = st.filter((t) => q.has(t)).length;
      if (hit) score += hit / st.length + (hit === st.length ? 1 : 0);
    }
    for (const t of tokens(p.name)) if (q.has(t)) score += 1.5;
    return { p, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  return { crop: c, matches: scored.slice(0, limit).map(({ p, score }) => ({ ...p, score: Math.round(score * 100) / 100 })) };
}

export function getProblem(id) {
  return PROBLEMS.find((p) => p.id === id) || null;
}
