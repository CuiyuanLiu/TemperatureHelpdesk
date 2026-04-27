const BACKEND_BASE_URL = (import.meta.env.VITE_BACKEND_BASE_URL || "").replace(/\/$/, "");
const CONVERT_API_PATH = import.meta.env.VITE_CONVERT_API_PATH || "/api/v1/temperature-conversions";
const WEATHER_SNAPSHOTS_API_PATH = import.meta.env.VITE_WEATHER_SNAPSHOTS_API_PATH || "/api/v1/weather-snapshots";
const MAPBOX_GEOCODING_URL =
  import.meta.env.VITE_MAPBOX_GEOCODING_URL || "https://api.mapbox.com/geocoding/v5/mapbox.places";
const OPEN_METEO_URL = import.meta.env.VITE_OPEN_METEO_URL || "https://api.open-meteo.com/v1/forecast";
const GATHER_IP_URL = import.meta.env.VITE_GATHER_IP_URL || "https://api.ipify.org?format=json";
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
const FALLBACK_CLIENT_IP = "0.0.0.0";

const buildBackendUrl = (path) => {
  if (!BACKEND_BASE_URL) {
    return path;
  }

  return `${BACKEND_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};

const parseResponse = async (response, fallbackMessage) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || fallbackMessage);
  }

  return data;
};

export async function fetchTemperatureConversion({ value, from, to, signal }) {
  const search = new URLSearchParams({ value, from, to });
  const response = await fetch(`${buildBackendUrl(CONVERT_API_PATH)}?${search.toString()}`, { signal });
  const data = await parseResponse(response, "Conversion failed.");
  return data.data ?? data;
}

export async function fetchPlaceLabel({ coordinates, signal }) {
  if (!MAPBOX_TOKEN) {
    throw new Error("Map access token missing.");
  }

  const url = new URL(
    `${MAPBOX_GEOCODING_URL}/${coordinates.lon.toFixed(4)},${coordinates.lat.toFixed(4)}.json`,
  );
  url.search = new URLSearchParams({
    types: "address,place,locality,neighborhood,region",
    limit: "1",
    access_token: MAPBOX_TOKEN,
  }).toString();

  return parseResponse(await fetch(url, { signal }), "Unable to resolve place label.");
}

export async function fetchCurrentWeather({ coordinates, signal }) {
  const search = new URLSearchParams({
    latitude: coordinates.lat.toFixed(4),
    longitude: coordinates.lon.toFixed(4),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
    timezone: "auto",
  });

  const response = await fetch(`${OPEN_METEO_URL}?${search.toString()}`, { signal });
  const data = await parseResponse(response, "Unable to load live weather.");

  if (!data.current) {
    throw new Error("Unable to load live weather.");
  }

  return data;
}

export async function createWeatherSnapshot({ payload }) {
  const response = await fetch(buildBackendUrl(WEATHER_SNAPSHOTS_API_PATH), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response, "Unable to save weather snapshot.");
}

export async function fetchClientIp({ signal }) {
  try {
    const response = await fetch(GATHER_IP_URL, { signal });
    const data = await parseResponse(response, "Unable to resolve client IP.");

    if (!data?.ip) {
      return FALLBACK_CLIENT_IP;
    }

    return data.ip;
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }

    return FALLBACK_CLIENT_IP;
  }
}

export async function fetchWeatherSnapshotsByIp({ userip, limit = 10, signal }) {
  const search = new URLSearchParams({
    userip,
    limit: String(limit),
  });
  const response = await fetch(`${buildBackendUrl(WEATHER_SNAPSHOTS_API_PATH)}?${search.toString()}`, { signal });
  const data = await parseResponse(response, "Unable to load weather records.");
  return data.data ?? [];
}

export function hasMapboxToken() {
  return Boolean(MAPBOX_TOKEN);
}
