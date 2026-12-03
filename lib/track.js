// Free event tracking via Umami Cloud (Hobby plan: free, no cookies).
// Vercel Web Analytics only counts page views on the free plan; custom events need Pro,
// so taps/searches go to Umami instead. If NEXT_PUBLIC_UMAMI_WEBSITE_ID isn't set, this is a no-op.
// Never send personal data here: no names, no typed city, no coordinates.
export function track(name, data) {
  if (typeof window === "undefined") return;
  try {
    if (window.umami && typeof window.umami.track === "function") {
      window.umami.track(name, data);
    }
  } catch (_) {}
}
