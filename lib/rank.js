// Ranks places from Google Places (New) Text Search into one top pick + backups.
// Pure functions, no network, so the logic can be tested without an API key.

// Budget tiers in SAR per person. maxLevel is the highest Google price level
// that still fits (1 = $, 2 = $$, 3 = $$$, 4 = $$$$).
export const BUDGETS = {
  Broke: { min: 0, max: 50, minLevel: 0, maxLevel: 1 },
  Casual: { min: 50, max: 150, minLevel: 0, maxLevel: 2 },
  "Treat Yo Self": { min: 150, max: 400, minLevel: 2, maxLevel: 3 },
  "No Limit": { min: 400, max: Infinity, minLevel: 3, maxLevel: 4 },
};

const LEVELS = {
  PRICE_LEVEL_FREE: 0,
  PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2,
  PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4,
};

const RATING_PRIOR = 4.0; // what we assume about a place with few reviews
const PRIOR_WEIGHT = 40; // how many reviews it takes to trust a rating

export function distanceKm(a, b) {
  if (!a || !b) return null;
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Rating pulled toward 4.0 when there are few reviews, so a 5.0 from 3 people
// doesn't beat a 4.6 from 2,000.
function trustedRating(rating, count) {
  if (!rating) return RATING_PRIOR - 0.3;
  const n = count || 0;
  return (rating * n + RATING_PRIOR * PRIOR_WEIGHT) / (n + PRIOR_WEIGHT);
}

function priceInfo(place) {
  const r = place.priceRange;
  if (r && r.startPrice && r.startPrice.currencyCode === "SAR") {
    const lo = Number(r.startPrice.units || 0);
    const hi = r.endPrice ? Number(r.endPrice.units || 0) : null;
    return { kind: "range", lo, hi, text: hi ? `SAR ${lo}–${hi}` : `SAR ${lo}+` };
  }
  if (place.priceLevel && place.priceLevel in LEVELS) {
    const lvl = LEVELS[place.priceLevel];
    return { kind: "level", level: lvl, text: lvl === 0 ? "free" : "$".repeat(lvl) };
  }
  return { kind: "unknown", text: null };
}

// "fits", "over" (one tier too pricey), "far" (way too pricey), "under"
// (much cheaper than a treat budget suggests) or "unknown".
function budgetFit(price, budget) {
  if (price.kind === "range") {
    if (price.lo > budget.max) return price.lo > budget.max * 2 ? "far" : "over";
    if (price.hi !== null && price.hi < budget.min / 2) return "under";
    return "fits";
  }
  if (price.kind === "level") {
    const over = price.level - budget.maxLevel;
    if (over >= 2) return "far";
    if (over === 1) return "over";
    if (price.level < budget.minLevel) return "under";
    return "fits";
  }
  return "unknown";
}

function closesSoonMinutes(place, now) {
  const t = place.currentOpeningHours && place.currentOpeningHours.nextCloseTime;
  if (!t) return null;
  const mins = (new Date(t).getTime() - now.getTime()) / 60000;
  return mins >= 0 ? Math.round(mins) : null;
}

export function scorePlace(place, { budgetLabel, origin, now = new Date() }) {
  const budget = BUDGETS[budgetLabel] || BUDGETS.Casual;
  const openNow = place.currentOpeningHours ? place.currentOpeningHours.openNow : undefined;
  const closesIn = openNow ? closesSoonMinutes(place, now) : null;
  const price = priceInfo(place);
  const fit = budgetFit(price, budget);
  const km = place.location ? distanceKm(origin, place.location) : null;

  let score = 0;
  // Quality: 0–10 points between a trusted rating of 3.5 and 5.0
  score += Math.max(0, (trustedRating(place.rating, place.userRatingCount) - 3.5) / 1.5) * 10;
  // Open now matters most: a closed place should almost never be the pick.
  if (openNow === true) score += 6;
  else if (openNow === false) score -= 20;
  if (closesIn !== null && closesIn < 45) score -= 4;
  // Budget
  if (fit === "fits") score += 4;
  else if (fit === "over") score -= 5;
  else if (fit === "far") score -= 12;
  else if (fit === "under") score -= 1;
  // Distance: lose points steadily the further away it is (only if we know where you are)
  if (km !== null) score -= Math.min(km, 25) * 0.4;

  return { place, score, openNow, closesIn, price, fit, km };
}

function reasonFor(s, budgetLabel) {
  const bits = [];
  if (s.openNow === true) {
    bits.push(s.closesIn !== null && s.closesIn < 60 ? `open, but closes in ${s.closesIn} min` : "open now");
  } else if (s.openNow === false) bits.push("closed right now");
  else bits.push("hours unknown");
  if (s.place.rating) {
    bits.push(`${s.place.rating.toFixed(1)}★ from ${(s.place.userRatingCount || 0).toLocaleString("en-US")} reviews`);
  } else bits.push("no ratings yet");
  if (s.km !== null) bits.push(s.km < 1 ? `${Math.round(s.km * 1000)} m away` : `${s.km.toFixed(1)} km away`);
  if (s.fit === "fits") bits.push(`fits your ${budgetLabel} budget${s.price.text ? ` (${s.price.text})` : ""}`);
  else if (s.fit === "over" || s.fit === "far") bits.push(`pricier than your budget (${s.price.text})`);
  else if (s.fit === "under") bits.push(`cheaper than your ${budgetLabel} budget (${s.price.text})`);
  else bits.push("price unknown");
  return bits.join(" · ");
}

export function rankPlaces(places, opts) {
  const usable = (places || []).filter(
    (p) => !p.businessStatus || p.businessStatus === "OPERATIONAL"
  );
  const scored = usable.map((p) => scorePlace(p, opts)).sort((a, b) => b.score - a.score);
  return scored.map((s) => ({
    id: s.place.id,
    name: s.place.displayName ? s.place.displayName.text : "Unnamed place",
    address: s.place.shortFormattedAddress || s.place.formattedAddress || "",
    mapsUrl: s.place.googleMapsUri ||
      "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([s.place.displayName && s.place.displayName.text, s.place.formattedAddress].filter(Boolean).join(" ")),
    rating: s.place.rating || null,
    reviews: s.place.userRatingCount || 0,
    openNow: s.openNow === undefined ? null : s.openNow,
    km: s.km,
    price: s.price.text,
    fit: s.fit,
    score: Math.round(s.score * 10) / 10,
    reason: reasonFor(s, opts.budgetLabel),
  }));
}
