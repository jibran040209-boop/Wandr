"use client";
import { useState, useEffect } from "react";

const BUDGET_RANGES = [
  { label: "Broke", emoji: "🪙", value: "under $15" },
  { label: "Casual", emoji: "💸", value: "$15–$40" },
  { label: "Treat Yo Self", emoji: "🍾", value: "$40–$100" },
  { label: "No Limit", emoji: "💎", value: "$100+" },
];

const CATEGORIES = [
  { label: "🍽️ Food", vibes: [
    { label: "🍕 Pizza", query: "pizza restaurant" },
    { label: "🍣 Sushi", query: "sushi restaurant" },
    { label: "🍔 Burgers", query: "burger restaurant" },
    { label: "🌮 Tacos", query: "taco restaurant" },
    { label: "🍜 Ramen", query: "ramen restaurant" },
    { label: "🥩 Steakhouse", query: "steakhouse" },
    { label: "🥗 Healthy", query: "healthy food salad bowl" },
    { label: "🍛 Indian", query: "indian restaurant" },
    { label: "🥙 Lebanese", query: "lebanese restaurant" },
    { label: "🍝 Italian", query: "italian restaurant" },
    { label: "🥐 Breakfast", query: "breakfast brunch cafe" },
  ]},
  { label: "☕ Drinks", vibes: [
    { label: "☕ Coffee", query: "coffee shop cafe" },
    { label: "🧃 Juice Bar", query: "juice bar smoothies" },
    { label: "🍵 Tea", query: "tea house" },
    { label: "🧋 Boba", query: "bubble tea boba" },
  ]},
  { label: "🏃 Sports", vibes: [
    { label: "🎾 Padel", query: "padel court" },
    { label: "⚽ Football", query: "football pitch 5-a-side" },
    { label: "🏊 Pool", query: "swimming pool" },
    { label: "🏋️ Gym", query: "gym fitness center" },
    { label: "🧘 Yoga", query: "yoga studio" },
    { label: "🥊 Boxing", query: "boxing gym" },
    { label: "🏓 Ping Pong", query: "table tennis" },
    { label: "🧗 Climbing", query: "climbing bouldering" },
    { label: "🎳 Bowling", query: "bowling alley" },
    { label: "🏌️ Golf", query: "golf driving range" },
  ]},
  { label: "🎉 Activities", vibes: [
    { label: "🎮 Gaming", query: "gaming cafe arcade" },
    { label: "🎬 Cinema", query: "cinema" },
    { label: "🎨 Art", query: "art gallery museum" },
    { label: "🎤 Karaoke", query: "karaoke" },
    { label: "🎲 Board Games", query: "board game cafe" },
    { label: "🎯 Archery", query: "archery range" },
    { label: "🛍️ Shopping", query: "shopping mall" },
    { label: "🧖 Spa", query: "spa massage" },
    { label: "🌳 Park", query: "park" },
    { label: "🎡 Fun Park", query: "amusement park" },
  ]},
];

const PRICE_MAP = { 0: "Free", 1: "$", 2: "$$", 3: "$$$", 4: "$$$$" };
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

