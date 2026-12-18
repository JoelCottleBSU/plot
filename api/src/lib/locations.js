export async function searchLocations(query) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search" +
    `?name=${encodeURIComponent(query)}&count=8&language=en&format=json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open-Meteo search answered ${response.status}`);
  }

  const data = await response.json();
  return (data.results ?? []).map((place) => ({
    name: place.name,
    region: place.admin1 ?? "",
    country: place.country ?? "",
    latitude: place.latitude,
    longitude: place.longitude,
  }));
}

export function cleanLocation(value) {
  if (!value || typeof value !== "object") return null;

  const { name, region, country, latitude, longitude } = value;

  if (typeof name !== "string" || name.trim() === "" || name.length > 100) {
    return null;
  }
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    return null;
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return null;
  }

  return {
    name: name.trim(),
    region: typeof region === "string" ? region.slice(0, 100) : "",
    country: typeof country === "string" ? country.slice(0, 100) : "",
    latitude,
    longitude,
  };
}
