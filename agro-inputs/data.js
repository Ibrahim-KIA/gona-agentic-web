// Demo catalogue for Tsiro Agro Inputs, a made-up agro-dealer used to show how an
// agent website shares its stock with partner sites. No real products are sold here.
// Products are named by type, never by brand. Prices are demo prices in naira.
export const SHOP = {
  name: "Tsiro Agro Inputs (demo shop)",
  short_name: "Tsiro Agro Inputs",
  demo_notice: "This is a demo agro-dealer made for the Open Agentic Web hackathon. Prices and stock are examples, and no real goods are sold or held.",
  area: "Samaru, Zaria, Kaduna State (demo address)",
  place: "samaru",
  hours: "Monday to Saturday, 8 am to 6 pm. Closed on Sunday.",
  pickup_rules: "Reserved items are held until 6 pm on the pickup day. Pay in cash or by bank transfer when you collect. No delivery.",
  advice_rule: "We sell registered products only and do not advise doses. Follow the product label, wear protective gear, and ask an extension officer about a serious problem.",
  max_per_reservation: 20,
  hold_days: 7,
};

// for: problem_ids from the Gona crop guide that this item helps with.
export const PRODUCTS = [
  { id: "hermetic-bag-100kg", name: "Hermetic storage bag, triple layer, 100 kg (PICS-type)", category: "storage", unit: "bag", price: 3500, stock: 240, for: ["storage-weevils", "aflatoxin"], keywords: "pics bag beans cowpea grain storage weevil bruchid" },
  { id: "tarpaulin-drying", name: "Drying tarpaulin, 4 m by 6 m", category: "storage", unit: "sheet", price: 8000, stock: 35, for: ["aflatoxin"], keywords: "drying groundnut maize mould tarpaulin" },
  { id: "aflatoxin-biocontrol", name: "Aflatoxin biocontrol product (registered), 10 kg", category: "biological", unit: "pack", price: 9500, stock: 18, for: ["aflatoxin"], keywords: "aflatoxin groundnut maize biocontrol" },
  { id: "neem-oil-1l", name: "Neem oil, 1 litre", category: "biological", unit: "bottle", price: 4000, stock: 60, for: ["aphids", "onion-thrips", "cassava-green-mite", "fall-armyworm"], keywords: "neem botanical organic aphid thrips" },
  { id: "bt-biopesticide", name: "Bt (Bacillus thuringiensis) biopesticide, 500 g", category: "biological", unit: "pack", price: 6500, stock: 25, for: ["fall-armyworm", "maruca", "tuta-absoluta", "maize-stem-borer"], keywords: "bt caterpillar armyworm pod borer miner biological" },
  { id: "emamectin-insecticide", name: "Emamectin benzoate insecticide (registered), 100 ml", category: "insecticide", unit: "bottle", price: 3800, stock: 40, for: ["fall-armyworm", "tuta-absoluta", "maruca"], keywords: "armyworm caterpillar insecticide tuta miner leafminer" },
  { id: "spinetoram-insecticide", name: "Spinetoram insecticide (registered), 100 ml", category: "insecticide", unit: "bottle", price: 7500, stock: 12, for: ["fall-armyworm", "tuta-absoluta", "onion-thrips"], keywords: "armyworm thrips tuta miner leafminer insecticide" },
  { id: "mancozeb-fungicide", name: "Mancozeb fungicide (registered), 1 kg", category: "fungicide", unit: "pack", price: 5200, stock: 30, for: ["tomato-early-blight", "tomato-late-blight", "yam-anthracnose", "pepper-anthracnose", "groundnut-leaf-spot", "black-sigatoka", "downy-mildew"], keywords: "blight leafspot spots fungicide anthracnose" },
  { id: "copper-fungicide", name: "Copper fungicide (registered), 500 g", category: "fungicide", unit: "pack", price: 4800, stock: 22, for: ["tomato-late-blight", "cassava-bacterial-blight", "downy-mildew"], keywords: "copper blight fungicide" },
  { id: "tuta-pheromone-traps", name: "Tuta absoluta pheromone trap kit (5 traps and lures)", category: "monitoring", unit: "kit", price: 9000, stock: 10, for: ["tuta-absoluta"], keywords: "tuta tomato trap pheromone leafminer miner" },
  { id: "yellow-sticky-traps", name: "Yellow sticky traps, pack of 20", category: "monitoring", unit: "pack", price: 2500, stock: 45, for: ["aphids", "onion-thrips", "pepper-virus", "maize-streak"], keywords: "whitefly aphid thrips leafhopper sticky trap" },
  { id: "ppe-kit", name: "Spraying protection kit: gloves, mask, goggles", category: "safety", unit: "kit", price: 3000, stock: 70, for: [], keywords: "gloves mask goggles protection safety ppe" },
  { id: "knapsack-sprayer-16l", name: "Knapsack sprayer, 16 litres", category: "equipment", unit: "sprayer", price: 28000, stock: 8, for: [], keywords: "sprayer knapsack pump" },
  { id: "maize-seed-streak-resistant", name: "Improved maize seed, streak-resistant variety, 10 kg", category: "seed", unit: "bag", price: 12000, stock: 20, for: ["maize-streak"], keywords: "maize seed streak resistant improved" },
  { id: "maize-seed-striga-tolerant", name: "Improved maize seed, Striga-tolerant variety, 10 kg", category: "seed", unit: "bag", price: 13500, stock: 16, for: ["striga"], keywords: "maize seed striga witchweed tolerant" },
  { id: "cassava-cuttings-cmd-resistant", name: "Clean cassava stems, mosaic-resistant variety, bundle of 50", category: "seed", unit: "bundle", price: 6000, stock: 30, for: ["cassava-mosaic", "cassava-bacterial-blight"], keywords: "cassava stem cutting mosaic resistant clean" },
  { id: "urea-50kg", name: "Urea fertiliser, 50 kg", category: "fertiliser", unit: "bag", price: 38000, stock: 25, for: ["nitrogen-deficiency"], keywords: "urea nitrogen fertiliser yellow leaves" },
  { id: "npk-50kg", name: "NPK 15-15-15 fertiliser, 50 kg", category: "fertiliser", unit: "bag", price: 36000, stock: 30, for: ["nitrogen-deficiency"], keywords: "npk fertiliser compound" },
  { id: "calcium-nitrate", name: "Calcium nitrate fertiliser, 5 kg", category: "fertiliser", unit: "pack", price: 7000, stock: 14, for: ["blossom-end-rot"], keywords: "calcium blossom end rot tomato pepper" },
];
