export async function POST(request) {
  const { vibe, budget, location } = await request.json();

  if (!vibe || !budget || !location) {
    return Response.json({ error: "Missing fields" }, { status: 400 });
  }

  const prompt = `You are a local spot finder. Return a JSON array of 6 places for someone who wants "${vibe}" in ${location} with budget ${budget}.

Your ENTIRE response must be ONLY the JSON array. Start with [ and end with ]. No intro, no markdown, no code fences.

Each object must look exactly like this:
{"name":"Place Name","vicinity":"Street or neighborhood","rating":4.2,"price_level":2,"opening_hours":{"open_now":true}}`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-5-5",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    return Response.json({ error: err }, { status: 500 });
  }

  const data = await res.json();
  const text = (data.content || []).map((b) => b.text || "").join("");

  let places = null;
  try { places = JSON.parse(text.trim()); } catch (_) {}
  if (!places) {
    const s = text.indexOf("[");
    const e = text.lastIndexOf("]");
    if (s !== -1 && e !== -1) {
      try { places = JSON.parse(text.slice(s, e + 1)); } catch (_) {}
    }
  }

  if (!Array.isArray(places) || places.length === 0) {
    return Response.json({ error: "Invalid response from AI" }, { status: 500 });
  }

  return Response.json({ places });
}
