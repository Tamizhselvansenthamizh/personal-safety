export type Coords = { lat: number; lng: number; accuracy: number; ts: number };

export function mapsLink(c: Coords) {
  return `https://www.google.com/maps?q=${c.lat.toFixed(6)},${c.lng.toFixed(6)}`;
}

export function getCurrentLocation(): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation not available"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) =>
        resolve({
          lat: p.coords.latitude,
          lng: p.coords.longitude,
          accuracy: p.coords.accuracy,
          ts: Date.now(),
        }),
      (e) => reject(e),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  });
}

export function watchLocation(cb: (c: Coords) => void): () => void {
  if (typeof navigator === "undefined" || !navigator.geolocation) return () => {};
  const id = navigator.geolocation.watchPosition(
    (p) =>
      cb({
        lat: p.coords.latitude,
        lng: p.coords.longitude,
        accuracy: p.coords.accuracy,
        ts: Date.now(),
      }),
    () => {},
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
  );
  return () => navigator.geolocation.clearWatch(id);
}

export async function shareLocationWith(
  phone: string,
  name: string,
  c: Coords,
) {
  // Always notify backend first (so we can verify connectivity).
  try {
    await fetch("/api/walk", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        phone,
        name,
        coords: { ...c },
      }),
    });
  } catch {
    // ignore backend issues; native share/SMS still works
  }

  const link = mapsLink(c);
  const message = `Sentinel SafeWalk — I'm sharing my live location with you. Track me here: ${link}`;

  // Prefer native share when available (mobile)
  if (typeof navigator !== "undefined" && (navigator as any).share) {
    try {
      await (navigator as any).share({
        title: "Sentinel SafeWalk",
        text: `Live location for ${name}`,
        url: link,
      });
      return { method: "share" as const };
    } catch {
      /* fall through */
    }
  }

  // Fallback: open SMS app with prefilled message
  if (phone) {
    const sms = `sms:${phone}${navigator.userAgent.includes("iPhone") ? "&" : "?"}body=${encodeURIComponent(message)}`;
    window.location.href = sms;
    return { method: "sms" as const };
  }

  // Last resort: copy to clipboard
  await navigator.clipboard.writeText(message);
  return { method: "clipboard" as const };
}

