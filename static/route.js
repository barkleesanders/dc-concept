// Pure routing for the one-box demo: emergency first, then keyword rules. No model, no network.
// Each entry is one alternative, wrapped in word boundaries below. Word forms are listed out
// (stabbed, overdosing, broke in) because a bare stem like "stab" never matches "stabbed".
const A = "['\u2019]?"; // optional straight or curly apostrophe, as in can't / can\u2019t
const VACCINE = "(?<!\\b(?:flu|booster|vaccine|covid|tetanus|allergy|b12)\\s)";
const EMERGENCY_TERMS = [
  "911", "fires?(?!\\s*hydrant)", "on fire", "flames?", "incendio", "fuego",
  "guns?", "shotguns?", "gunshots?", "gunfire", "gunman", "shooting", "shooter", "shootout", VACCINE + "shots",
  "(?:was|were|been|got|gets|get|getting|being)\\s+shot", "shot\\s+(?:at|dead|him|her|them|me|us|someone|somebody|my)",
  "knife", "knives", "stab(?:s|bed|bing)?", "weapons?",
  "injured", "bleeding", "unconscious", "collaps(?:e|ed|es|ing)",
  "chest pain", "heart attack", "chok(?:e|ed|es|ing)", "drown(?:s|ed|ing)?",
  "overdos(?:e|ed|es|ing)",
  "(?:not|stopped|isn" + A + "t|wasn" + A + "t|aren" + A + "t|no longer|trouble|difficulty)\\s+breathing",
  "(?:can" + A + "t|cannot|can not|couldn" + A + "t|unable to|struggling to)\\s+breathe?",
  "gas leak", "smell(?:s|ing)?\\s+(?:of\\s+)?gas", "downed\\s+(?:power\\s+)?lines?",
  "break[- ]?ins?", "breaking[- ]?in", "broke[- ]?in(?!\\s*(?:half|two|pieces))", "break(?:s|ing)?\\s+into", "broke(?:n)?\\s+into(?!\\s*(?:pieces|bits))",
  "burglar(?:y|s|ized)?", "intruders?",
  "assault(?:s|ed|ing)?", "suicid\\w*", "in danger",
];
export const EMERGENCY = new RegExp(`\\b(?:${EMERGENCY_TERMS.join("|")})\\b`, "i");
export const RULES = [
  { id: "pothole", name: "Pothole repair", to: "District Department of Transportation", words: ["pothole", "potholes", "road damage", "crater", "asphalt"] },
  { id: "streetlight", name: "Streetlight repair", to: "District Department of Transportation", words: ["streetlight", "street light", "lamp post", "light is out", "light out"] },
  { id: "sidewalk", name: "Sidewalk repair", to: "District Department of Transportation", words: ["sidewalk", "curb", "broken pavement"] },
  { id: "dumping", name: "Illegal dumping", to: "Department of Public Works", words: ["dumping", "dumped", "mattress", "furniture", "debris", "tires"] },
  { id: "trash", name: "Missed trash or recycling pickup", to: "Department of Public Works", words: ["trash", "garbage", "recycling", "missed pickup", "bin"] },
  { id: "graffiti", name: "Graffiti removal", to: "Department of Public Works", words: ["graffiti", "spray paint", "tagged", "vandalism"] },
  { id: "abandoned", name: "Abandoned vehicle", to: "Department of Public Works", words: ["abandoned car", "abandoned vehicle", "no plates"] },
  { id: "rodent", name: "Rodent inspection", to: "DC Health", words: ["rat", "rats", "rodent", "mice"] },
  { id: "tree", name: "Tree inspection or removal", to: "District Department of Transportation", words: ["tree", "branch", "limb"] },
  { id: "parking", name: "Parking enforcement", to: "Department of Public Works", words: ["blocked driveway", "double parked", "illegally parked", "parked on"] },
  { id: "housing", name: "Housing code inspection", to: "Department of Buildings", words: ["no heat", "landlord", "mold", "leak in", "no hot water", "apartment"] },
];
const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function route(text) {
  const t = String(text || "").trim();
  if (EMERGENCY.test(t)) return { kind: "emergency" };
  const scored = RULES.map((rule) => ({ rule, matched: rule.words.filter((w) => new RegExp(`\\b${esc(w)}\\b`, "i").test(t)) }))
    .filter((s) => s.matched.length)
    .sort((a, b) => b.matched.join("").length - a.matched.join("").length);
  if (!scored.length) return { kind: "ask", choices: RULES };
  return { kind: "match", rule: scored[0].rule, matched: scored[0].matched, strong: scored.length === 1, others: scored.slice(1).map((s) => s.rule) };
}
