export function getMapsDirectionsUrl(
  lat?: number | null,
  lng?: number | null,
  label?: string,
  useDir = true,
) {
  if (typeof lat !== "number" || typeof lng !== "number") return undefined;

  const coords = `${lat},${lng}`;
  if (useDir) {
    return `https://www.google.com/maps/dir/?api=1&destination=${coords}`;
  }

  const query = label ? `${coords} (${encodeURIComponent(label)})` : coords;
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export default getMapsDirectionsUrl;
