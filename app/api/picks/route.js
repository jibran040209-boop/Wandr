import { rankPlaces, BUDGETS } from "../../../lib/rank";

// One Google Places (New) Text Search per request. Asking for rating, price and
// opening hours puts it in Google's "Text Search Enterprise" tier: 1,000 free
// calls a month, then about $35 per 1,000. Keep a daily quota cap in Google Cloud.
const FIELDS = [
  "places.id", "places.displayName", "places.formattedAddress", "places.shortFormattedAddress",
  "places.location", "places.googleMapsUri", "places.businessStatus",
  "places.rating", "places.userRatingCount", "places.priceLevel", "places.priceRange",
  "places.currentOpeningHours",
].join(",");

// Best-effort guards. Serverless instances don't share memory, so these only
// cut repeat calls; the real spending limit is the quota cap in Google Cloud.
const cache = new Map(); // key -> { at, places }
const CACHE_MS = 10 * 60 * 1000;
const hits = new Map(); // ip -> [timestamps]
const PER_IP_PER_HOUR = 30;

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > PER_IP_PER_HOUR;
}

function validCoords(o) {
  return o && Number.isFinite(o.latitude) && Number.isFinite(o.longitude) &&
    Math.abs(o.latitude) <= 90 && Math.abs(o.longitude) <= 180;
}

export async function POST(request) {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return Response.json({ error: "not_configured" }, { status: 503 });

  let body;
  try { body = await request.json(); } catch { body = {}; }
  const vibe = String(body.vibe || "").trim().slice(0, 60);
  const city = String(body.city || "").trim().slice(0, 60);
  const budgetLabel = BUDGETS[body.budget] ? body.budget : null;
  const origin = validCoords(body.origin) ? body.origin : null;
  if (!vibe || !budgetLabel || (!origin && !city)) {
    return Response.json({ error: "missing_fields" }, { status: 400 });
  }

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return Response.json({ error: "slow_down" }, { status: 429 });

  const textQuery = origin ? vibe : `${vibe} in ${city}`;
  const cacheKey = [textQuery.toLowerCase(),
    origin ? origin.latitude.toFixed(2) + "," + origin.longitude.toFixed(2) : ""].join("|");

  let places;
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_MS) {
    places = hit.places;
  } else {
    const req = { textQuery, pageSize: 15, languageCode: "en", regionCode: "SA" };
    if (origin) req.locationBias = { circle: { center: origin, radius: 10000 } };
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS },
      body: JSON.stringify(req),
    });
    if (!res.ok) {
      console.error("Places API error", res.status, (await res.text()).slice(0, 500));
      return Response.json({ error: "places_failed" }, { status: 502 });
    }
    places = (await res.json()).places || [];
    cache.set(cacheKey, { at: Date.now(), places });
  }

  const ranked = rankPlaces(places, { budgetLabel, origin });
  return Response.json({ picks: ranked.slice(0, 3), found: ranked.length, usedLocation: !!origin });
}
