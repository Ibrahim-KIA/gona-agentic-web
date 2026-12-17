// Demo reports for Gona Pest Watch, a made-up community board used to show how an agent
// website shares reports with partner sites. Dates are counted back from today, so the
// demo always looks current. These are not real sightings.
export const BOARD = {
  name: "Gona Pest Watch (demo board)",
  short_name: "Gona Pest Watch",
  demo_notice: "This is a demo board made for the Open Agentic Web hackathon. The seeded reports are examples, not real sightings.",
  covers: "Farmers' reports of crop pests and diseases in northern and central Nigeria, so neighbours and extension workers see outbreaks early.",
  how_reports_work: "A report names the crop, the likely problem from the Gona crop guide and the nearest town. It never holds a name or phone number. Reports are not checked by an expert.",
  radius_km: 60,
  window_days: 14,
};

// days_ago: how long before today it was reported. count: farmers who reported it.
export const SEED = [
  { crop: "maize", problem_id: "fall-armyworm", place: "zaria", days_ago: 1, count: 3 },
  { crop: "maize", problem_id: "fall-armyworm", place: "giwa", days_ago: 3, count: 2 },
  { crop: "maize", problem_id: "fall-armyworm", place: "funtua", days_ago: 4, count: 4 },
  { crop: "maize", problem_id: "fall-armyworm", place: "ikara", days_ago: 9, count: 1 },
  { crop: "tomato", problem_id: "tuta-absoluta", place: "samaru", days_ago: 2, count: 2 },
  { crop: "tomato", problem_id: "tuta-absoluta", place: "kano", days_ago: 5, count: 5 },
  { crop: "tomato", problem_id: "tomato-late-blight", place: "jos", days_ago: 6, count: 2 },
  { crop: "maize", problem_id: "maize-streak", place: "soba", days_ago: 8, count: 1 },
  { crop: "maize", problem_id: "striga", place: "malumfashi", days_ago: 11, count: 2 },
  { crop: "cassava", problem_id: "cassava-mosaic", place: "kaduna", days_ago: 7, count: 2 },
  { crop: "onion", problem_id: "onion-thrips", place: "kura", days_ago: 4, count: 3 },
  { crop: "beans", problem_id: "maruca", place: "zaria", days_ago: 10, count: 1 },
  { crop: "rice", problem_id: "rice-blast", place: "bida", days_ago: 6, count: 2 },
  { crop: "groundnut", problem_id: "groundnut-rosette", place: "katsina", days_ago: 12, count: 1 },
  { crop: "maize", problem_id: "fall-armyworm", place: "ibadan", days_ago: 20, count: 2 },
];
