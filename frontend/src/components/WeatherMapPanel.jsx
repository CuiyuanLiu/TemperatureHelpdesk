import { useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import {
  createWeatherSnapshot,
  fetchClientIp,
  fetchCurrentWeather,
  fetchPlaceLabel,
  hasMapboxToken,
} from "../api/weatherDeskApi";
import OutingPlanCard from "./weather-map-panel/OutingPlanCard";
import WeatherMetaGrid from "./weather-map-panel/WeatherMetaGrid";
import WeatherStageHeader from "./weather-map-panel/WeatherStageHeader";
import WeatherStatsGrid from "./weather-map-panel/WeatherStatsGrid";
import {
  buildOutingPlan,
  buildPlaceLabel,
  formatCoordinate,
  formatTemperaturePair,
  formatWeatherTime,
  INITIAL_COORDINATES,
  WEATHER_LABELS,
} from "./weather-map-panel/weatherMapPanelUtils";

const SNAPSHOT_USER_ID = import.meta.env.VITE_SNAPSHOT_USER_ID || "u001";

export default function WeatherMapPanel({
  onWeatherResolved,
  onLocationResolved,
  onSnapshotSaved,
  selectedRecordCoordinates,
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const pendingAutoSaveSelectionRef = useRef("");
  const [coordinates, setCoordinates] = useState(INITIAL_COORDINATES);
  const [selectedAt, setSelectedAt] = useState(() => new Date().toISOString());
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState("");
  const [locationLabel, setLocationLabel] = useState("Shanghai");
  const [locationStatus, setLocationStatus] = useState("Locating");
  const hasRequestedGeolocation = useRef(false);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setLocationStatus("Unavailable");
      return;
    }

    setLocationStatus("Locating");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const selectionTime = new Date().toISOString();
        const nextCoordinates = {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        };

        pendingAutoSaveSelectionRef.current = selectionTime;
        setCoordinates(nextCoordinates);
        setSelectedAt(selectionTime);
        setLocationLabel("");
        setSaveFeedback("");
        setLocationStatus("Current Location");

        if (markerRef.current) {
          markerRef.current.setLngLat([nextCoordinates.lon, nextCoordinates.lat]);
        }

        if (mapRef.current) {
          mapRef.current.easeTo({
            center: [nextCoordinates.lon, nextCoordinates.lat],
            zoom: 7,
            duration: 1100,
          });
        }
      },
      () => {
        setLocationStatus("Location Denied");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  };

  useEffect(() => {
    if (!hasMapboxToken() || !mapContainerRef.current || mapRef.current) {
      return;
    }

    mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

    const markerNode = document.createElement("div");
    markerNode.className = "weather-marker";

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/light-v11",
      center: [INITIAL_COORDINATES.lon, INITIAL_COORDINATES.lat],
      zoom: 3.2,
      pitch: 28,
      attributionControl: false,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");

    const marker = new mapboxgl.Marker({ element: markerNode, anchor: "center" })
      .setLngLat([INITIAL_COORDINATES.lon, INITIAL_COORDINATES.lat])
      .addTo(map);

    map.on("click", (event) => {
      const selectionTime = new Date().toISOString();
      const nextCoordinates = {
        lat: event.lngLat.lat,
        lon: event.lngLat.lng,
      };

      marker.setLngLat([nextCoordinates.lon, nextCoordinates.lat]);
      pendingAutoSaveSelectionRef.current = selectionTime;
      setCoordinates(nextCoordinates);
      setSelectedAt(selectionTime);
      setLocationLabel("");
      setSaveFeedback("");
      setLocationStatus("Manual Selection");
      map.easeTo({
        center: [nextCoordinates.lon, nextCoordinates.lat],
        duration: 900,
      });
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      marker.remove();
      map.remove();
      markerRef.current = null;
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (hasRequestedGeolocation.current || !navigator.geolocation) {
      if (!navigator.geolocation) {
        setLocationStatus("Unavailable");
      }
      return;
    }

    hasRequestedGeolocation.current = true;
    handleLocateMe();
  }, []);

  useEffect(() => {
    if (!selectedRecordCoordinates || !mapRef.current || !markerRef.current) {
      return;
    }

    const selectionTime = new Date().toISOString();
    const nextCoordinates = {
      lat: selectedRecordCoordinates.lat,
      lon: selectedRecordCoordinates.lon,
    };

    pendingAutoSaveSelectionRef.current = "";
    markerRef.current.setLngLat([nextCoordinates.lon, nextCoordinates.lat]);
    setCoordinates(nextCoordinates);
    setSelectedAt(selectionTime);
    setLocationLabel("");
    setSaveFeedback("");
    setLocationStatus("Record Selection");

    mapRef.current.easeTo({
      center: [nextCoordinates.lon, nextCoordinates.lat],
      zoom: Math.max(mapRef.current.getZoom(), 7),
      duration: 900,
    });
  }, [selectedRecordCoordinates]);

  useEffect(() => {
    if (!hasMapboxToken()) {
      return;
    }

    const controller = new AbortController();

    async function resolvePlaceLabel() {
      try {
        const data = await fetchPlaceLabel({
          coordinates,
          signal: controller.signal,
        });
        const label =
          buildPlaceLabel(data.features?.[0]) ||
          `${formatCoordinate(coordinates.lat)}, ${formatCoordinate(coordinates.lon)}`;

        setLocationLabel(label);
        onLocationResolved?.(label);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          const fallbackLabel = `${formatCoordinate(coordinates.lat)}, ${formatCoordinate(coordinates.lon)}`;
          setLocationLabel(fallbackLabel);
          onLocationResolved?.(fallbackLabel);
        }
      }
    }

    resolvePlaceLabel();

    return () => controller.abort();
  }, [coordinates, onLocationResolved]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadWeather() {
      setWeatherLoading(true);
      setWeatherError("");

      try {
        const data = await fetchCurrentWeather({
          coordinates,
          signal: controller.signal,
        });

        setWeather(data);

        const placeLabel = locationLabel || `${formatCoordinate(coordinates.lat)}, ${formatCoordinate(coordinates.lon)}`;
        if (locationStatus !== "Locating") {
          onWeatherResolved?.({
            temperatureC: Number(data.current.temperature_2m),
            placeLabel,
            coordinates,
            selectedAt,
            observedAt: data.current.time,
          });
        }
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setWeatherError(requestError.message || "Unable to load live weather.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setWeatherLoading(false);
        }
      }
    }

    loadWeather();
    const intervalId = window.setInterval(loadWeather, 300000);

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
    };
  }, [coordinates, locationLabel, locationStatus, onWeatherResolved, selectedAt]);

  const weatherSummary = useMemo(() => {
    if (!weather?.current) {
      return null;
    }

    const current = weather.current;
    const temperatureC = Number(current.temperature_2m);
    return {
      label: WEATHER_LABELS[current.weather_code] || "Live Weather",
      currentTemp: formatTemperaturePair(temperatureC),
      temperatureC: `${temperatureC.toFixed(1)}°C`,
      temperatureF: `${(((temperatureC * 9) / 5) + 32).toFixed(1)}°F`,
      apparentTemp: formatTemperaturePair(current.apparent_temperature),
      humidity: `${current.relative_humidity_2m}%`,
      wind: `${Number(current.wind_speed_10m).toFixed(1)} km/h`,
      selectedAt: formatWeatherTime(selectedAt),
      updatedAt: formatWeatherTime(current.time),
      timezone: weather.timezone_abbreviation || weather.timezone || "--",
    };
  }, [selectedAt, weather]);

  const outingPlan = useMemo(() => {
    if (!weather?.current) {
      return {
        title: "Outing Plan",
        detail: "Waiting for local weather before shaping the route.",
      };
    }

    return buildOutingPlan(weather.current.weather_code, Number(weather.current.temperature_2m));
  }, [weather]);

  const handleSaveSnapshot = async () => {
    if (!weatherSummary) {
      setSaveFeedback("Weather data is not ready yet.");
      return;
    }

    setSaveLoading(true);
    setSaveFeedback("");

    try {
      const city = locationLabel || `${formatCoordinate(coordinates.lat)}, ${formatCoordinate(coordinates.lon)}`;
      const userip = await fetchClientIp({});
      const response = await createWeatherSnapshot({
        payload: {
          city,
          userId: SNAPSHOT_USER_ID,
          userip,
          lat: formatCoordinate(coordinates.lat),
          lon: formatCoordinate(coordinates.lon),
          time: weatherSummary.selectedAt,
          tempC: weatherSummary.temperatureC,
          tempF: weatherSummary.temperatureF,
          currentTemp: weatherSummary.currentTemp,
          apparentTemp: weatherSummary.apparentTemp,
          humidity: weatherSummary.humidity,
          wind: weatherSummary.wind,
        },
      });

      onSnapshotSaved?.();
      setSaveFeedback(`${response.message}`);
    } catch (requestError) {
      setSaveFeedback(`${requestError.message || "exception"}`);
    } finally {
      setSaveLoading(false);
    }
  };

  if (!hasMapboxToken()) {
    return (
      <section className="weather-card weather-stage weather-card-empty">
        <p className="eyebrow">Weather Atlas</p>
        <h3>Map access token missing</h3>
        <p>Add `VITE_MAPBOX_TOKEN` to `frontend/.env.dev` and restart.</p>
      </section>
    );
  }

  return (
    <section className="weather-card weather-stage">
      <WeatherStageHeader
        weatherSummary={weatherSummary}
        locationLabel={locationLabel}
        locationStatus={locationStatus}
        onLocateMe={handleLocateMe}
        onSaveSnapshot={handleSaveSnapshot}
        saveLoading={saveLoading}
        saveFeedback={saveFeedback}
      />

      <div className="map-frame map-frame-large" ref={mapContainerRef} />

      <WeatherMetaGrid
        coordinates={coordinates}
        weatherSummary={weatherSummary}
        weatherLoading={weatherLoading}
        locationStatus={locationStatus}
      />

      {weatherError ? <p className="error-text">{weatherError}</p> : null}

      <WeatherStatsGrid weatherSummary={weatherSummary} />
      <OutingPlanCard outingPlan={outingPlan} />
    </section>
  );
}
