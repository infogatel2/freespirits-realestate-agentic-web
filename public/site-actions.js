// src/data/demo-properties.ts
var demoProperties = [
  {
    id: "thess-001",
    title: "Renovated 3-bedroom apartment with large terrace",
    transactionType: "rent",
    propertyType: "apartment",
    neighborhood: "Analipsi",
    city: "Thessaloniki",
    price: 720,
    areaSqm: 82,
    bedrooms: 3,
    bathrooms: 1,
    renovated: true,
    renovationYear: 2026,
    floor: 3,
    features: ["large terrace", "natural gas", "air conditioning", "energy-efficient windows"],
    distanceMetroM: 650,
    distanceUniversityM: 3200,
    description: "Bright, cross-ventilated top-floor apartment with modern renovation and a generous terrace.",
    listingUrl: "https://realestate.fspirits.com/properties/demo-thess-001"
  },
  {
    id: "thess-002",
    title: "Modern 2-bedroom apartment near metro",
    transactionType: "rent",
    propertyType: "apartment",
    neighborhood: "Voulgari",
    city: "Thessaloniki",
    price: 690,
    areaSqm: 74,
    bedrooms: 2,
    bathrooms: 1,
    renovated: true,
    renovationYear: 2025,
    floor: 2,
    features: ["balcony", "heat pump", "air conditioning", "elevator"],
    distanceMetroM: 280,
    distanceUniversityM: 4100,
    description: "Recently renovated apartment with efficient heating and excellent metro access.",
    listingUrl: "https://realestate.fspirits.com/properties/demo-thess-002"
  },
  {
    id: "thess-003",
    title: "Renovated 2-bedroom city apartment with balcony",
    transactionType: "rent",
    propertyType: "apartment",
    neighborhood: "Toumba",
    city: "Thessaloniki",
    price: 640,
    areaSqm: 76,
    bedrooms: 2,
    bathrooms: 1,
    renovated: true,
    renovationYear: 2024,
    floor: 1,
    features: ["balcony", "natural gas", "storage", "double glazing"],
    distanceMetroM: 1400,
    distanceUniversityM: 2100,
    description: "Comfortable renovated home in a residential area with good access to the university district.",
    listingUrl: "https://realestate.fspirits.com/properties/demo-thess-003"
  },
  {
    id: "thess-004",
    title: "Spacious 3-bedroom apartment near universities",
    transactionType: "rent",
    propertyType: "apartment",
    neighborhood: "40 Ekklisies",
    city: "Thessaloniki",
    price: 740,
    areaSqm: 96,
    bedrooms: 3,
    bathrooms: 2,
    renovated: true,
    renovationYear: 2023,
    floor: 2,
    features: ["balcony", "storage", "natural gas"],
    distanceMetroM: 1900,
    distanceUniversityM: 850,
    description: "Large renovated apartment offering extra space and fast access to university campuses.",
    listingUrl: "https://realestate.fspirits.com/properties/demo-thess-004"
  },
  {
    id: "thess-005",
    title: "Affordable 2-bedroom apartment",
    transactionType: "rent",
    propertyType: "apartment",
    neighborhood: "Charilaou",
    city: "Thessaloniki",
    price: 570,
    areaSqm: 68,
    bedrooms: 2,
    bathrooms: 1,
    renovated: false,
    floor: 1,
    features: ["balcony", "natural gas"],
    distanceMetroM: 1200,
    distanceUniversityM: 3600,
    description: "Value-focused apartment with practical layout and good neighborhood amenities.",
    listingUrl: "https://realestate.fspirits.com/properties/demo-thess-005"
  },
  {
    id: "thess-006",
    title: "Compact renovated 1-bedroom near waterfront",
    transactionType: "rent",
    propertyType: "apartment",
    neighborhood: "Faliro",
    city: "Thessaloniki",
    price: 610,
    areaSqm: 52,
    bedrooms: 1,
    bathrooms: 1,
    renovated: true,
    renovationYear: 2026,
    floor: 4,
    features: ["balcony", "air conditioning", "elevator"],
    distanceMetroM: 700,
    distanceUniversityM: 2800,
    description: "Freshly renovated compact apartment suited to a single professional or couple.",
    listingUrl: "https://realestate.fspirits.com/properties/demo-thess-006"
  }
];

// src/domain/property.ts
var toSummary = (property) => ({
  id: property.id,
  title: property.title,
  transactionType: property.transactionType,
  propertyType: property.propertyType,
  neighborhood: property.neighborhood,
  city: property.city,
  price: property.price,
  areaSqm: property.areaSqm,
  bedrooms: property.bedrooms,
  renovated: property.renovated,
  features: property.features,
  listingUrl: property.listingUrl
});

