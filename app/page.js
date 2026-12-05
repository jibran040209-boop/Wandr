"use client";
import { useState } from "react";
import { track } from "../lib/track";

const BUDGET_RANGES = [
  { label: "Broke", emoji: "🪙", value: "under 50 SAR", word: "cheap" },
  { label: "Casual", emoji: "💸", value: "50–150 SAR", word: "affordable" },
  { label: "Treat Yo Self", emoji: "🍾", value: "150–400 SAR", word: "best" },
  { label: "No Limit", emoji: "💎", value: "400+ SAR", word: "luxury" },
];

const CATEGORIES = [
  { label: "🍽️ Food", vibes: [
    { label: "🍕 Pizza", query: "pizza" },
    { label: "🍗 Broasted", query: "broasted chicken" },
    { label: "🌯 Shawarma", query: "shawarma" },
    { label: "🍔 Burgers", query: "burgers" },
    { label: "🌮 Tacos", query: "tacos" },
    { label: "🍜 Ramen", query: "ramen" },
    { label: "🥩 Steakhouse", query: "steakhouse" },
    { label: "🥗 Healthy", query: "healthy food" },
    { label: "🍛 Indian", query: "indian restaurant" },
    { label: "🥙 Lebanese", query: "lebanese restaurant" },
    { label: "🍝 Italian", query: "italian restaurant" },
    { label: "🥐 Breakfast", query: "breakfast" },
  ]},
  { label: "☕ Drinks", vibes: [
    { label: "☕ Coffee", query: "coffee shop" },
    { label: "🧃 Juice Bar", query: "juice bar" },
    { label: "🍵 Karak & Tea", query: "karak tea" },
    { label: "🧋 Boba", query: "bubble tea" },
    { label: "🍨 Dessert", query: "dessert" },
  ]},
  { label: "🏃 Sports", vibes: [
    { label: "🎾 Padel", query: "padel court" },
    { label: "⚽ Football", query: "football pitch" },
    { label: "🏊 Pool", query: "swimming pool" },
    { label: "🏋️ Gym", query: "gym" },
    { label: "🧘 Yoga", query: "yoga studio" },
    { label: "🥊 Boxing", query: "boxing gym" },
    { label: "🏓 Ping Pong", query: "table tennis" },
    { label: "🧗 Climbing", query: "bouldering" },
    { label: "🎳 Bowling", query: "bowling" },
    { label: "🏌️ Golf", query: "golf driving range" },
  ]},
  { label: "🎉 Activities", vibes: [
    { label: "🎮 Gaming", query: "gaming lounge" },
    { label: "🎬 Cinema", query: "cinema" },
    { label: "🎨 Art", query: "art gallery" },
    { label: "🎤 Karaoke", query: "karaoke" },
    { label: "🎲 Board Games", query: "board game cafe" },
    { label: "🎯 Archery", query: "archery" },
    { label: "🛍️ Shopping", query: "mall" },
    { label: "🧖 Spa", query: "spa" },
    { label: "🌳 Park", query: "park" },
    { label: "🎡 Fun Park", query: "amusement park" },
  ]},
];

const ORANGE = "#ff6b35";

function chip(active) {
  return {
    background: active ? "rgba(255,107,53,0.18)" : "rgba(255,255,255,0.05)",
    border: "1px solid " + (active ? "rgba(255,107,53,0.5)" : "rgba(255,255,255,0.08)"),
    color: active ? ORANGE : "rgba(255,255,255,0.55)",
    borderRadius: "40px", padding: "7px 14px", fontSize: "13px",
    cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
  };
}

function box(active) {
  return {
    background: active ? "rgba(255,107,53,0.14)" : "rgba(255,255,255,0.04)",
    border: "1px solid " + (active ? "rgba(255,107,53,0.5)" : "rgba(255,255,255,0.08)"),
    borderRadius: "14px", padding: "14px", cursor: "pointer", textAlign: "left",
    color: active ? ORANGE : "#fff",
  };
}

const inputStyle = {
  width: "100%", background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.09)", borderRadius: "12px",
  padding: "13px 16px", color: "#fff", fontSize: "14px",
};

function Label({ children }) {
  return (
    <div style={{ fontSize: "11px", fontWeight: 600, color: "rgba(255,107,53,0.7)",
      letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "14px" }}>
      {children}
    </div>
  );
}