function PlaceCard({ place, index }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 90);
    return () => clearTimeout(t);
  }, [index]);

  const open = place.opening_hours ? place.opening_hours.open_now : null;
  const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent((place.name || "") + " " + (place.vicinity || ""));

  return (
    <div onClick={() => window.open(mapsUrl, "_blank")} style={{
      opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(20px)",
      transition: "all 0.4s ease", background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px",
      padding: "18px 20px", cursor: "pointer",
    }}>
      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: "16px", fontWeight: 700 }}>{place.name}</div>
      <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", margin: "3px 0 10px" }}>{place.vicinity}</div>
      <div style={{ display: "flex", gap: "8px", fontSize: "13px", flexWrap: "wrap" }}>
        <span style={{ color: "#f7c59f", fontWeight: 600 }}>{place.rating ? place.rating + " ★" : "No rating"}</span>
        <span style={{ color: "rgba(255,255,255,0.4)" }}>· {PRICE_MAP[place.price_level] || "—"}</span>
        {open != null && <span style={{ color: open ? "#6fefb0" : "#ff7070" }}>· {open ? "Open now" : "Closed"}</span>}
        <span style={{ marginLeft: "auto", color: "rgba(255,255,255,0.3)" }}>Maps →</span>
      </div>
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
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const activeVibe = customVibe.trim() || vibe;
  const canSearch = activeVibe && budget &&
    (locationMode === "auto" || (locationMode === "manual" && city.trim()));

  async function findPlaces() {
    if (!canSearch || loading) return;
    setLoading(true); setError(""); setPlaces([]); setSearched(true);
    try {
      let locationStr = city.trim() || "Riyadh";
      if (locationMode === "auto") {
        await new Promise((resolve) => {
          if (!navigator.geolocation) return resolve();
          navigator.geolocation.getCurrentPosition(
            (pos) => { locationStr = "near " + pos.coords.latitude.toFixed(3) + ", " + pos.coords.longitude.toFixed(3); resolve(); },
            () => resolve(), { timeout: 5000 }
          );
        });
      }
      const res = await fetch("/api/places", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vibe: activeVibe, budget: budget.value, location: locationStr }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setPlaces(data.places);
    } catch (e) {
      setError("Couldn't find spots — " + e.message);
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
        @keyframes spin { to { transform: rotate(360deg); } }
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
                onClick={() => { setActiveCat(i); setVibe(""); setCustomVibe(""); }}>{cat.label}</button>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
            {CATEGORIES[activeCat].vibes.map((v) => (
              <button key={v.label} style={chip(vibe === v.query && !customVibe.trim())}
                onClick={() => { setVibe(v.query); setCustomVibe(""); }}>{v.label}</button>
            ))}
          </div>
          <input style={inputStyle} value={customVibe} placeholder='or describe it yourself… "cozy ramen spot"'
            onChange={(e) => { setCustomVibe(e.target.value); setVibe(""); }} />
        </div>

        <div style={{ marginBottom: "28px" }}>
          <Label>02 — what's your budget?</Label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {BUDGET_RANGES.map((b) => (
              <button key={b.label} style={box(budget && budget.label === b.label)} onClick={() => setBudget(b)}>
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
            {[{ id: "auto", label: "📍 Use my location" }, { id: "manual", label: "🌆 Enter a city" }].map((opt) => (
              <button key={opt.id} style={{ ...box(locationMode === opt.id), flex: 1, textAlign: "center", fontSize: "13px" }}
                onClick={() => setLocationMode(opt.id)}>{opt.label}</button>
            ))}
          </div>
          {locationMode === "manual" && (
            <input style={inputStyle} value={city} placeholder="e.g. Riyadh, Dubai…" onChange={(e) => setCity(e.target.value)} />
          )}
        </div>

        <button onClick={findPlaces} disabled={!canSearch || loading} style={{
          width: "100%", padding: "18px", border: "none", borderRadius: "16px",
          fontSize: "16px", fontWeight: 700, cursor: canSearch && !loading ? "pointer" : "not-allowed",
          background: canSearch && !loading ? "linear-gradient(135deg, #ff6b35, #f7c59f)" : "rgba(255,255,255,0.06)",
          color: canSearch && !loading ? "#0a0a0f" : "rgba(255,255,255,0.2)",
        }}>
          {loading ? "Finding spots…" : "Find my spot →"}
        </button>

        {searched && (
          <div style={{ marginTop: "36px" }}>
            {loading && (
              <div style={{ display: "flex", justifyContent: "center", padding: "40px" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "50%",
                  border: "3px solid rgba(255,107,53,0.15)", borderTop: "3px solid " + ORANGE,
                  animation: "spin 0.75s linear infinite" }} />
              </div>
            )}
            {error && !loading && (
              <div style={{ color: "#ff7070", fontSize: "13px", textAlign: "center" }}>{error}</div>
            )}
            {!loading && places.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {places.map((p, i) => <PlaceCard key={i} place={p} index={i} />)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