// src/services/demoPropertyProvider.ts
var includesText = (value, query) => value.toLocaleLowerCase().includes(query.toLocaleLowerCase());
var demoPropertyProvider = {
  async search(criteria) {
    const limit = Math.max(1, Math.min(criteria.limit ?? 10, 20));
    return demoProperties.filter((property) => {
      if (criteria.transactionType && property.transactionType !== criteria.transactionType) return false;
      if (criteria.location) {
        const locationMatch = includesText(property.city, criteria.location) || includesText(property.neighborhood, criteria.location);
        if (!locationMatch) return false;
      }
      if (criteria.minPrice !== void 0 && property.price < criteria.minPrice) return false;
      if (criteria.maxPrice !== void 0 && property.price > criteria.maxPrice) return false;
      if (criteria.minBedrooms !== void 0 && property.bedrooms < criteria.minBedrooms) return false;
      if (criteria.maxBedrooms !== void 0 && property.bedrooms > criteria.maxBedrooms) return false;
      if (criteria.renovated !== void 0 && property.renovated !== criteria.renovated) return false;
      if (criteria.propertyTypes?.length && !criteria.propertyTypes.some((type) => includesText(property.propertyType, type))) return false;
      if (criteria.features?.length) {
        const haystack = property.features.join(" ").toLocaleLowerCase();
        if (!criteria.features.every((feature) => haystack.includes(feature.toLocaleLowerCase()))) return false;
      }
      return true;
    }).slice(0, limit).map(toSummary);
  },
  async getById(id) {
    return demoProperties.find((property) => property.id === id) ?? null;
  }
};

// src/domain/comparison.ts
var defaultPriorities = ["price", "space", "renovated"];
var normalizeHigherIsBetter = (value, values) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return max === min ? 1 : (value - min) / (max - min);
};
var normalizeLowerIsBetter = (value, values) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return max === min ? 1 : (max - value) / (max - min);
};
var hasOutdoorSpace = (property) => property.features.some((feature) => /balcony|terrace|garden|yard/i.test(feature));
function compareProperties(properties, requestedPriorities = defaultPriorities) {
  if (properties.length < 2 || properties.length > 5) throw new Error("compare_properties requires between 2 and 5 properties.");
  const selectedPriorities = requestedPriorities.length ? requestedPriorities : defaultPriorities;
  const priorities2 = [...new Set(selectedPriorities)];
  const prices = properties.map((property) => property.price);
  const areas = properties.map((property) => property.areaSqm);
  const metroValues = properties.flatMap((property) => property.distanceMetroM === void 0 ? [] : [property.distanceMetroM]);
  const universityValues = properties.flatMap((property) => property.distanceUniversityM === void 0 ? [] : [property.distanceUniversityM]);
  const missingDataWarnings = [];
  const ranking = properties.map((property) => {
    const breakdown = {};
    const strengths = [];
    const tradeoffs = [];
    for (const priority of priorities2) {
      let score2 = null;
      if (priority === "price") score2 = normalizeLowerIsBetter(property.price, prices);
      if (priority === "space") score2 = normalizeHigherIsBetter(property.areaSqm, areas);
      if (priority === "renovated") score2 = property.renovated ? 1 : 0;
      if (priority === "metro_access") score2 = property.distanceMetroM === void 0 ? null : normalizeLowerIsBetter(property.distanceMetroM, metroValues);
      if (priority === "university_access") score2 = property.distanceUniversityM === void 0 ? null : normalizeLowerIsBetter(property.distanceUniversityM, universityValues);
      if (priority === "outdoor_space") score2 = hasOutdoorSpace(property) ? 1 : 0;
      breakdown[priority] = score2;
      if (score2 === null) {
        missingDataWarnings.push(`${property.id}: missing data for ${priority}.`);
      } else if (score2 >= 0.85) {
        strengths.push(priority.replaceAll("_", " "));
      } else if (score2 <= 0.2) {
        tradeoffs.push(priority.replaceAll("_", " "));
      }
    }
    const knownScores = Object.values(breakdown).filter((value) => typeof value === "number");
    const score = knownScores.length ? Math.round(knownScores.reduce((sum, value) => sum + value, 0) / knownScores.length * 100) : 0;
    return { propertyId: property.id, title: property.title, score, scoreBreakdown: breakdown, strengths, tradeoffs };
  }).sort((a, b) => b.score - a.score || a.propertyId.localeCompare(b.propertyId));
  return { priorities: priorities2, ranking, missingDataWarnings: [...new Set(missingDataWarnings)] };
}

// src/domain/enquiry.ts
function prepareEnquiryDraft(property, input) {
  const intent = input.messageIntent?.trim();
  const base = `Hello, I am interested in \u201C${property.title}\u201D (${property.id}) in ${property.neighborhood}, Thessaloniki.`;
  const request = intent ? ` ${intent}` : " Could you please let me know whether it is still available and what viewing times are possible?";
  return {
    propertyId: property.id,
    propertyTitle: property.title,
    listingUrl: property.listingUrl,
    name: input.name?.trim() || void 0,
    email: input.email?.trim() || void 0,
    phone: input.phone?.trim() || void 0,
    message: `${base}${request}`,
    requiresHumanConfirmation: true
  };
}