export default function Page() {
  const [vibe, setVibe] = useState("");
  const [customVibe, setCustomVibe] = useState("");
  const [activeCat, setActiveCat] = useState(0);
  const [budget, setBudget] = useState(null);
  const [locationMode, setLocationMode] = useState(null);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [vibeSource, setVibeSource] = useState("chip");

  const activeVibe = customVibe.trim() || vibe;
  const canSearch = activeVibe && budget &&
    (locationMode === "auto" || (locationMode === "manual" && city.trim()));

  function surpriseMe() {
    const options = CATEGORIES[activeCat].vibes.filter((v) => v.query !== vibe);
    const pick = options[Math.floor(Math.random() * options.length)];
    setVibe(pick.query);
    setCustomVibe("");
    setVibeSource("surprise");
    track("surprise_me", { category: CATEGORIES[activeCat].label, vibe: pick.query });
  }

  function getPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error("no_geo"));
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
        () => reject(new Error("geo_denied")),
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    });
  }

  async function findPlaces() {
    if (!canSearch || loading) return;
    const where = locationMode === "auto" ? "near me" : "in " + city.trim();
    const mapsQuery = budget.word + " " + activeVibe + " " + where;
    const fallbackUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapsQuery);
    const typed = customVibe.trim();
    track("search", {
      vibe: typed ? typed.toLowerCase().slice(0, 40) : vibe,
      vibe_source: typed ? "typed" : vibeSource,
      category: CATEGORIES[activeCat].label,
      budget: budget.label,
      location: locationMode === "auto" ? "near_me" : "city",
    });
    setLoading(true);
    setResult(null);
    try {
      let origin = null;
      if (locationMode === "auto") {
        try { origin = await getPosition(); }
        catch (_) {
          setResult({ error: "We couldn't get your location. Allow location for this site, or pick \"Enter a city\".", fallbackUrl });
          return;
        }
      }
      const res = await fetch("/api/picks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vibe: activeVibe, budget: budget.label, origin, city: city.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error === "not_configured" ? null
          : data.error === "slow_down" ? "Easy there, too many searches. Try again in a bit."
          : "Couldn't load picks right now.";
        setResult({ error: msg, fallbackUrl });
        return;
      }
      if (!data.picks || data.picks.length === 0) {
        setResult({ error: "Nothing matched that. Try another vibe or a bigger area.", fallbackUrl });
        return;
      }
      setResult({ picks: data.picks, fallbackUrl, usedLocation: data.usedLocation });
    } catch (_) {
      setResult({ error: "Couldn't load picks right now.", fallbackUrl });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#fff", fontFamily: "'DM Sans',sans-serif" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        button, input { font-family: inherit; }
        input:focus { outline: none; border-color: rgba(255,107,53,0.55) !important; }
      `}</style>
      <div style={{ maxWidth: "460px", margin: "0 auto", padding: "52px 20px 80px" }}>

        <div style={{ marginBottom: "36px" }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "38px", fontWeight: 800, letterSpacing: "-1.5px" }}>
            <span style={{ color: ORANGE }}>W</span>andr
          </div>
          <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "13.5px", marginTop: "4px" }}>
            tell us the vibe. we'll find the place.
          </div>
        </div>

        <div style={{ marginBottom: "28px" }}>
          <Label>01 — what are you feeling?</Label>
          <div style={{ display: "flex", gap: "8px", marginBottom: "14px", overflowX: "auto" }}>
            {CATEGORIES.map((cat, i) => (
              <button key={cat.label} style={chip(activeCat === i)}
                onClick={() => { setActiveCat(i); setVibe(""); setCustomVibe(""); track("category", { category: cat.label }); }}>{cat.label}</button>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
            {CATEGORIES[activeCat].vibes.map((v) => (
              <button key={v.label} style={chip(vibe === v.query && !customVibe.trim())}
                onClick={() => { setVibe(v.query); setCustomVibe(""); setVibeSource("chip"); track("vibe_chip", { category: CATEGORIES[activeCat].label, vibe: v.query }); }}>{v.label}</button>
            ))}
          </div>
          <button onClick={surpriseMe} style={{ ...chip(false), width: "100%", marginBottom: "12px", padding: "11px", border: "1px dashed rgba(255,107,53,0.5)", color: ORANGE }}>
            🎲 Surprise me (tap again to re-roll)
          </button>
          <input style={inputStyle} value={customVibe} placeholder='or type it yourself… "shawarma"'
            onChange={(e) => { setCustomVibe(e.target.value); setVibe(""); }} />
        </div>

        <div style={{ marginBottom: "28px" }}>
          <Label>02 — what's your budget?</Label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {BUDGET_RANGES.map((b) => (
              <button key={b.label} style={box(budget && budget.label === b.label)} onClick={() => { setBudget(b); track("budget", { budget: b.label }); }}>
                <div style={{ fontSize: "22px" }}>{b.emoji}</div>
                <div style={{ fontWeight: 700, fontSize: "14px", marginTop: "4px" }}>{b.label}</div>
                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)" }}>{b.value}</div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: "32px" }}>
          <Label>03 — where are you?</Label>
          <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
            {[{ id: "auto", label: "📍 Near me" }, { id: "manual", label: "🌆 Enter a city" }].map((opt) => (
              <button key={opt.id} style={{ ...box(locationMode === opt.id), flex: 1, textAlign: "center", fontSize: "13px" }}
                onClick={() => { setLocationMode(opt.id); track("location_mode", { mode: opt.id }); }}>{opt.label}</button>
            ))}
          </div>
          {locationMode === "manual" && (
            <input style={inputStyle} value={city} placeholder="e.g. Riyadh, Jeddah…" onChange={(e) => setCity(e.target.value)} />
          )}
        </div>

        <button onClick={findPlaces} disabled={!canSearch || loading} style={{
          width: "100%", padding: "18px", border: "none", borderRadius: "16px",
          fontSize: "16px", fontWeight: 700, cursor: canSearch && !loading ? "pointer" : "not-allowed",
          background: canSearch ? "linear-gradient(135deg, #ff6b35, #f7c59f)" : "rgba(255,255,255,0.06)",
          color: canSearch ? "#0a0a0f" : "rgba(255,255,255,0.2)", opacity: loading ? 0.7 : 1,
        }}>
          {loading ? "Picking your spot…" : "Find my spot →"}
        </button>

        {result && <Results result={result} />}
      </div>
    </div>
  );
}

function Results({ result }) {
  const [skip, setSkip] = useState(0);
  const mapsLink = (
    <a href={result.fallbackUrl} target="_blank" rel="noreferrer"
      style={{ color: "rgba(255,255,255,0.45)", fontSize: "13px" }}>
      Search Google Maps instead
    </a>
  );

  if (!result.picks) {
    return (
      <div style={{ marginTop: "22px", textAlign: "center" }}>
        {result.error && <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", marginBottom: "12px" }}>{result.error}</div>}
        <a href={result.fallbackUrl} target="_blank" rel="noreferrer" style={{
          display: "inline-block", padding: "12px 18px", borderRadius: "12px",
          border: "1px solid rgba(255,107,53,0.5)", color: ORANGE, textDecoration: "none", fontSize: "14px", fontWeight: 600,
        }}>Open in Google Maps →</a>
      </div>
    );
  }

  const order = result.picks.slice(skip).concat(result.picks.slice(0, skip));
  const [top, ...backups] = order;
  return (
    <div style={{ marginTop: "26px" }}>
      <Label>your pick</Label>
      <div style={{ background: "rgba(255,107,53,0.1)", border: "1px solid rgba(255,107,53,0.45)", borderRadius: "18px", padding: "18px" }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "22px", fontWeight: 800 }}>{top.name}</div>
        {top.address && <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px", marginTop: "2px" }}>{top.address}</div>}
        <div style={{ fontSize: "14px", marginTop: "12px", lineHeight: 1.5, color: "rgba(255,255,255,0.85)" }}>
          <span style={{ color: ORANGE, fontWeight: 600 }}>Why: </span>{top.reason}
        </div>
        <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
          <a href={top.mapsUrl} target="_blank" rel="noreferrer" style={{
            flex: 1, textAlign: "center", padding: "13px", borderRadius: "12px", fontWeight: 700, fontSize: "14px",
            background: "linear-gradient(135deg, #ff6b35, #f7c59f)", color: "#0a0a0f", textDecoration: "none",
          }}>Take me there →</a>
          {result.picks.length > 1 && (
            <button onClick={() => setSkip((skip + 1) % result.picks.length)} style={{ ...chip(false), borderRadius: "12px", padding: "13px 14px" }}>
              Not feeling it
            </button>
          )}
        </div>
      </div>

      {backups.length > 0 && (
        <div style={{ marginTop: "18px" }}>
          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", marginBottom: "8px" }}>Backups</div>
          {backups.map((b) => (
            <a key={b.id} href={b.mapsUrl} target="_blank" rel="noreferrer" style={{
              display: "block", textDecoration: "none", color: "#fff", marginBottom: "8px",
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "14px", padding: "12px 14px",
            }}>
              <div style={{ fontWeight: 700, fontSize: "14px" }}>{b.name}</div>
              <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.45)", marginTop: "3px", lineHeight: 1.45 }}>{b.reason}</div>
            </a>
          ))}
        </div>
      )}

      {!result.usedLocation && (
        <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", marginTop: "10px" }}>
          Distance isn't counted when you type a city. Use "Near me" for that.
        </div>
      )}
      <div style={{ textAlign: "center", marginTop: "16px" }}>{mapsLink}</div>
    </div>
  );
}