// src/agentic/operations.ts
var priorities = ["price", "space", "renovated", "metro_access", "university_access", "outdoor_space"];
var propertyIds = demoProperties.map((p) => p.id);
var initialPriorities = ["price", "metro_access"];
var refused = (reason) => ({ ok: false, reason });
async function searchInventory(criteria) {
  if (!criteria || typeof criteria !== "object") return refused("Search criteria are required.");
  if (criteria.minPrice !== void 0 && criteria.maxPrice !== void 0 && criteria.minPrice > criteria.maxPrice) return refused("Minimum price exceeds maximum price.");
  if (criteria.minBedrooms !== void 0 && criteria.maxBedrooms !== void 0 && criteria.minBedrooms > criteria.maxBedrooms) return refused("Minimum bedrooms exceeds maximum bedrooms.");
  for (const field of ["minPrice", "maxPrice", "minBedrooms", "maxBedrooms"]) {
    const n = criteria[field];
    if (n !== void 0 && (!Number.isFinite(n) || n < 0)) return refused("Invalid numeric search criterion.");
  }
  if (criteria.location !== void 0 && (typeof criteria.location !== "string" || criteria.location.length > 100)) return refused("Invalid location.");
  const results = await demoPropertyProvider.search(criteria);
  return { ok: true, synthetic: true, total: results.length, results: results.map((p) => ({ ...p, listingUrl: "#property-" + p.id })) };
}
async function compareInventory(ids, selected = initialPriorities) {
  if (!Array.isArray(ids) || ids.length < 2 || ids.length > 5 || new Set(ids).size !== ids.length) return refused("Choose 2\u20135 distinct property IDs from search results.");
  if (!Array.isArray(selected) || selected.some((v) => !priorities.includes(v))) return refused("Unknown comparison priority.");
  const properties = await Promise.all(ids.map((id) => demoPropertyProvider.getById(id)));
  if (properties.some((p) => !p)) return refused("Unknown property ID.");
  const comparison = compareProperties(properties.filter((p) => p !== null), selected);
  return { ok: true, synthetic: true, comparison };
}
async function draftEnquiry(propertyId) {
  const property = await demoPropertyProvider.getById(propertyId);
  if (!property) return refused("Unknown property ID.");
  const { listingUrl: _url, ...draft } = prepareEnquiryDraft(property, {});
  return { ok: true, synthetic: true, draft: { ...draft, listingUrl: "#", requiresHumanConfirmation: true }, sent: false, notice: "Local draft only. No advertiser, payment, personal data or network request." };
}

// src/agentic/site-actions.ts
var searchSchema = { type: "object", additionalProperties: false, properties: {
  transactionType: { type: "string", enum: ["rent", "sale"], description: "Rent or buy" },
  location: { type: "string", maxLength: 100, description: "City or neighborhood from visitor request" },
  minPrice: { type: "number", minimum: 0 },
  maxPrice: { type: "number", minimum: 0 },
  minBedrooms: { type: "integer", minimum: 0 },
  maxBedrooms: { type: "integer", minimum: 0 },
  renovated: { type: "boolean" },
  limit: { type: "integer", minimum: 1, maximum: 20 }
} };
var compareSchema = { type: "object", additionalProperties: false, required: ["propertyIds"], properties: {
  propertyIds: { type: "array", minItems: 2, maxItems: 5, items: { type: "string", enum: propertyIds }, description: "Distinct IDs returned by search" },
  priorities: { type: "array", maxItems: 6, items: { type: "string", enum: priorities }, description: "Visitor priorities" }
} };
var previewSchema = { type: "object", additionalProperties: false, required: ["propertyId"], properties: {
  propertyId: { type: "string", enum: propertyIds, description: "Property selected by the visitor or explicitly requested top-ranked ID" }
} };
function registerReadActions(actions) {
  actions.register({ name: "search_properties", description: "Read the actual synthetic property inventory using the supplied criteria. Use first for discovery; prices are monthly EUR for rentals. Returns IDs and facts, does not change anything.", effect: "read", inputSchema: searchSchema, execute: searchInventory });
  actions.register({ name: "compare_properties", description: "Rank 2\u20135 distinct property IDs previously returned by search, with requested priorities, transparent scores and tradeoffs. Read-only. Does not select, book or contact anyone.", effect: "read", inputSchema: compareSchema, execute: (arg) => compareInventory(arg.propertyIds, arg.priorities) });
}
function registerActions(actions) {
  registerReadActions(actions);
  actions.register({ name: "prepare_enquiry_preview", description: "Only when asked, prepare a review-only enquiry for an explicitly selected or requested top-ranked synthetic listing. Requires visitor confirmation before creating the preview; never sends or collects contact data.", effect: "irreversible", inputSchema: previewSchema, execute: async ({ propertyId }) => {
    const result = await draftEnquiry(propertyId);
    if (result.ok && typeof window !== "undefined") window.dispatchEvent(new CustomEvent("freespirits-enquiry-preview", { detail: result.draft }));
    return result;
  } });
}
export {
  registerActions,
  registerReadActions
};
